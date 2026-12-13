import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isPortalConfigured } from "./config";
import { portalAdmin, portalAuthClient } from "./supabase";

export type PortalMember = { id: string; email: string; name: string };

/** The signed-in founding member, or null. Verified with Supabase on every request. */
export const getPortalMember = cache(async (): Promise<PortalMember | null> => {
  if (!isPortalConfigured) return null;
  const auth = await portalAuthClient();
  const { data } = await auth.auth.getUser();
  if (!data.user) return null;
  const { data: row } = await portalAdmin()
    .from("portal_members")
    .select("user_id, email, full_name")
    .eq("user_id", data.user.id)
    .maybeSingle();
  if (!row) return null;
  return { id: row.user_id, email: row.email, name: row.full_name || row.email.split("@")[0] };
});

export async function requirePortalMember(): Promise<PortalMember> {
  const m = await getPortalMember();
  if (!m) redirect("/portal/login");
  return m;
}

/** id → display name, for showing authors. */
export async function portalMemberNames(): Promise<Map<string, string>> {
  const { data } = await portalAdmin().from("portal_members").select("user_id, email, full_name");
  return new Map((data ?? []).map((r) => [r.user_id as string, (r.full_name as string) || (r.email as string).split("@")[0]]));
}

/** All founding members, for tagging people on tasks. */
export async function portalMembers(): Promise<{ id: string; name: string }[]> {
  const { data } = await portalAdmin().from("portal_members").select("user_id, email, full_name").order("created_at");
  return (data ?? []).map((r) => ({ id: r.user_id as string, name: (r.full_name as string) || (r.email as string).split("@")[0] }));
}
