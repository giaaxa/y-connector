"use client";

import { createClient } from "@supabase/supabase-js";
import { FileUp, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type ComponentProps } from "react";
import { buttonClass } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { createPortalUpload, finalizePortalUpload } from "@/lib/portal/actions";
import { PORTAL_BUCKET, PORTAL_MAX_FILE_BYTES } from "@/lib/portal/config";
import { cn } from "@/lib/utils";

/** Submit button that asks before doing something destructive. */
export function ConfirmButton({ message, className, children, ...p }: ComponentProps<"button"> & { message: string }) {
  return (
    <button
      type="submit"
      {...p}
      className={className}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}

/** Uploads straight from the browser to private storage via a one-off signed URL. */
export function DocumentUploader({ supabaseUrl, anonKey }: { supabaseUrl: string; anonKey: string }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function upload() {
    if (!file) return;
    if (file.size > PORTAL_MAX_FILE_BYTES) return setMsg({ ok: false, text: "Files can be up to 50 MB." });
    setBusy(true);
    setMsg(null);
    try {
      const start = await createPortalUpload({ name: file.name, size: file.size });
      if (!start.ok) return setMsg({ ok: false, text: start.message });
      const storage = createClient(supabaseUrl, anonKey, { auth: { persistSession: false } }).storage;
      const { error } = await storage.from(PORTAL_BUCKET).uploadToSignedUrl(start.path, start.token, file, { contentType: file.type || undefined });
      if (error) return setMsg({ ok: false, text: "The upload failed. Please try again." });
      const done = await finalizePortalUpload({ path: start.path, name: file.name, description });
      setMsg({ ok: done.ok, text: done.ok ? `“${file.name}” uploaded.` : done.message });
      if (done.ok) {
        setFile(null);
        setDescription("");
        if (fileRef.current) fileRef.current.value = "";
        router.refresh();
      }
    } catch {
      setMsg({ ok: false, text: "The upload failed. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <label
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line bg-mist px-6 py-8 text-center transition hover:border-ink",
          file && "border-ink bg-white",
        )}
      >
        <FileUp className="h-6 w-6" aria-hidden />
        <span className="text-sm font-semibold">{file ? file.name : "Choose a file"}</span>
        <span className="text-xs text-muted">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "PDF, Word, Excel, slides, images… up to 50 MB"}</span>
        <input ref={fileRef} type="file" className="sr-only" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setMsg(null); }} />
      </label>
      <Field label="Short description (optional)" htmlFor="doc-desc">
        <Input id="doc-desc" value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} placeholder="e.g. Draft sponsorship deck v2" />
      </Field>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={cn("rounded-xl px-4 py-3 text-sm", msg.ok ? "bg-[#eef8f2] text-ok" : "bg-[#fdf1f0] text-bad")}>
          {msg.text}
        </p>
      )}
      <button type="button" onClick={upload} disabled={!file || busy} className={buttonClass("primary", "md", "w-full")}>
        {busy ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Uploading…</> : "Upload document"}
      </button>
    </div>
  );
}
