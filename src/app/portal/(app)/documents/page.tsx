import { Download, FileText } from "lucide-react";
import type { Metadata } from "next";
import { ConfirmButton, DocumentUploader } from "@/components/portal/client";
import { portalMemberNames, requirePortalMember } from "@/lib/portal/auth";
import { deletePortalDocument } from "@/lib/portal/actions";
import { portalAdmin } from "@/lib/portal/supabase";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Documents" };

function size(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default async function DocumentsPage() {
  const me = await requirePortalMember();
  const [{ data: docs }, names] = await Promise.all([
    portalAdmin().from("portal_documents").select("*").order("created_at", { ascending: false }),
    portalMemberNames(),
  ]);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
      <section>
        <p className="eyebrow text-muted">Documents</p>
        <h1 className="mt-2 text-4xl font-bold tracking-[-0.035em]">Shared files</h1>
        <p className="mt-2 text-muted">Stored privately. Only signed-in founders can open them.</p>

        <ul className="mt-8 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {(docs ?? []).map((d) => (
            <li key={d.id} className="flex items-start gap-4 p-5">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sun-soft"><FileText className="h-5 w-5" aria-hidden /></span>
              <div className="min-w-0 flex-1">
                <a href={`/portal/documents/${d.id}/download`} className="block truncate font-semibold hover:underline">{d.name}</a>
                {d.description && <p className="mt-0.5 text-sm text-ink-soft">{d.description}</p>}
                <p className="mt-1 text-xs text-muted">
                  {names.get(d.uploader_id) ?? "Founder"} · {formatDate(d.created_at)} · {size(Number(d.size_bytes))}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <a href={`/portal/documents/${d.id}/download`} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-fog" aria-label={`Download ${d.name}`} title="Download">
                  <Download className="h-4 w-4" />
                </a>
                {d.uploader_id === me.id && (
                  <form action={deletePortalDocument}>
                    <input type="hidden" name="id" value={d.id} />
                    <ConfirmButton message={`Delete “${d.name}” for everyone?`} className="h-9 rounded-full px-3 text-xs text-muted hover:bg-fog hover:text-bad">Delete</ConfirmButton>
                  </form>
                )}
              </div>
            </li>
          ))}
          {!docs?.length && <li className="p-10 text-center text-sm text-muted">No documents yet. Upload the first one.</li>}
        </ul>
      </section>

      <aside className="lg:pt-24">
        <div className="rounded-3xl border border-line bg-white p-6">
          <p className="mb-4 font-semibold">Upload a document</p>
          <DocumentUploader supabaseUrl={process.env.PORTAL_SUPABASE_URL!} anonKey={process.env.PORTAL_SUPABASE_ANON_KEY!} />
        </div>
      </aside>
    </div>
  );
}
