// ─── Gestion des balises meta (SEO + Open Graph + Twitter Card) ───────────────

import { SITE_CONFIG } from "../config/site";
import { canonicalPath } from "../config/routes";

let _siteName: string = SITE_CONFIG.name;
let _siteDesc: string = SITE_CONFIG.description;

/** À appeler une fois au chargement depuis App.tsx avec les infos WP. */
export function initMeta(name: string, description: string) {
  _siteName = name || _siteName;
  _siteDesc = description || _siteDesc;
}

export interface PageMeta {
  /** Label de la page (sans le nom du site). Ex : "À propos" */
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article";
  /**
   * Retire la page de l'index des moteurs.
   * Indispensable sur la route 404 : l'hébergement statique renvoie 200 pour
   * toute URL inconnue (le serveur sert index.html et c'est le routeur client
   * qui décide), donc sans ce drapeau un lien périmé ou une faute de frappe
   * s'indexe comme une page valide — un "soft 404".
   */
  noindex?: boolean;
}

/**
 * Met à jour toutes les balises meta de la page :
 * <title>, description, og:*, twitter:*
 */
export function setPageMeta(meta: PageMeta = {}) {
  const pageLabel   = meta.title || null;
  const fullTitle   = pageLabel ? `${_siteName} - ${pageLabel}` : _siteName;
  const description = meta.description || _siteDesc || _siteName;
  const type        = meta.type || "website";
  // Adresse canonique : toujours sur le domaine public (même consulté depuis
  // une adresse de travail), sans query, ancre ni slash final, alias ramenés à
  // leur route. Même valeur que celle des pages générées au build par
  // vite-plugin-seo.ts, pour ne pas envoyer deux signaux contradictoires.
  // La normalisation reprend celle de useRoute.
  const path        = window.location.pathname
                        .replace(/^\/index\.html$/, "/")
                        .replace(/(.)\/+$/, "$1");
  const url         = SITE_CONFIG.url + canonicalPath(path);

  document.title = fullTitle;

  setMeta("name",     "description",        description);
  setMeta("property", "og:title",           fullTitle);
  setMeta("property", "og:description",     description);
  setMeta("property", "og:type",            type);
  setMeta("property", "og:site_name",       _siteName);
  setMeta("property", "og:url",             url);
  setMeta("name",     "twitter:card",       meta.image ? "summary_large_image" : "summary");
  setMeta("name",     "twitter:title",      fullTitle);
  setMeta("name",     "twitter:description",description);

  if (meta.image) {
    setMeta("property", "og:image",    meta.image);
    setMeta("name",     "twitter:image", meta.image);
  } else {
    removeMeta("property", "og:image");
    removeMeta("name",     "twitter:image");
  }

  // Toujours repositionné à chaque changement de route : sans le retrait
  // explicite, une page valide atteinte depuis la 404 resterait désindexée.
  if (meta.noindex) {
    setMeta("name", "robots", "noindex, follow");
    setCanonical(null);
  } else {
    removeMeta("name", "robots");
    setCanonical(url);
  }
}

function setCanonical(href: string | null) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!href) { el?.remove(); return; }
  if (!el) {
    el = document.createElement("link");
    el.rel = "canonical";
    document.head.appendChild(el);
  }
  el.href = href;
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

function removeMeta(attr: "name" | "property", key: string) {
  document.querySelector(`meta[${attr}="${key}"]`)?.remove();
}
