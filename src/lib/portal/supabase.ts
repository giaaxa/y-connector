import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { PORTAL_COOKIE } from "./config";

/** Auth-only client bound to the portal session cookie. */
export async function portalAuthClient() {
  const store = await cookies();
  return createServerClient(process.env.PORTAL_SUPABASE_URL!, process.env.PORTAL_SUPABASE_ANON_KEY!, {
    cookieOptions: { name: PORTAL_COOKIE },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (toSet) => {
        try {
          toSet.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Server Component render: proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/**
 * Service-role client. Bypasses RLS, so only call it AFTER requirePortalMember()
 * (or equivalent) has confirmed the caller is a founding member.
 */
export function portalAdmin() {
  return createClient(process.env.PORTAL_SUPABASE_URL!, process.env.PORTAL_SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
