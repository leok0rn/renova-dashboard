"use client";
import Link from "next/link";
import { Button, cx, PageHeader, Panel, Progress, Section, Stat, Status } from "@/components/ui";
import { openTasks, projectProgress, scope } from "@/lib/derive";
import { daysUntil, fmtDay, fmtMonth, iso, parse } from "@/lib/format";
import { APPT_LABEL, PHASES, STATUS_LABEL, TYPE_LABEL } from "@/lib/options";
import { completeness, useWs } from "@/lib/store";

const WD = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

export default function Overview() {
  const ws = useWs();
  const s = scope(ws);
  const tasks = openTasks(ws);
  const comp = completeness(s.practice);
  const today = iso(new Date());
  const active = s.listings.filter((l) => l.status === "aktiv");
  const neu = s.matches.filter((m) => m.status === "neu").length;
  const unread = s.conversations.reduce((n, c) => n + c.unread, 0);

  const upcoming = [
    ...s.appointments.filter((a) => a.end >= today).map((a) => ({ id: a.id, start: a.start, end: a.end, title: a.title, type: APPT_LABEL[a.type], who: s.candidate(a.candidateId)?.name, open: a.status === "offen" })),
    ...s.listings.filter((l) => l.type === "vertretung" && l.status === "aktiv" && String(l.d.end) >= today).map((l) => ({ id: l.id, start: String(l.d.start), end: String(l.d.end), title: l.title, type: "Vertretung", who: undefined as string | undefined, open: true })),
  ].sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5);

  return (
    <>
      <PageHeader
        kicker="Übersicht"
        title={`Guten Tag, ${[ws.user.title, ws.user.lastName].filter(Boolean).join(" ")}.`}
        sub={<>{s.practice.name} · {s.practice.zip} {s.practice.city}</>}
        actions={<Link href="/inserate"><Button variant="primary">Neues Inserat</Button></Link>}
      />

      <div className="mb-12 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
        <Stat label="Aktive Inserate" value={active.length} hint={`${s.listings.length} insgesamt`} tone="accent" />
        <Stat label="Neue Kandidaten" value={neu} hint={`${s.matches.filter((m) => m.status !== "abgelehnt").length} im Blick`} tone={neu ? "ok" : "mute"} />
        <Stat label="Ungelesene Nachrichten" value={unread} hint={`${s.conversations.length} Gespräche`} tone={unread ? "accent" : "mute"} />
        <Stat label="Offene Aufgaben" value={tasks.length} hint="siehe unten" tone={tasks.length ? "warn" : "mute"} />
      </div>

      <div className="grid gap-x-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <Section n="01" title="Als Nächstes" aside={`${tasks.length} offen`}>
            {tasks.length === 0 ? (
              <p className="text-ink2">Nichts offen. Alles ist auf dem aktuellen Stand.</p>
            ) : (
              <ul className="border-t border-line">
                {tasks.slice(0, 7).map((t, i) => (
                  <li key={i}>
                    <Link href={t.href} className="row-hover group flex items-center justify-between gap-4 border-b border-line px-2 py-3">
                      <span className="min-w-0">
                        <span className="label block">{t.area}</span>
                        <span className="block truncate text-[15px]">{t.title}</span>
                      </span>
                      <span className="text-ink3 transition-transform group-hover:translate-x-0.5 group-hover:text-accent">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section n="02" title="Termine und Vertretungen" aside={<Link href="/kalender" className="hover:text-accent">Kalender →</Link>}>
            {upcoming.length === 0 ? (
              <p className="text-ink2">Keine anstehenden Termine.</p>
            ) : (
              <ul className="border-t border-line">
                {upcoming.map((a) => (
                  <li key={a.id} className="flex items-center gap-5 border-b border-line px-2 py-3">
                    <div className="w-16 shrink-0">
                      <div className="label">{WD[parse(a.start).getDay()]}</div>
                      <div className="text-[17px] font-bold tracking-[-0.03em]">{fmtDay(a.start)}</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px]">{a.title}</div>
                      <div className="text-[13px] text-ink2">{a.type}{a.who ? ` · ${a.who}` : ""}{a.end !== a.start ? ` · bis ${fmtDay(a.end)}` : ""}</div>
                    </div>
                    <Status tone={a.open ? "warn" : "ok"}>{a.open ? "Offen" : "Bestätigt"}</Status>
                    <span className="hidden w-20 text-right font-mono text-[11px] text-ink3 sm:block">in {daysUntil(a.start)} T.</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <div>
          <Section n="03" title="Laufende Übergabe">
            {s.projects.length === 0 ? (
              <p className="text-ink2">Noch keine Übergabe gestartet. Sie beginnt, sobald Sie mit einem Kandidaten konkret werden.</p>
            ) : (
              s.projects.map((p) => {
                const pr = projectProgress(p);
                return (
                  <Link key={p.id} href="/uebergabe" className="block">
                    <Panel rule="accent" className="p-5 transition-colors hover:border-ink">
                      <div className="label">Phase {Math.min(pr.current + 1, 8)} von 8</div>
                      <div className="mt-1 text-[17px] font-bold tracking-[-0.03em]">{PHASES[Math.min(pr.current, 7)].title}</div>
                      <div className="mt-0.5 text-[13px] text-ink2">mit {s.candidate(p.candidateId)?.name} · Ziel {fmtMonth(p.targetDate)}</div>
                      <div className="mt-4 flex gap-1">
                        {p.phases.map((ph, i) => (
                          <span key={ph.key} className={cx("h-1.5 flex-1", i < pr.current ? "bg-accent" : i === pr.current ? "bg-accent/40" : "bg-sunken")} />
                        ))}
                      </div>
                      <div className="mt-2 text-[12.5px] text-ink3">{pr.done} von {pr.total} Aufgaben erledigt</div>
                    </Panel>
                  </Link>
                );
              })
            )}
          </Section>

          <Section n="04" title="Praxisprofil" aside={`${comp.percent} %`}>
            <Progress value={comp.percent} tone={comp.percent === 100 ? "ok" : "accent"} />
            {comp.missing.length ? (
              <>
                <p className="mt-3 text-[13.5px] text-ink2">Es fehlen noch {comp.missing.length} Bereiche. Vollständige Profile lassen sich besser abgleichen.</p>
                <ul className="mt-2 text-[13.5px]">
                  {comp.missing.slice(0, 4).map((m) => <li key={m} className="border-b border-line py-1.5 text-ink2">{m}</li>)}
                </ul>
                <Link href="/praxis" className="mt-3 inline-block text-[13.5px] font-medium hover:text-accent">Profil vervollständigen →</Link>
              </>
            ) : (
              <p className="mt-3 text-[13.5px] text-ink2">Ihr Profil ist vollständig.</p>
            )}
          </Section>

          <Section n="05" title="Inserate" aside={<Link href="/inserate" className="hover:text-accent">Alle →</Link>}>
            <ul className="border-t border-line">
              {s.listings.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                  <span className="min-w-0">
                    <span className="label block">{TYPE_LABEL[l.type]}</span>
                    <span className="block truncate text-[14px]">{l.title}</span>
                  </span>
                  <Status tone={l.status === "aktiv" ? "ok" : l.status === "entwurf" ? "warn" : "mute"}>{STATUS_LABEL[l.status]}</Status>
                </li>
              ))}
              {s.listings.length === 0 && <li className="py-3 text-ink2">Noch keine Inserate für diese Praxis.</li>}
            </ul>
          </Section>
        </div>
      </div>
    </>
  );
}
