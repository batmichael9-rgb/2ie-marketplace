import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { appUrl } from "@/lib/domain";

/**
 * Sitemap dynamique : https://2ie-marketplace.vercel.app/sitemap.xml
 *
 * Les pages publiques statiques sont toujours présentes. Les boutiques et les
 * annonces actives sont lues depuis Prisma ; si la base est indisponible au
 * build (ou lors d'une revalidation), on renvoie uniquement les pages statiques
 * au lieu de faire échouer la génération du sitemap.
 */
export const revalidate = 3600;

const BASE_URL = appUrl();

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
  ];

  try {
    const [products, vendors] = await Promise.all([
      db.product.findMany({
        where: { isActive: true, vendor: { isActive: true } },
        select: { slug: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 5000,
      }),
      db.vendorProfile.findMany({
        where: { isActive: true, products: { some: { isActive: true } } },
        select: { slug: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 1000,
      }),
    ]);

    const productRoutes: MetadataRoute.Sitemap = products.map((product) => ({
      url: `${BASE_URL}/p/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly",
      priority: 0.7,
    }));

    const vendorRoutes: MetadataRoute.Sitemap = vendors.map((vendor) => ({
      url: `${BASE_URL}/boutique/${vendor.slug}`,
      lastModified: vendor.createdAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...vendorRoutes, ...productRoutes];
  } catch (error) {
    // Base indisponible (build sans DATABASE_URL, panne Supabase…) : le sitemap
    // reste valide avec les pages statiques pour ne pas bloquer le déploiement.
    console.error("[sitemap] Impossible de charger les produits/boutiques :", error);
    return staticRoutes;
  }
}
