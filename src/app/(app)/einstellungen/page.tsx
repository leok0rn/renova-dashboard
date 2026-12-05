"use client";
import { useRouter } from "next/navigation";
import { Button, Concept, Field, PageHeader, Section, Toggle } from "@/components/ui";
import { useMutate, useStore, useWs } from "@/lib/store";
import type { Settings, User } from "@/lib/types";

export default function SettingsPage() {
  const ws = useWs();
  const mutate = useMutate();
  const reset = useStore((s) => s.reset);
  const router = useRouter();
  const st = ws.settings;
  const set = (k: keyof Settings, v: boolean | string) => mutate((w) => void ((w.settings[k] as boolean | string) = v));
  const setUser = (k: keyof User) => (e: React.ChangeEvent<HTMLInputElement>) => mutate((w) => void (w.user[k] = e.target.value));

  return (
    <>
      <PageHeader kicker="Einstellungen" title="Einstellungen" />
      <div className="max-w-3xl">
        <Section n="01" title="Konto">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Titel"><input className="input" value={ws.user.title} onChange={setUser("title")} /></Field>
            <div className="hidden sm:block" />
            <Field label="Vorname"><input className="input" value={ws.user.firstName} onChange={setUser("firstName")} /></Field>
            <Field label="Nachname"><input className="input" value={ws.user.lastName} onChange={setUser("lastName")} /></Field>
            <Field label="E-Mail-Adresse"><input className="input" value={ws.user.email} onChange={setUser("email")} /></Field>
            <Field label="Telefonnummer"><input className="input" value={ws.user.phone} onChange={setUser("phone")} /></Field>
          </div>
        </Section>

        <Section n="02" title="Benachrichtigungen">
          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle checked={st.notifyMatches} onChange={(v) => set("notifyMatches", v)} label="Neue Kandidaten" />
            <Toggle checked={st.notifyMessages} onChange={(v) => set("notifyMessages", v)} label="Neue Nachrichten" />
            <Toggle checked={st.notifyAppointments} onChange={(v) => set("notifyAppointments", v)} label="Termine und Erinnerungen" />
            <Field label="Zusammenfassung per E-Mail">
              <select className="input" value={st.digest} onChange={(e) => set("digest", e.target.value)}>{["Sofort", "Täglich", "Wöchentlich", "Nie"].map((o) => <option key={o}>{o}</option>)}</select>
            </Field>
          </div>
          <div className="mt-3"><Concept>Die Auswahl wird gespeichert. Der Prototyp versendet aber keine E-Mails.</Concept></div>
        </Section>

        <Section n="03" title="Sichtbarkeit">
          <div className="grid gap-2 sm:grid-cols-2">
            <Toggle checked={st.anonymousDefault} onChange={(v) => set("anonymousDefault", v)} label="Neue Inserate standardmäßig anonym" />
            <Toggle checked={st.showCity} onChange={(v) => set("showCity", v)} label="Ort in anonymen Inseraten zeigen" />
          </div>
          <p className="mt-3 text-[13.5px] text-ink2">Wirtschaftliche Angaben und Dokumente geben Sie immer einzeln frei, je Inserat und je Person.</p>
        </Section>

        <Section n="04" title="Zugriffsrechte">
          <table className="w-full text-left text-[14px]">
            <thead><tr className="border-b border-line"><th className="label py-2 font-normal">Person</th><th className="label py-2 font-normal">Rolle</th><th className="label py-2 font-normal">Zugriff</th></tr></thead>
            <tbody>{st.team.map((t) => <tr key={t.name} className="border-b border-line"><td className="py-2.5 font-medium">{t.name}</td><td className="py-2.5 text-ink2">{t.role}</td><td className="py-2.5 text-ink2">{t.access}</td></tr>)}</tbody>
          </table>
          <div className="mt-3"><Concept>Rollen und Rechte sind als Modell angelegt. Durchgesetzt werden sie erst mit echter Anmeldung im Backend.</Concept></div>
        </Section>

        <Section n="05" title="Datenschutz und Prototyp">
          <ul className="mb-4 space-y-1.5 text-[14px] text-ink2">
            <li>Es werden keine Patientendaten erhoben. Patientenstruktur und Fallzahlen nur aggregiert.</li>
            <li>Alle Eingaben liegen ausschließlich im Speicher dieses Browsers und verlassen ihn nicht.</li>
            <li>Dieser Prototyp erfüllt noch keine rechtlichen Anforderungen an einen Produktivbetrieb.</li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" onClick={async () => { await reset(); router.replace("/start"); }}>Prototyp zurücksetzen und Onboarding neu starten</Button>
          </div>
        </Section>
      </div>
    </>
  );
}
