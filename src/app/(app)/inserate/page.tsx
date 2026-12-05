"use client";
import { useState } from "react";
import { Button, Concept, cx, Empty, Field, FieldInput, PageHeader, Panel, Segmented, Status, Toggle } from "@/components/ui";
import { scope } from "@/lib/derive";
import { fmtDate, fmtEuro, fmtMonth, iso } from "@/lib/format";
import { type FieldDef, GOALS, LISTING_FIELDS, STATUS_LABEL, TYPE_LABEL, VIS_LABEL } from "@/lib/options";
import { uid, useMutate, useWs } from "@/lib/store";
import type { Listing, ListingStatus, ListingType, Practice, Visibility } from "@/lib/types";

const TONE = { aktiv: "ok", entwurf: "warn", pausiert: "mute", abgeschlossen: "mute" } as const;
const TYPES: ListingType[] = ["vertretung", "anstellung", "partner", "nachfolge"];

function show(f: FieldDef, v: unknown): string {
  if (v === undefined || v === "" || (Array.isArray(v) && !v.length)) return "";
  if (typeof v === "boolean") return v ? "Ja" : "";
  if (Array.isArray(v)) return v.join(", ");
  if (f.kind === "month") return fmtMonth(String(v));
  if (f.kind === "date") return fmtDate(String(v));
  if (f.kind === "number") return f.unit?.startsWith("€") ? fmtEuro(v) + f.unit.slice(1) : `${v} ${f.unit ?? ""}`;
  return String(v);
}

function validate(l: Listing): Record<string, string> {
  const e: Record<string, string> = {};
  if (l.title.trim().length < 5) e.title = "Bitte einen aussagekräftigen Titel angeben.";
  for (const g of LISTING_FIELDS[l.type]) for (const f of g.fields) if (f.required && !show(f, l.d[f.key])) e[f.key] = "Pflichtangabe";
  if (l.d.start && l.d.end && String(l.d.end) < String(l.d.start)) e.end = "Das Ende liegt vor dem Beginn.";
  if (l.d.earliest && l.d.latest && String(l.d.latest) < String(l.d.earliest)) e.latest = "Liegt vor dem frühesten Zeitpunkt.";
  return e;
}

function Preview({ l, p }: { l: Listing; p: Practice }) {
  return (
    <Panel className="p-5">
      <div className="label mb-3">Vorschau · so sehen Interessenten das Inserat</div>
      <div className="label text-accent">{TYPE_LABEL[l.type]}</div>
      <div className="mt-1 text-[20px] font-bold leading-tight tracking-[-0.03em]">{l.title || "Ohne Titel"}</div>
      <div className="mt-1 text-[13.5px] text-ink2">
        {l.anonymous ? `${p.specialties[0] ?? "Praxis"} · Raum ${p.city || "–"} · Name und Adresse nach Kontaktaufnahme` : `${p.name} · ${p.zip} ${p.city}`}
      </div>
      {p.description && !l.anonymous && <p className="mt-3 text-[13.5px] text-ink2">{p.description}</p>}
      <div className="mt-4 border-t border-line">
        {[["Praxisform", p.form], ["Team", p.staff && `${p.doctors || "–"} Ärzte, ${p.staff} Mitarbeiter`], ["Sprechzeiten", p.hours]].map(([k, v]) => v ? (
          <div key={k} className="flex justify-between gap-4 border-b border-line py-1.5 text-[13.5px]"><span className="text-ink2">{k}</span><span className="text-right">{v}</span></div>
        ) : null)}
        {LISTING_FIELDS[l.type].map((g) => {
          const vis = g.vis ? l.visibility[g.vis] ?? "oeffentlich" : "oeffentlich";
          if (vis !== "oeffentlich") return <div key={g.key} className="flex justify-between gap-4 border-b border-line py-1.5 text-[13.5px]"><span className="text-ink2">{g.title}</span><span className="label pt-0.5">{vis === "kontakt" ? "nach Kontakt" : "nach Freigabe"}</span></div>;
          return g.fields.map((f) => {
            const v = show(f, l.d[f.key]);
            return v ? <div key={f.key} className="flex justify-between gap-4 border-b border-line py-1.5 text-[13.5px]"><span className="text-ink2">{f.label}</span><span className="text-right">{v}</span></div> : null;
          });
        })}
      </div>
      <p className="mt-3 text-[12px] text-ink3">Praxisdaten stammen aus Ihrem Praxisprofil.</p>
    </Panel>
  );
}

function Editor({ initial, p, onClose }: { initial: Listing; p: Practice; onClose: () => void }) {
  const mutate = useMutate();
  const [l, setL] = useState(initial);
  const [err, setErr] = useState<Record<string, string>>({});
  const setD = (k: string, v: unknown) => {
    const d = { ...l.d };
    if (v === undefined) delete d[k];
    else d[k] = v as Listing["d"][string];
    setL({ ...l, d });
  };
  const save = (status: ListingStatus) => {
    const e = status === "entwurf" ? {} : validate(l);
    setErr(e);
    if (Object.keys(e).length) return;
    const next = { ...l, status, updatedAt: iso(new Date()) };
    mutate((w) => void (w.listings = w.listings.some((x) => x.id === l.id) ? w.listings.map((x) => (x.id === l.id ? next : x)) : [...w.listings, next]));
    onClose();
  };
  const nErr = Object.keys(err).length;

  return (
    <div className="enter">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={onClose}>← Alle Inserate</Button>
        <div className="flex flex-wrap items-center gap-2">
          {nErr > 0 && <span className="text-[13px] text-bad">{nErr} {nErr === 1 ? "Angabe fehlt" : "Angaben fehlen"}</span>}
          <Button onClick={() => save("entwurf")}>Als Entwurf speichern</Button>
          {l.status === "aktiv" && <Button onClick={() => save("pausiert")}>Pausieren</Button>}
          <Button variant="primary" onClick={() => save("aktiv")}>{l.status === "aktiv" ? "Änderungen veröffentlichen" : "Veröffentlichen"}</Button>
        </div>
      </div>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <div className="label mb-2 text-accent">{TYPE_LABEL[l.type]} · {STATUS_LABEL[l.status]}</div>
          <Field label="Titel des Inserats" required error={err.title}>
            <input className="input !text-[17px] !font-medium" value={l.title} onChange={(e) => setL({ ...l, title: e.target.value })} aria-invalid={!!err.title} />
          </Field>
          <div className="mt-3"><Toggle checked={l.anonymous} onChange={(v) => setL({ ...l, anonymous: v })} label="Anonym veröffentlichen (Name und Adresse erst nach Kontaktaufnahme)" /></div>
          {l.type === "vertretung" && <div className="mt-4"><Concept>Vertretungs- und Beschäftigungsmodelle haben unterschiedliche rechtliche Voraussetzungen. Das Inserat ersetzt keine rechtliche Prüfung, und wir sagen deren Ergebnis nicht zu.</Concept></div>}

          {LISTING_FIELDS[l.type].map((g, gi) => {
            const body = (
              <>
                {g.note && <p className="mb-4 text-[13.5px] text-ink2">{g.note}</p>}
                <div className="grid gap-4 sm:grid-cols-2">
                  {g.fields.map((f) => <FieldInput key={f.key} def={f} value={l.d[f.key]} onChange={(v) => setD(f.key, v)} error={err[f.key]} />)}
                </div>
                {g.vis && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-md bg-sunken/60 px-3 py-2">
                    <span className="label">Sichtbarkeit</span>
                    <select className="input !w-auto !py-1 !text-[13px]" value={l.visibility[g.vis] ?? "oeffentlich"} onChange={(e) => setL({ ...l, visibility: { ...l.visibility, [g.vis!]: e.target.value as Visibility } })}>
                      {(Object.keys(VIS_LABEL) as Visibility[]).map((v) => <option key={v} value={v}>{VIS_LABEL[v]}</option>)}
                    </select>
                  </div>
                )}
              </>
            );
            const head = <><span className="mr-2 text-accent">{String(gi + 1).padStart(2, "0")}</span>{g.title}{g.optional && <span className="label ml-3">optional</span>}</>;
            return g.optional ? (
              <details key={g.key} className="mt-8 border-t border-line pt-5" open={g.fields.some((f) => show(f, l.d[f.key]))}>
                <summary className="h2 cursor-pointer list-none">{head}<span className="ml-2 text-[13px] font-normal text-ink3">ein-/ausklappen</span></summary>
                <div className="mt-4">{body}</div>
              </details>
            ) : (
              <section key={g.key} className="mt-8 border-t border-line pt-5">
                <h2 className="h2 mb-4">{head}</h2>
                {body}
              </section>
            );
          })}
        </div>
        <div className="lg:sticky lg:top-6 lg:self-start"><Preview l={l} p={p} /></div>
      </div>
    </div>
  );
}

export default function Listings() {
  const ws = useWs();
  const mutate = useMutate();
  const s = scope(ws);
  const [editing, setEditing] = useState<Listing | null>(null);
  const [picking, setPicking] = useState(false);
  const [type, setType] = useState<"alle" | ListingType>("alle");
  const [status, setStatus] = useState<"alle" | ListingStatus>("alle");
  const [q, setQ] = useState("");

  if (editing) return <Editor key={editing.id} initial={editing} p={s.practice} onClose={() => setEditing(null)} />;

  const create = (t: ListingType) => {
    const today = iso(new Date());
    setPicking(false);
    setEditing({ id: uid(), practiceId: s.practice.id, type: t, title: "", status: "entwurf", anonymous: ws.settings.anonymousDefault && t !== "vertretung", createdAt: today, updatedAt: today, d: { specialty: s.practice.specialties[0] ?? "" }, visibility: t === "nachfolge" ? { preis: "kontakt", wirtschaft: "freigabe", grund: "freigabe" } : {} });
  };
  const list = s.listings.filter((l) => (type === "alle" || l.type === type) && (status === "alle" || l.status === status) && l.title.toLowerCase().includes(q.toLowerCase()));
  const setStatusOf = (id: string, st: ListingStatus) => mutate((w) => void (w.listings.find((x) => x.id === id)!.status = st));

  return (
    <>
      <PageHeader kicker="Inserate" title="Inserate" sub="Ein Praxisprofil, mehrere Ziele. Jedes Inserat fragt nur ab, was über Ihr Profil hinausgeht." actions={<Button variant="primary" onClick={() => setPicking(!picking)}>Neues Inserat</Button>} />

      {picking && (
        <div className="enter mb-8 grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4">
          {TYPES.map((t) => (
            <button key={t} type="button" onClick={() => create(t)} className="row-hover border-b border-r border-line p-5 text-left">
              <div className="label text-accent">{t === "vertretung" ? "Schnell, 1 Minute" : t === "nachfolge" ? "Geführt, 5 Schritte" : "Kurz"}</div>
              <div className="mt-2 text-[17px] font-bold tracking-[-0.03em]">{TYPE_LABEL[t]}</div>
              <div className="mt-1 text-[13px] text-ink2">{GOALS.find((g) => g.listing === t)?.text}</div>
            </button>
          ))}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented options={[{ value: "alle", label: "Alle" }, ...TYPES.map((t) => ({ value: t, label: TYPE_LABEL[t] }))]} value={type} onChange={setType} />
        <select className="input !w-auto" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
          <option value="alle">Jeder Status</option>
          {(Object.keys(STATUS_LABEL) as ListingStatus[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
        </select>
        <input className="input max-w-[220px]" placeholder="Suchen" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {list.length === 0 ? (
        <Empty title="Keine Inserate gefunden" text="Passen Sie die Filter an oder legen Sie ein neues Inserat an." />
      ) : (
        <div className="border-t border-line">
          {list.map((l) => {
            const n = s.matches.filter((m) => m.listingId === l.id && m.status !== "abgelehnt").length;
            return (
              <div key={l.id} className="row-hover grid items-center gap-x-6 gap-y-2 border-b border-line px-2 py-4 sm:grid-cols-[1fr_auto_auto_auto]">
                <button type="button" className="min-w-0 text-left" onClick={() => setEditing(l)}>
                  <div className="label">{TYPE_LABEL[l.type]}{l.anonymous ? " · anonym" : ""}</div>
                  <div className="truncate text-[16px] font-medium">{l.title}</div>
                  <div className="text-[13px] text-ink2">
                    {l.type === "vertretung" && l.d.start ? `${fmtDate(String(l.d.start))} bis ${fmtDate(String(l.d.end))}` : l.type === "nachfolge" ? `Übergabe ${fmtMonth(String(l.d.handover ?? ""))}` : l.d.startDate ? `Start ${fmtMonth(String(l.d.startDate))}` : "Zeitpunkt offen"}
                    {" · "}geändert {fmtDate(l.updatedAt)}
                  </div>
                </button>
                <span className="font-mono text-[12px] text-ink2">{n} Kandidaten</span>
                <span className="w-28"><Status tone={TONE[l.status]}>{STATUS_LABEL[l.status]}</Status></span>
                <div className={cx("flex gap-1.5")}>
                  <Button small onClick={() => setEditing(l)}>Bearbeiten</Button>
                  {l.status === "aktiv" && <Button small onClick={() => setStatusOf(l.id, "pausiert")}>Pausieren</Button>}
                  {l.status === "pausiert" && <Button small onClick={() => setStatusOf(l.id, "aktiv")}>Fortsetzen</Button>}
                  {l.status === "entwurf" && <Button small variant="danger" onClick={() => mutate((w) => void (w.listings = w.listings.filter((x) => x.id !== l.id)))}>Löschen</Button>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
