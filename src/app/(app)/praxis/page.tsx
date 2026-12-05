"use client";
import { useState } from "react";
import { Button, Chips, Concept, cx, FieldInput, PageHeader, Progress, Scale, Section, Segmented, Status } from "@/components/ui";
import { CARE, COMPAT_DIMS, DIGITAL_FIELDS, EQUIPMENT, type FieldDef, FOCUS, PRACTICE_FORMS, QUALIFICATIONS, SPECIALTIES } from "@/lib/options";
import { emptyPractice } from "@/lib/seed";
import { activePractice, completeness, uid, useMutate, useWs } from "@/lib/store";
import type { Practice } from "@/lib/types";

const TABS = [
  { value: "stamm", label: "Stammdaten" },
  { value: "struktur", label: "Struktur" },
  { value: "lage", label: "Lage und Räume" },
  { value: "compat", label: "Zusammenarbeit" },
  { value: "digital", label: "Digitalstand" },
  { value: "orte", label: "Standorte" },
] as const;
type Tab = (typeof TABS)[number]["value"];

const F: Record<"stamm" | "struktur" | "lage", FieldDef[]> = {
  stamm: [
    { key: "name", label: "Praxisname", kind: "text", required: true, wide: true },
    { key: "street", label: "Straße und Hausnummer", kind: "text" },
    { key: "zip", label: "Postleitzahl", kind: "text" },
    { key: "city", label: "Ort", kind: "text" },
    { key: "founded", label: "Gründungsjahr", kind: "text" },
    { key: "form", label: "Praxisform", kind: "select", options: PRACTICE_FORMS },
    { key: "care", label: "Versorgungsform", kind: "select", options: CARE },
    { key: "specialties", label: "Fachrichtungen", kind: "chips", options: SPECIALTIES, wide: true },
    { key: "qualifications", label: "Zusatzqualifikationen", kind: "chips", options: QUALIFICATIONS, wide: true },
    { key: "website", label: "Website", kind: "text", wide: true },
    { key: "description", label: "Praxisbeschreibung", kind: "textarea", wide: true, hint: "2–4 Sätze genügen" },
  ],
  struktur: [
    { key: "doctors", label: "Anzahl Ärzte", kind: "text" },
    { key: "staff", label: "Anzahl Mitarbeiter", kind: "text" },
    { key: "area", label: "Praxisfläche", kind: "text", hint: "m²" },
    { key: "rooms", label: "Behandlungsräume", kind: "text" },
    { key: "patients", label: "Patientenaufkommen", kind: "text", hint: "nur aggregiert, z. B. Fälle pro Quartal", wide: true },
    { key: "hours", label: "Sprechstundenzeiten", kind: "text", wide: true },
    { key: "focus", label: "Medizinische Schwerpunkte", kind: "chips", options: FOCUS, wide: true },
    { key: "equipment", label: "Vorhandene Ausstattung", kind: "chips", options: EQUIPMENT, wide: true },
  ],
  lage: [
    { key: "premises", label: "Räumlichkeiten", kind: "select", options: ["Miete", "Eigentum"] },
    { key: "accessible", label: "Barrierefreiheit", kind: "select", options: ["Ja", "Teilweise", "Nein"] },
    { key: "parking", label: "Parkmöglichkeiten", kind: "select", options: ["Eigene Parkplätze", "Öffentlich in der Nähe", "Kaum vorhanden"] },
    { key: "transit", label: "Verkehrsanbindung", kind: "text", hint: "z. B. Bus 5 Min., Bahnhof 1 km" },
  ],
};

export default function PracticePage() {
  const ws = useWs();
  const mutate = useMutate();
  const saved = activePractice(ws);
  const [tab, setTab] = useState<Tab>("stamm");
  const [draft, setDraft] = useState<Practice>(saved);
  const [error, setError] = useState("");
  const [newName, setNewName] = useState("");
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const comp = completeness(draft);
  const answered = COMPAT_DIMS.filter((d) => draft.compat[d.key] !== undefined).length;

  const set = (k: string, v: unknown) => setDraft({ ...draft, [k]: v } as Practice);
  const save = () => {
    if (draft.name.trim().length < 2) return setError("Bitte einen Praxisnamen angeben.");
    if (draft.zip && !/^\d{5}$/.test(draft.zip)) return setError("Die Postleitzahl muss fünfstellig sein.");
    setError("");
    mutate((w) => void (w.practices = w.practices.map((p) => (p.id === draft.id ? draft : p))));
  };

  return (
    <>
      <PageHeader
        kicker="Meine Praxis"
        title={saved.name || "Praxisprofil"}
        sub="Diese Angaben hinterlegen Sie einmal. Jedes Inserat greift darauf zurück, Sie geben nichts doppelt ein."
      />
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <Segmented options={TABS as unknown as { value: Tab; label: string }[]} value={tab} onChange={setTab} />
        <div className="w-56">
          <div className="mb-1.5 flex justify-between text-[12.5px] text-ink2"><span>Profil vollständig</span><span className="font-mono">{comp.done}/{comp.total}</span></div>
          <Progress value={comp.percent} />
        </div>
      </div>

      <div key={tab} className="enter max-w-3xl">
        {(tab === "stamm" || tab === "struktur" || tab === "lage") && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              {F[tab].map((f) => (
                <FieldInput key={f.key} def={f} value={draft[f.key as keyof Practice] as string} onChange={(v) => set(f.key, v ?? "")} />
              ))}
            </div>
            {tab === "stamm" && <div className="mt-6"><Concept>Bilder der Praxis lassen sich erst mit einem Backend hochladen. Im Prototyp gibt es bewusst keinen Upload.</Concept></div>}
          </>
        )}

        {tab === "compat" && (
          <>
            <p className="mb-2 text-[15px] text-ink2">
              Vertrauen entsteht im Gespräch. Diese zwölf Fragen zeigen vorab, wo Sie und ein Kandidat ähnlich denken und worüber Sie sprechen sollten. Es gibt keine richtigen Antworten und keine Bewertung Ihrer Person.
            </p>
            <div className="label mb-6">{answered} von {COMPAT_DIMS.length} beantwortet</div>
            {COMPAT_DIMS.map((d, i) => {
              const val = draft.compat[d.key];
              const setC = (v: number | string | undefined) => {
                const c = { ...draft.compat };
                if (v === undefined) delete c[d.key];
                else c[d.key] = v;
                set("compat", c);
              };
              return (
                <div key={d.key} className="grid gap-x-8 gap-y-3 border-t border-line py-5 sm:grid-cols-[200px_1fr]">
                  <div>
                    <div className="font-mono text-[11px] text-accent">{String(i + 1).padStart(2, "0")}</div>
                    <div className="font-medium">{d.topic}</div>
                    {d.kind === "scenario" && <div className="label mt-1">Situation</div>}
                  </div>
                  <div>
                    <div className="mb-3 text-[15px]">{d.question}</div>
                    {d.kind === "scale" ? (
                      <Scale value={val as number | undefined} onChange={setC} low={d.low!} high={d.high!} />
                    ) : d.kind === "choice" ? (
                      <Chips single options={d.options!} value={val ? [String(val)] : []} onChange={(v) => setC(v[0])} />
                    ) : (
                      <div className="space-y-1.5">
                        {d.options!.map((o) => (
                          <button key={o} type="button" aria-pressed={val === o} onClick={() => setC(val === o ? undefined : o)} className={cx("relative block w-full rounded-md border px-3.5 py-2 text-left text-[14px] transition-colors", val === o ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-ink")}>
                            {o}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </>
        )}

        {tab === "digital" && (
          <>
            <Concept>Diese Angaben sind freiwillig und dienen derzeit unserer Bedarfserhebung. Fertige Digitalisierungslösungen bieten wir noch nicht an.</Concept>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {DIGITAL_FIELDS.map((f) => (
                <FieldInput key={f.key} def={f} value={draft.digital[f.key as keyof Practice["digital"]]} onChange={(v) => set("digital", { ...draft.digital, [f.key]: v ?? "" })} />
              ))}
              <div className="sm:col-span-2">
                <div className="mb-2 text-[13px] text-ink2">Zustand der IT-Infrastruktur</div>
                <Scale value={draft.digital.itState || undefined} onChange={(v) => set("digital", { ...draft.digital, itState: v })} low="Veraltet, häufige Probleme" high="Aktuell und stabil" />
              </div>
            </div>
          </>
        )}

        {tab === "orte" && (
          <Section title="Ihre Praxen und Standorte">
            <ul className="border-t border-line">
              {ws.practices.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                  <div>
                    <div className="text-[15px] font-medium">{p.name || "Unbenannte Praxis"}</div>
                    <div className="text-[13px] text-ink2">{[p.street, `${p.zip} ${p.city}`.trim()].filter(Boolean).join(", ") || "Adresse fehlt"} · Profil {completeness(p).percent} %</div>
                  </div>
                  {p.id === saved.id ? <Status tone="ok">Aktiv</Status> : <Button small onClick={() => mutate((w) => void (w.activePracticeId = p.id))}>Wechseln</Button>}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              <input className="input max-w-xs" placeholder="Name des neuen Standorts" value={newName} onChange={(e) => setNewName(e.target.value)} />
              <Button
                disabled={newName.trim().length < 2}
                onClick={() => {
                  const id = uid();
                  mutate((w) => {
                    w.practices.push({ ...emptyPractice(id), name: newName.trim() });
                    w.activePracticeId = id;
                  });
                  setNewName("");
                }}
              >
                Standort anlegen
              </Button>
            </div>
          </Section>
        )}
      </div>

      {tab !== "orte" && (
        <div className={cx("sticky bottom-0 -mx-2 mt-8 flex items-center justify-between gap-4 border-t border-line bg-paper/95 px-2 py-3 backdrop-blur transition-opacity", dirty || error ? "opacity-100" : "opacity-60")}>
          <span className={cx("text-[13.5px]", error ? "text-bad" : "text-ink2")}>{error || (dirty ? "Ungespeicherte Änderungen" : "Alle Änderungen gespeichert")}</span>
          <div className="flex gap-2">
            <Button variant="ghost" disabled={!dirty} onClick={() => { setDraft(saved); setError(""); }}>Verwerfen</Button>
            <Button variant="primary" disabled={!dirty} onClick={save}>Speichern</Button>
          </div>
        </div>
      )}
    </>
  );
}
