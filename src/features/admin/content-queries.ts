import "server-only";

import { getAdmin } from "@/features/admin/guard";
import type { Database } from "@/types/database.types";

/**
 * Salon content for the portal — services, crew and FAQ, including archived
 * rows the storefront queries filter out.
 */

export type AdminService = Database["public"]["Tables"]["services"]["Row"];
export type AdminServiceCategory =
  Database["public"]["Tables"]["service_categories"]["Row"];
export type AdminTeamMember = Database["public"]["Tables"]["team_members"]["Row"];
export type AdminFaq = Database["public"]["Tables"]["faqs"]["Row"];

export async function listAdminServices(): Promise<AdminService[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  const { data, error } = await admin.supabase
    .from("services")
    .select("*")
    .order("category_slug", { ascending: true })
    .order("position", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAdminService(id: string): Promise<AdminService | null> {
  const admin = await getAdmin();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("services")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function listAdminServiceCategories(): Promise<AdminServiceCategory[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  const { data, error } = await admin.supabase
    .from("service_categories")
    .select("*")
    .order("position", { ascending: true });

  if (error) throw error;
  return data;
}

export async function listAdminTeam(): Promise<AdminTeamMember[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  const { data, error } = await admin.supabase
    .from("team_members")
    .select("*")
    .order("position", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getAdminTeamMember(id: string): Promise<AdminTeamMember | null> {
  const admin = await getAdmin();
  if (!admin) return null;

  const { data, error } = await admin.supabase
    .from("team_members")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function listAdminFaqs(): Promise<AdminFaq[]> {
  const admin = await getAdmin();
  if (!admin) return [];

  const { data, error } = await admin.supabase
    .from("faqs")
    .select("*")
    .order("position", { ascending: true });

  if (error) throw error;
  return data;
}
