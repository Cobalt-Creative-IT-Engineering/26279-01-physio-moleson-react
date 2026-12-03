// ─── Fichiers SEO et serveur générés au build ────────────────────────────────
//
// Fichier GÉNÉRIQUE, identique dans le blueprint et dans chaque projet : ne pas
// y mettre de valeur propre à un site. Tout ce qui varie (domaine, nom, routes,
// contenus WordPress à référencer) lui est passé depuis vite.config.ts.
//
// Le site est une SPA : sans ce plugin, le serveur renvoie la même coquille
// index.html pour toutes les URL, avec le même titre et la même description.
// Les moteurs qui n'exécutent pas le JS (et les aperçus de liens : WhatsApp,
// LinkedIn, Facebook…) voient donc une seule page, partout.
//
// Pendant `vite build`, ce plugin produit dans dist/ :
//   - index.html              titre, description et og:* de l'accueil, tirés de
//                             la config (plus de "Site Name" oublié). Il sert
//                             aussi de repli pour toute URL inconnue : il ne
//                             porte donc ni canonical ni og:url.
//   - _pages/<route>.html     une copie d'index.html par page indexable, avec
//                             son titre, sa description, sa canonical et ses
//                             og:*. Servie par .htaccess à la place d'index.html ;
//                             le JS prend ensuite le relais comme d'habitude.
//   - sitemap.xml, robots.txt
//   - .htaccess               htaccess.template (racine du projet) dont les
//                             jetons de domaine (voir htaccessTokens) sont
//                             remplacés. Le modèle n'est volontairement PAS dans
//                             public/ : il en serait copié tel quel, et un
//                             .htaccess aux jetons non remplacés, déployé par
//                             erreur, met tout le site en noindex sans aucune
//                             erreur visible (arrivé en production). Le seul
//                             .htaccess qui existe est donc celui de dist/.
//
// Les pages sont rangées sous _pages/ et non en dist/projet/index.html : un
// DOSSIER /projet ferait rediriger Apache vers /projet/ (DirectorySlash), et une
// route ne pourrait être à la fois une page et le parent d'autres pages.

import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

export interface SeoPage {
  /** URL canonique, encodée, sans slash final : "/projet", "/actualites/mon-titre". */
  path: string;
  /** Libellé de la page, sans le nom du site. Absent : le nom du site seul. */
  label?: string;
  /** Défaut : la description du site. */
  description?: string;
  /** Chemin ("/og.png") ou URL absolue. Défaut : defaultImage. */
  image?: string;
  type?: "website" | "article";
  /** AAAA-MM-JJ. À ne donner que si elle est connue : une date inventée nuit. */
  lastmod?: string;
}

export interface SeoOptions {
  /** Adresse publique canonique, celle que Google doit indexer : "https://www.exemple.ch". */
  siteUrl: string;
  siteName: string;
  /** Description par défaut des pages. */
  description: string;
  /** Image de partage par défaut (chemin dans public/ ou URL absolue). */
  defaultImage?: string;
  /** Pages statiques à référencer, sous leur adresse canonique. "/" = l'accueil. */
  pages: SeoPage[];
  /**
   * Pages dynamiques lues dans WordPress au build (actualités, articles…).
   * Si la fonction échoue : erreur en CI (un sitemap amputé ne doit pas partir
   * en production sans que personne ne le voie), simple avertissement en local.
   */
  dynamicPages?: () => Promise<SeoPage[]>;
}

const PLACEHOLDER_HOST = "votre-domaine.ch";
const HTACCESS_TEMPLATE = "htaccess.template";

export function seoPages(options: SeoOptions): Plugin {
  const origin = options.siteUrl.replace(/\/+$/, "");
  const host = new URL(origin).host;
  let root = process.cwd();

  const absolute = (pathOrUrl: string) => (/^https?:\/\//.test(pathOrUrl) ? pathOrUrl : origin + pathOrUrl);
  const defaultImage = options.defaultImage ? absolute(options.defaultImage) : undefined;
  const titleOf = (page: SeoPage) => (page.label ? `${options.siteName} - ${page.label}` : options.siteName);

  return {
    name: "seo-pages",
    apply: "build",
    // Après le plugin HTML de Vite, qui n'émet index.html (avec les noms
    // d'assets hashés) que dans son propre generateBundle.
    enforce: "post",

    configResolved(config) {
      root = config.root;
    },

    async generateBundle(_options, bundle) {
      if (host.endsWith(PLACEHOLDER_HOST)) {
        this.warn(`siteUrl vaut encore ${origin} : renseignez le domaine du projet (voir README, « Adapter au projet »).`);
      }

      const entry = bundle["index.html"];
      if (!entry || entry.type !== "asset") {
        this.error("index.html introuvable dans le bundle : impossible de générer les pages SEO.");
      }
      const template = String(entry.source);

      let dynamic: SeoPage[] = [];
      if (options.dynamicPages) {
        try {
          dynamic = await options.dynamicPages();
        } catch (err) {
          const message = `Pages dynamiques non lues (${(err as Error).message}) : ni page générée ni entrée de sitemap pour elles.`;
          if (process.env.CI) this.error(message);
          this.warn(message);
        }
      }

      const all = [...options.pages, ...dynamic].filter((page) => {
        if (isSafePath(page.path)) return true;
        this.warn(`Chemin ignoré, invalide comme nom de fichier : ${page.path}`);
        return false;
      });

      for (const page of all) {
        const html = renderPage(template, {
          title: titleOf(page),
          description: page.description || options.description,
          image: page.image ? absolute(page.image) : defaultImage,
          type: page.type ?? "website",
          // L'accueil (index.html) sert aussi de repli pour les URL inconnues :
          // pas de canonical ni d'og:url, que le JS pose une fois la route connue.
          url: page.path === "/" ? undefined : origin + page.path,
        });
        if (page.path === "/") {
          entry.source = html;
        } else {
          // Apache décode l'URL avant de chercher le fichier : nom décodé.
          this.emitFile({ type: "asset", fileName: `_pages${decodeURIComponent(page.path)}.html`, source: html });
        }
      }

      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: renderSitemap(all, origin) });
      this.emitFile({ type: "asset", fileName: "robots.txt", source: renderRobots(origin) });

      // Ancienne disposition : un .htaccess dans public/ serait copié tel quel
      // et écraserait celui-ci. On refuse plutôt que de laisser le doute.
      if (existsSync(resolve(root, "public/.htaccess"))) {
        this.error(`public/.htaccess ne doit plus exister : déplacez-le en ${HTACCESS_TEMPLATE} à la racine du projet.`);
      }
      const templateFile = resolve(root, HTACCESS_TEMPLATE);
      if (!existsSync(templateFile)) {
        this.warn(`${HTACCESS_TEMPLATE} introuvable : dist/ part sans .htaccess (liens profonds en 404 sur Apache).`);
        return;
      }
      // Les lignes « #! » ne concernent que le modèle (avertissement « ne pas
      // déployer ») : retirées du fichier généré.
      let text = readFileSync(templateFile, "utf8").replace(/^#!.*\n/gm, "");
      for (const [token, value] of Object.entries(htaccessTokens(host, origin))) {
        text = text.split(`{{${token}}}`).join(value);
      }
      const leftover = text.match(/\{\{[A-Z_]+\}\}/);
      if (leftover) {
        this.error(`${HTACCESS_TEMPLATE} : jeton inconnu ${leftover[0]}. Jetons disponibles : ${Object.keys(htaccessTokens(host, origin)).join(", ")}.`);
      }
      this.emitFile({ type: "asset", fileName: ".htaccess", source: text });
    },
  };
}

/**
 * Jetons remplacés dans htaccess.template, écrits entre doubles accolades.
 * Exemple avec siteUrl = https://www.exemple.ch :
 *   SITE_URL           https://www.exemple.ch
 *   SITE_HOST          www.exemple.ch
 *   SITE_HOST_REGEX    www\.exemple\.ch     (l'hôte exact, pour RewriteCond)
 *   SITE_DOMAIN_REGEX  exemple\.ch          (sans www, à précéder de (www\.)?)
 */
function htaccessTokens(host: string, origin: string): Record<string, string> {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return {
    SITE_URL: origin,
    SITE_HOST: host,
    SITE_HOST_REGEX: escape(host),
    SITE_DOMAIN_REGEX: escape(host.replace(/^www\./, "")),
  };
}

// Un chemin devient un nom de fichier : rien qui puisse sortir de _pages/.
function isSafePath(path: string): boolean {
  if (path === "/") return true;
  let decoded: string;
  try { decoded = decodeURIComponent(path); } catch { return false; }
  return /^(\/[\p{L}\p{N}%._-]+)+$/u.test(decoded) && !decoded.split("/").some((s) => s === "." || s === "..");
}

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Remplace une balise du template, ou l'ajoute avant </head> si elle manque. */
function upsert(html: string, pattern: RegExp, tag: string): string {
  return pattern.test(html) ? html.replace(pattern, tag) : html.replace(/\n?[ \t]*<\/head>/, `\n    ${tag}\n  </head>`);
}

function renderPage(
  template: string,
  page: { title: string; description: string; image?: string; type: string; url?: string },
): string {
  const title = esc(page.title);
  const description = esc(page.description);
  let html = template;
  html = upsert(html, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`);
  html = upsert(html, /<meta\s+name="description"[^>]*>/, `<meta name="description" content="${description}" />`);
  html = upsert(html, /<meta\s+property="og:title"[^>]*>/, `<meta property="og:title" content="${title}" />`);
  html = upsert(html, /<meta\s+property="og:description"[^>]*>/, `<meta property="og:description" content="${description}" />`);
  html = upsert(html, /<meta\s+property="og:type"[^>]*>/, `<meta property="og:type" content="${page.type}" />`);
  if (page.url) {
    html = upsert(html, /<meta\s+property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(page.url)}" />`);
    html = upsert(html, /<link\s+rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(page.url)}" />`);
  }
  if (page.image) {
    const previous = html.match(/<meta\s+property="og:image"\s+content="([^"]*)"/)?.[1];
    html = upsert(html, /<meta\s+property="og:image"\s[^>]*>/, `<meta property="og:image" content="${esc(page.image)}" />`);
    // Les dimensions du template décrivent l'image par défaut : fausses pour une
    // autre image, mieux vaut les retirer.
    if (previous && !page.image.endsWith(previous)) {
      html = html.replace(/\s*<meta\s+property="og:image:(width|height)"[^>]*>/g, "");
    }
  }
  return html;
}

function renderSitemap(pages: SeoPage[], origin: string): string {
  const urls = pages.map((p) => {
    const loc = p.path === "/" ? `${origin}/` : origin + p.path;
    const lastmod = p.lastmod ? `\n    <lastmod>${esc(p.lastmod)}</lastmod>` : "";
    return `  <url>\n    <loc>${esc(loc)}</loc>${lastmod}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- Généré au build par vite-plugin-seo.ts : ne pas modifier à la main. -->
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
}

function renderRobots(origin: string): string {
  return `# Généré au build par vite-plugin-seo.ts : ne pas modifier à la main.
User-agent: *
Allow: /

# WordPress partage le web root du front : on écarte le back-office de l'index.
Disallow: /wp-admin/
Allow: /wp-admin/admin-ajax.php

# Décrit les routes du front React, pas les permaliens WordPress.
Sitemap: ${origin}/sitemap.xml
`;
}
