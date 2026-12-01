import type { MetadataRoute } from "next";

/**
 * robots.txt : https://2ie-marketplace.vercel.app/robots.txt
 *
 * Toutes les pages publiques (catalogue, fiches produit, vitrines) sont
 * indexables ; les espaces connectés, les tunnels de commande et l'API ne le
 * sont pas.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/espace-admin",
          "/espace-vendeur",
          "/mes-commandes",
          "/messages",
          "/commande",
          "/commander",
          "/orders",
          "/profil",
          "/parametres",
          "/connexion",
          "/inscription",
          "/mot-de-passe-oublie",
          "/s/",
        ],
      },
    ],
    sitemap: "https://2ie-marketplace.vercel.app/sitemap.xml",
    host: "https://2ie-marketplace.vercel.app",
  };
}
