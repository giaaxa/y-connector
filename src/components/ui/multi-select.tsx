"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { control } from "@/components/ui/form";
import { cn } from "@/lib/utils";

/**
 * Dropdown with checkboxes. Submits one `name` value per selected option,
 * so server actions read it with formData.getAll(name).
 */
export function MultiSelect({
  name,
  options,
  defaultValue = [],
  placeholder = "Choose…",
  id,
}: {
  name: string;
  options: readonly string[];
  defaultValue?: string[];
  placeholder?: string;
  id?: string;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(defaultValue);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (o: string) => setSelected((s) => (s.includes(o) ? s.filter((x) => x !== o) : [...s, o]));
  const label = selected.length === 0 ? placeholder : selected.length <= 2 ? selected.join(", ") : `${selected.length} areas selected`;

  return (
    <div ref={ref} className="relative">
      {selected.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex h-11 w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-3.5 text-left text-[15px] transition hover:border-ink/40 focus:border-ink focus:outline-none",
          open && "border-ink",
        )}
      >
        <span className={cn("truncate", !selected.length && "text-subtle")}>{label}</span>
        <ChevronDown className={cn("h-4 w-4 shrink-0 transition", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-multiselectable
          className="absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-line bg-white p-1.5 shadow-[0_20px_50px_-20px_rgb(0_0_0/0.3)]"
        >
          {options.map((o) => {
            const on = selected.includes(o);
            return (
              <li key={o} role="option" aria-selected={on}>
                <button
                  type="button"
                  onClick={() => toggle(o)}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm hover:bg-mist"
                >
                  <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center rounded-md border", on ? "border-ink bg-ink text-sun" : "border-ink/25")}>
                    {on && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </span>
                  {o}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {selected.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {selected.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggle(s)}
              className="inline-flex items-center gap-1 rounded-full bg-sun-soft px-2.5 py-1 text-xs font-medium hover:bg-sun"
              aria-label={`Remove ${s}`}
            >
              {s} <span aria-hidden>×</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Text input with a live character count (default limit 100). */
export function ShortAnswer({
  id,
  name,
  max = 100,
  defaultValue = "",
  placeholder,
  invalid,
}: {
  id: string;
  name: string;
  max?: number;
  defaultValue?: string;
  placeholder?: string;
  invalid?: boolean;
}) {
  const [v, setV] = useState(defaultValue);
  return (
    <div>
      <input
        id={id}
        name={name}
        value={v}
        maxLength={max}
        onChange={(e) => setV(e.target.value)}
        placeholder={placeholder}
        aria-invalid={invalid}
        className={control}
      />
      <p className={cn("mt-1 text-right font-mono text-[11px]", v.length >= max ? "text-bad" : "text-subtle")}>
        {v.length}/{max}
      </p>
    </div>
  );
}
