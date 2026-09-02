import "server-only";

import { getAdmin } from "@/features/admin/guard";
import type { Brand } from "@/types/brand";
import type { Database } from "@/types/database.types";

/**
 * Catalog reads for the portal.
 *
 * Separate from `src/features/catalog/queries.ts` on purpose, for two reasons
 * that both matter:
 *
 *   1. That module filters `is_active`, so an archived product would be
 *      invisible to the very screen that exists to restore it.
 *   2. It resolves image paths to URLs for display. The form needs the raw
 *      stored paths — saving a resolved URL back into the column would break
 *      the moment the project origin changed.
 *
 * These reads are uncached. An admin looking at a list wants what is in the
 * table right now, not what was there five minutes ago.
 */

export type AdminProduct = Database["public"]["Tables"]["products"]["Row"];
export type AdminCategory = Database["public"]["Tables"]["product_categories"]["Row"];

export type AdminProductFilters = {
  brand: Brand;
  category?: string;
  search?: string;
  status?: "all" | "active" | "archived";
};

export async function listAdminProducts(
  filters: AdminProductFilters,
): Promise<AdminProduct[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  let query = admin.supabase
    .from("products")
    .select("*")
    .eq("brand", filters.brand)
    .order("position", { ascending: true })
    .order("name", { ascending: true });

  if (filters.category) query = query.eq("category_slug", filters.category);
  if (filters.status === "active") query = query.eq("is_active", true);
  if (filters.status === "archived") query = query.eq("is_active", false);

  if (filters.search) {
    // Same escaping as the storefront search: a comma or bracket in the needle
    // would be read as or() syntax rather than as text.
    const needle = filters.search.replace(/[,()\\]/g, " ").trim();
    if (needle) {
      query = query.or(`name.ilike.%${needle}%,slug.ilike.%${needle}%`);
    }
  }

  const { data, error } = await query;
  if (error) throw error;

  return data;
}

export async function getAdminProduct(id: string): Promise<AdminProduct | null> {
  const admin = await getAdmin();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function listAdminCategories(brand: Brand): Promise<AdminCategory[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  const { data, error } = await admin.supabase
    .from("product_categories")
    .select("*")
    .eq("brand", brand)
    .order("position", { ascending: true });

  if (error) throw error;
  return data;
}
