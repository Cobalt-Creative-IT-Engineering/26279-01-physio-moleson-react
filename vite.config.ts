import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { seoPages } from "./vite-plugin-seo";
import { SITE_CONFIG } from "./src/config/site";
import { INDEXABLE_ROUTES, PAGE_LABELS } from "./src/config/routes";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const target = (env.VITE_WP_URL ?? "https://votre-wordpress.com").replace(/\/+$/, "");

  return {
    plugins: [
      react(),
      // sitemap.xml, robots.txt, pages HTML par route et domaine du .htaccess.
      // Tout vient de src/config/ : voir README, « Adapter au projet ».
      seoPages({
        siteUrl:     SITE_CONFIG.url,
        siteName:    SITE_CONFIG.name,
        description: SITE_CONFIG.description,
        pages:       INDEXABLE_ROUTES.map((path) => ({ path, label: PAGE_LABELS[path] })),
      }),
    ],
    server: {
      host: "0.0.0.0",
      port: 5173,
      historyApiFallback: true,
      proxy: {
        "/wp-json": {
          target,
          changeOrigin: true,
          secure: false,
        },
        "/graphql": {
          target,
          changeOrigin: true,
          secure: false,
        },
        // Iframe du formulaire Sensopro (?cadre=1) → WordPress ; sans le
        // paramètre, la page React (sinon elle s'afficherait dans son propre cadre).
        "/reservation-sensopro": {
          target,
          changeOrigin: true,
          secure: false,
          bypass: (req) => (/[?&]cadre=1(&|$)/.test(req.url ?? "") ? undefined : req.url),
        },
        // Scripts, styles et requêtes du plugin Amelia chargés par l'iframe.
        "/wp-content": { target, changeOrigin: true, secure: false },
        "/wp-includes": { target, changeOrigin: true, secure: false },
        "/wp-admin": { target, changeOrigin: true, secure: false },
      },
    },
  };
});
