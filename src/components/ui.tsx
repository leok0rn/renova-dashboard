"use client";
// Gemeinsame Bausteine. Ein visuelles System: Haarlinien, Mono-Labels, linke Akzentlinie.
import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { FieldDef } from "@/lib/options";

export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(" ");

export type Tone = "accent" | "ok" | "warn" | "bad" | "mute";
const TONE_BG: Record<Tone, string> = { accent: "bg-accent", ok: "bg-ok", warn: "bg-warn", bad: "bg-bad", mute: "bg-ink3" };
const TONE_TEXT: Record<Tone, string> = { accent: "text-accent", ok: "text-ok", warn: "text-warn", bad: "text-bad", mute: "text-ink3" };

export function PageHeader({ kicker, title, sub, actions }: { kicker: string; title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
      <div className="min-w-0">
        <div className="label mb-3">Staffel / {kicker}</div>
        <h1 className="display">{title}</h1>
        {sub && <p className="mt-3 max-w-2xl text-[15px] text-ink2">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({ children, className, rule }: { children: ReactNode; className?: string; rule?: Tone }) {
  return (
    <div className={cx("relative rounded-lg border border-line bg-surface", className)}>
      {rule && <span className={cx("absolute inset-y-3 left-0 w-[3px] rounded-r", TONE_BG[rule])} />}
      {children}
    </div>
  );
}

export function Section({ n, title, aside, children, className }: { n?: string; title: string; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("mb-10", className)}>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="h2">
          {n && <span className="mr-2 text-accent">{n}</span>}
          {title}
        </h2>
        {aside && <div className="text-[13px] text-ink2">{aside}</div>}
      </div>
      {children}
    </section>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; small?: boolean };
export function Button({ variant = "secondary", small, className, ...p }: BtnProps) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        "inline-flex items-center justify-center gap-1.5 rounded-md border font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
        small ? "px-2.5 py-1 text-[12.5px]" : "px-3.5 py-2 text-[13.5px]",
        variant === "primary" && "border-accent bg-accent text-paper hover:bg-ink hover:border-ink",
        variant === "secondary" && "border-line bg-surface text-ink hover:border-ink",
        variant === "ghost" && "border-transparent text-ink2 hover:bg-sunken hover:text-ink",
        variant === "danger" && "border-line bg-surface text-bad hover:border-bad",
        className,
      )}
    />
  );
}

export function Stat({ label, value, hint, tone = "mute" }: { label: string; value: ReactNode; hint?: ReactNode; tone?: Tone }) {
  return (
    <div className="relative pl-4">
      <span className={cx("absolute inset-y-0 left-0 w-[2px]", TONE_BG[tone])} />
      <div className="text-[13px] text-ink2">{label}</div>
      <div className="num mt-1.5">{value}</div>
      {hint && <div className="mt-1.5 text-[12.5px] text-ink3">{hint}</div>}
    </div>
  );
}

export function Status({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] text-ink2">
      <span className={cx("h-[7px] w-[7px] rounded-full", TONE_BG[tone])} />
      {children}
    </span>
  );
}

export function Tag({ children, tone }: { children: ReactNode; tone?: Tone }) {
  return <span className={cx("label", tone && TONE_TEXT[tone])}>{children}</span>;
}

export function Progress({ value, tone = "accent" }: { value: number; tone?: Tone }) {
  return (
    <div className="h-[3px] w-full bg-sunken" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cx("h-full transition-[width] duration-500", TONE_BG[tone])} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex max-w-full flex-wrap rounded-md bg-sunken p-[3px]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cx("rounded px-3 py-1.5 text-[13px] transition-colors", value === o.value ? "bg-surface text-ink shadow-[0_0_0_1px_var(--color-line)]" : "text-ink2 hover:text-ink")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, hint, error, required, wide, children }: { label: string; hint?: string; error?: string; required?: boolean; wide?: boolean; children: ReactNode }) {
  return (
    <label className={cx("block", wide && "sm:col-span-2")}>
      <span className="mb-1.5 flex items-baseline justify-between gap-2 text-[13px] text-ink2">
        <span>
          {label}
          {required && <span className="ml-0.5 text-accent">*</span>}
        </span>
        {hint && <span className="text-[12px] text-ink3">{hint}</span>}
      </span>
      {children}
      {error && <span className="mt-1 block text-[12.5px] text-bad">{error}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-3 rounded-md border border-line bg-surface px-3 py-2 text-left text-[13.5px] transition-colors hover:border-ink">
      <span>{label}</span>
      <span className={cx("relative h-[18px] w-8 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-line")}>
        <span className={cx("absolute top-[2px] h-[14px] w-[14px] rounded-full bg-surface transition-[left]", checked ? "left-[16px]" : "left-[2px]")} />
      </span>
    </button>
  );
}

export function Chips({ options, value, onChange, single }: { options: string[]; value: string[]; onChange: (v: string[]) => void; single?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(single ? (on ? [] : [o]) : on ? value.filter((x) => x !== o) : [...value, o])}
            className={cx("rounded border px-2.5 py-1 text-[13px] transition-colors", on ? "border-accent bg-accent-soft text-accent" : "border-line bg-surface text-ink2 hover:border-ink hover:text-ink")}
          >
            {o}
          </button>
        );
      })}
    </div>
  );
}

/** Skala 1–5 mit beschrifteten Polen. */
export function Scale({ value, onChange, low, high }: { value?: number; onChange: (v: number) => void; low: string; high: string }) {
  return (
    <div>
      <div className="relative flex items-center justify-between">
        <span className="absolute inset-x-2 top-1/2 h-px bg-line" />
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-label={`${n} von 5`} aria-pressed={value === n} onClick={() => onChange(n)} className="relative grid h-7 w-7 place-items-center">
            <span className={cx("rounded-full border transition-all", value === n ? "h-4 w-4 border-accent bg-accent" : "h-2.5 w-2.5 border-ink3 bg-surface hover:border-accent")} />
          </button>
        ))}
      </div>
      <div className="mt-1 flex justify-between gap-4 text-[12px] text-ink3">
        <span>{low}</span>
        <span className="text-right">{high}</span>
      </div>
    </div>
  );
}

type Val = string | number | boolean | string[] | undefined;

/** Rendert ein Feld anhand seiner Definition. Grundlage der dynamischen Formulare. */
export function FieldInput({ def, value, onChange, error }: { def: FieldDef; value: Val; onChange: (v: Val) => void; error?: string }) {
  if (def.kind === "toggle") return <Toggle checked={!!value} onChange={onChange} label={def.label} />;
  const common = { "aria-invalid": !!error, className: "input" } as const;
  return (
    <Field label={def.label} hint={def.unit ?? def.hint} error={error} required={def.required} wide={def.wide}>
      {def.kind === "select" ? (
        <select {...common} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)}>
          <option value="">Bitte wählen</option>
          {def.options!.map((o) => <option key={o}>{o}</option>)}
        </select>
      ) : def.kind === "chips" ? (
        <Chips options={def.options!} value={(value as string[]) ?? []} onChange={onChange} />
      ) : def.kind === "textarea" ? (
        <textarea {...common} rows={3} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input
          {...common}
          type={def.kind === "number" ? "number" : def.kind}
          value={value === undefined ? "" : String(value)}
          onChange={(e) => onChange(def.kind === "number" ? (e.target.value === "" ? undefined : Number(e.target.value)) : e.target.value)}
        />
      )}
    </Field>
  );
}

export function Drawer({ open, onClose, title, kicker, children, wide }: { open: boolean; onClose: () => void; title: string; kicker?: string; children: ReactNode; wide?: boolean }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button type="button" aria-label="Schließen" className="absolute inset-0 cursor-default bg-ink/25" onClick={onClose} />
      <aside role="dialog" aria-label={title} className={cx("slide relative flex h-full w-full flex-col border-l border-line bg-paper", wide ? "max-w-4xl" : "max-w-xl")}>
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            {kicker && <div className="label mb-1.5">{kicker}</div>}
            <h2 className="text-[22px] font-bold tracking-[-0.03em]">{title}</h2>
          </div>
          <Button variant="ghost" small onClick={onClose}>Schließen</Button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
      </aside>
    </div>
  );
}

export function Empty({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-line px-6 py-10 text-center">
      <div className="text-[15px] font-medium">{title}</div>
      {text && <p className="mx-auto mt-1 max-w-md text-[13.5px] text-ink2">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Kennzeichnet Funktionen, die im Prototyp bewusst nicht umgesetzt sind. */
export function Concept({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-md border border-line bg-sunken/60 px-3.5 py-2.5 text-[13px] text-ink2">
      <span className="label shrink-0 pt-[2px] text-warn">Konzept</span>
      <span>{children}</span>
    </div>
  );
}

export function Avatar({ initials }: { initials: string }) {
  return <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-ink font-mono text-[11px] tracking-wider text-paper">{initials}</span>;
}

/** Bildmarke: zwei versetzte Balken, die sich in der Übergabezone überlappen. */
export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 22 22" aria-hidden>
      <rect x="1" y="4" width="13" height="5" fill="var(--color-ink)" />
      <rect x="8" y="13" width="13" height="5" fill="var(--color-accent)" />
      <rect x="8" y="9" width="6" height="4" fill="var(--color-accent)" opacity="0.35" />
    </svg>
  );
}
