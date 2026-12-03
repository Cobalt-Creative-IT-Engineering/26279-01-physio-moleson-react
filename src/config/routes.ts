// ─── Routes : libellés, URL canoniques, pages indexables ─────────────────────
// Lu par l'app (App.tsx, lib/meta.ts) ET au build par vite.config.ts, qui passe
// ces pages à vite-plugin-seo.ts (sitemap.xml + une page HTML par route). Ce
// fichier doit donc rester exécutable sous Node : pas de DOM, pas
// d'import.meta.env, pas de composant.

/**
 * Libellé de chaque route, affiché dans le <title> ("<nom du site> - <libellé>").
 * "/" est optionnel : sans lui, l'accueil porte le nom du site seul.
 */
export const PAGE_LABELS: Record<string, string> = {
  "/":            "Cabinet de physiothérapie à Bulle",
  "/cabinet":     "Le cabinet",
  "/prestations": "Prestations",
  "/equipe":      "Équipe",
  "/faq":         "Questions fréquentes",
  "/contact":     "Contact",
  "/reservation-sensopro": "Réservation Sensopro",
  "/conditions-utilisation": "Conditions d'utilisation",
};

/**
 * Alias → adresse canonique. Un alias affiche la même page : sans balise
 * canonical, Google y voit du contenu dupliqué. Les anciennes URL (/services,
 * /sensopro) ne sont pas des alias : App.tsx les redirige (REDIRECTS).
 */
export const CANONICAL_ALIASES: Record<string, string> = {};

export function canonicalPath(route: string): string {
  return CANONICAL_ALIASES[route] ?? route;
}

/**
 * Pages proposées aux moteurs (sitemap + page HTML générée au build), sous leur
 * adresse canonique. À tenir à jour avec resolvePage() dans App.tsx.
 */
export const INDEXABLE_ROUTES: readonly string[] = [
  "/",
  "/cabinet",
  "/prestations",
  "/equipe",
  "/faq",
  "/contact",
  "/reservation-sensopro",
  "/conditions-utilisation",
];
