/**
 * Founders' portal configuration.
 *
 * The portal uses its own Supabase project (or the same one, if you prefer)
 * through PORTAL_-prefixed variables, so connecting it never switches the
 * public site out of preview mode. None of these are NEXT_PUBLIC_: the
 * server reads them and passes only the URL + anon key to the uploader
 * (both are safe to expose; RLS denies the anon key everything).
 */
export const PORTAL_BUCKET = "portal-documents";
export const PORTAL_MAX_FILE_BYTES = 50 * 1024 * 1024;
export const PORTAL_COOKIE = "yc-portal-auth";

export const isPortalConfigured = Boolean(
  process.env.PORTAL_SUPABASE_URL && process.env.PORTAL_SUPABASE_ANON_KEY && process.env.PORTAL_SUPABASE_SERVICE_ROLE_KEY,
);
