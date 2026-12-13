import { NextResponse } from "next/server";
import { getPortalMember } from "@/lib/portal/auth";
import { PORTAL_BUCKET } from "@/lib/portal/config";
import { portalAdmin } from "@/lib/portal/supabase";

/** Founders only: redirects to a 60-second signed link for the private file. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const me = await getPortalMember();
  if (!me) return NextResponse.redirect(new URL("/portal/login", request.url));
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });

  const db = portalAdmin();
  const { data: doc } = await db.from("portal_documents").select("name, storage_path").eq("id", id).maybeSingle();
  if (!doc) return new NextResponse("Not found", { status: 404 });

  const { data, error } = await db.storage.from(PORTAL_BUCKET).createSignedUrl(doc.storage_path, 60, { download: doc.name });
  if (error || !data) return new NextResponse("Couldn't open that file", { status: 500 });
  return NextResponse.redirect(data.signedUrl, { headers: { "Cache-Control": "no-store" } });
}
