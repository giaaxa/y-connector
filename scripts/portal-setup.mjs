#!/usr/bin/env node
/**
 * Creates (or updates) founders' portal accounts.
 *
 *   PORTAL_SUPABASE_URL=... PORTAL_SUPABASE_SERVICE_ROLE_KEY=... \
 *   PORTAL_PASSWORD='...' node scripts/portal-setup.mjs a@x.com "b@y.com=Full Name" ...
 *
 * Run supabase/portal/portal.sql first. The password comes from the environment
 * so it is never written into the repository.
 */
import { createClient } from "@supabase/supabase-js";

const url = process.env.PORTAL_SUPABASE_URL;
const key = process.env.PORTAL_SUPABASE_SERVICE_ROLE_KEY;
const password = process.env.PORTAL_PASSWORD;
if (!url || !key || !password) {
  console.error("Set PORTAL_SUPABASE_URL, PORTAL_SUPABASE_SERVICE_ROLE_KEY and PORTAL_PASSWORD.");
  process.exit(1);
}
const people = process.argv.slice(2).map((a) => {
  const [email, ...name] = a.split("=");
  return { email: email.trim().toLowerCase(), name: name.join("=").trim() };
});
if (!people.length) {
  console.error("Pass at least one email.");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const { error: tableErr } = await db.from("portal_members").select("user_id").limit(1);
if (tableErr) {
  console.error("portal_members table not found. Run supabase/portal/portal.sql first.", tableErr.message);
  process.exit(1);
}

// Existing users, by email.
const existing = new Map();
for (let page = 1; ; page++) {
  const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  data.users.forEach((u) => existing.set((u.email ?? "").toLowerCase(), u.id));
  if (data.users.length < 200) break;
}

let failed = 0;
for (const p of people) {
  let id = existing.get(p.email);
  if (id) {
    const { error } = await db.auth.admin.updateUserById(id, { password, email_confirm: true });
    if (error) { console.error(`✗ ${p.email}: ${error.message}`); failed++; continue; }
  } else {
    const { data, error } = await db.auth.admin.createUser({ email: p.email, password, email_confirm: true, user_metadata: p.name ? { full_name: p.name } : {} });
    if (error || !data.user) { console.error(`✗ ${p.email}: ${error?.message}`); failed++; continue; }
    id = data.user.id;
  }
  const row = { user_id: id, email: p.email, ...(p.name ? { full_name: p.name } : {}) };
  const { error } = await db.from("portal_members").upsert(row, { onConflict: "user_id" });
  if (error) { console.error(`✗ ${p.email}: ${error.message}`); failed++; continue; }
  console.log(`✓ ${p.email}${existing.has(p.email) ? " (existing account, password reset)" : " (created)"}`);
}
process.exit(failed ? 1 : 0);
