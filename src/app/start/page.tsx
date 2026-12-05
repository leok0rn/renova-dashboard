"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";
import { PrototypeStrip } from "@/components/Shell";
import { Button, cx, Field, Mark, Progress } from "@/components/ui";
import { GOALS, ROLES, SPECIALTIES } from "@/lib/options";
import { useStore } from "@/lib/store";
import type { Goal } from "@/lib/types";

const practiceSchema = z.object({
  practiceName: z.string().trim().min(2, "Bitte den Namen der Praxis angeben."),
  specialty: z.string().min(1, "Bitte eine Fachrichtung wählen."),
  zip: z.string().regex(/^\d{5}$/, "Fünfstellige Postleitzahl."),
  city: z.string().trim().min(2, "Bitte den Ort angeben."),
  role: z.string().min(1, "Bitte Ihre Funktion wählen."),
});
const accountSchema = z.object({
  firstName: z.string().trim().min(1, "Bitte den Vornamen angeben."),
  lastName: z.string().trim().min(1, "Bitte den Nachnamen angeben."),
  email: z.email("Bitte eine gültige E-Mail-Adresse angeben."),
  password: z.string().min(8, "Mindestens 8 Zeichen."),
});

const STEPS = ["Ziel", "Praxis", "Konto"];

export default function Start() {
  const ws = useStore((s) => s.ws);
  const init = useStore((s) => s.init);
  const mutate = useStore((s) => s.mutate);
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [v, setV] = useState({ practiceName: "", specialty: "", zip: "", city: "", role: ROLES[0], title: "", firstName: "", lastName: "", email: "", password: "", phone: "" });
  const [err, setErr] = useState<Record<string, string>>({});

  useEffect(() => {
    void init();
  }, [init]);
  if (!ws) return <div className="label p-10">Lädt …</div>;

  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV({ ...v, [k]: e.target.value });
  const check = (schema: z.ZodType) => {
    const r = schema.safeParse(v);
    const next: Record<string, string> = {};
    if (!r.success) for (const i of r.error.issues) next[String(i.path[0])] ??= i.message;
    setErr(next);
    return r.success;
  };

  const next = () => {
    if (step === 0) {
      if (!goals.length) return setErr({ goals: "Bitte mindestens ein Ziel wählen." });
      setErr({});
      return setStep(1);
    }
    if (step === 1) return check(practiceSchema) && setStep(2);
    if (!check(accountSchema)) return;
    // Das Passwort wird bewusst nicht gespeichert: der Prototyp hat keine Anmeldung.
    mutate((w) => {
      w.onboarded = true;
      w.user = { ...w.user, title: v.title, firstName: v.firstName, lastName: v.lastName, email: v.email, phone: v.phone, role: v.role };
      const p = w.practices[0];
      Object.assign(p, { name: v.practiceName, specialties: [v.specialty], zip: v.zip, city: v.city, goals });
    });
    router.replace("/uebersicht");
  };
  const skip = () => {
    mutate((w) => void (w.onboarded = true));
    router.replace("/uebersicht");
  };

  const inp = (k: keyof typeof v, type = "text") => <input className="input" type={type} value={v[k]} onChange={set(k)} aria-invalid={!!err[k]} />;

  return (
    <div className="flex min-h-screen flex-col">
      <PrototypeStrip />
      <div className="grid flex-1 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <aside className="flex flex-col justify-between border-line px-8 py-8 lg:border-r lg:px-12 lg:py-12">
          <div className="flex items-center gap-2.5">
            <Mark />
            <span className="text-[17px] font-bold tracking-[-0.04em]">Staffel</span>
            <span className="label ml-1">Arbeitstitel</span>
          </div>
          <div className="my-10">
            <h1 className="display">Der Weg zur Übergabe beginnt lange vor dem Stichtag.</h1>
            <p className="mt-5 max-w-md text-[15px] text-ink2">
              Vertretung, Anstellung, Partnerschaft, Nachfolge: Sie legen Ihre Praxis einmal an und entscheiden dann, wofür Sie jemanden suchen.
            </p>
          </div>
          <ol className="space-y-2">
            {STEPS.map((s, i) => (
              <li key={s} className={cx("flex items-center gap-3 text-[14px]", i === step ? "text-ink" : "text-ink3")}>
                <span className="font-mono text-[11px]">0{i + 1}</span>
                <span className={cx(i === step && "font-medium")}>{s}</span>
                {i < step && <span className="label text-ok">erledigt</span>}
              </li>
            ))}
          </ol>
        </aside>

        <main className="px-8 py-8 lg:px-16 lg:py-12">
          <div className="mx-auto max-w-xl">
            <Progress value={((step + 1) / 3) * 100} />
            <div key={step} className="enter mt-10">
              {step === 0 && (
                <>
                  <div className="label mb-3">Schritt 1 von 3</div>
                  <h2 className="text-[26px] font-bold tracking-[-0.035em]">Was möchten Sie für Ihre Praxis erreichen?</h2>
                  <p className="mt-2 text-ink2">Mehrere Ziele sind möglich. Sie können sie später jederzeit ändern.</p>
                  <div className="mt-6 border-t border-line">
                    {GOALS.map((g) => {
                      const on = goals.includes(g.key);
                      return (
                        <button
                          key={g.key}
                          type="button"
                          aria-pressed={on}
                          onClick={() => setGoals(on ? goals.filter((x) => x !== g.key) : [...goals, g.key])}
                          className={cx("relative flex w-full items-center justify-between gap-4 border-b border-line py-3.5 pl-4 pr-2 text-left transition-colors", on ? "bg-accent-soft" : "hover:bg-sunken")}
                        >
                          {on && <span className="absolute inset-y-0 left-0 w-[3px] bg-accent" />}
                          <span>
                            <span className="block text-[15.5px] font-medium">{g.label}</span>
                            <span className="block text-[13px] text-ink2">{g.text}</span>
                          </span>
                          <span className={cx("label", on ? "text-accent" : "text-ink3")}>{on ? "gewählt" : g.key === "modernisierung" ? "Interesse" : ""}</span>
                        </button>
                      );
                    })}
                  </div>
                  {err.goals && <p className="mt-2 text-[13px] text-bad">{err.goals}</p>}
                </>
              )}
              {step === 1 && (
                <>
                  <div className="label mb-3">Schritt 2 von 3</div>
                  <h2 className="text-[26px] font-bold tracking-[-0.035em]">Ihre Praxis</h2>
                  <p className="mt-2 text-ink2">Nur das Nötigste. Den Rest ergänzen Sie später im Praxisprofil.</p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <Field label="Name der Praxis" required error={err.practiceName} wide>{inp("practiceName")}</Field>
                    <Field label="Fachrichtung" required error={err.specialty}>
                      <select className="input" value={v.specialty} onChange={set("specialty")} aria-invalid={!!err.specialty}>
                        <option value="">Bitte wählen</option>
                        {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </Field>
                    <Field label="Ihre Funktion" required error={err.role}>
                      <select className="input" value={v.role} onChange={set("role")}>{ROLES.map((s) => <option key={s}>{s}</option>)}</select>
                    </Field>
                    <Field label="Postleitzahl" required error={err.zip}>{inp("zip")}</Field>
                    <Field label="Ort" required error={err.city}>{inp("city")}</Field>
                  </div>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="label mb-3">Schritt 3 von 3</div>
                  <h2 className="text-[26px] font-bold tracking-[-0.035em]">Ihr Konto</h2>
                  <p className="mt-2 text-ink2">Im Prototyp wird kein echtes Konto angelegt und kein Passwort gespeichert.</p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <Field label="Akademischer Titel" hint="optional">{inp("title")}</Field>
                    <div className="hidden sm:block" />
                    <Field label="Vorname" required error={err.firstName}>{inp("firstName")}</Field>
                    <Field label="Nachname" required error={err.lastName}>{inp("lastName")}</Field>
                    <Field label="E-Mail-Adresse" required error={err.email}>{inp("email", "email")}</Field>
                    <Field label="Telefonnummer" hint="optional">{inp("phone", "tel")}</Field>
                    <Field label="Passwort" required error={err.password} hint="wird nicht gespeichert" wide>{inp("password", "password")}</Field>
                  </div>
                </>
              )}
            </div>
            <div className="mt-8 flex items-center justify-between gap-3">
              <div>{step > 0 && <Button variant="ghost" onClick={() => { setErr({}); setStep(step - 1); }}>Zurück</Button>}</div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" onClick={skip}>Überspringen, Beispielpraxis ansehen</Button>
                <Button variant="primary" onClick={next}>{step === 2 ? "Dashboard öffnen" : "Weiter"}</Button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
