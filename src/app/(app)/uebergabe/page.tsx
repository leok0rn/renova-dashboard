"use client";
import Link from "next/link";
import { useState } from "react";
import { Button, Concept, cx, Empty, PageHeader, Progress, Stat } from "@/components/ui";
import { projectProgress, scope } from "@/lib/derive";
import { fmtMonth } from "@/lib/format";
import { OWNER_LABEL, PHASES } from "@/lib/options";
import { useMutate, useWs } from "@/lib/store";

export default function Transition() {
  const ws = useWs();
  const mutate = useMutate();
  const s = scope(ws);
  const [pid, setPid] = useState<string | undefined>(s.projects[0]?.id);
  const project = s.projects.find((p) => p.id === pid) ?? s.projects[0];
  const [openPhase, setOpenPhase] = useState<string | null>(null);

  if (!project)
    return (
      <>
        <PageHeader kicker="Übergabe" title="Übergabe" />
        <Empty title="Noch keine laufende Übergabe" text="Wenn Sie mit einem Kandidaten für die Nachfolge konkret werden, starten Sie die Übergabe in dessen Profil. Ab dann führt Sie dieser Bereich durch acht Phasen." action={<Link href="/kandidaten"><Button variant="primary">Zu den Kandidaten</Button></Link>} />
      </>
    );

  const pr = projectProgress(project);
  const cand = s.candidate(project.candidateId);
  const toggle = (phase: string, task: string) =>
    mutate((w) => {
      const t = w.projects.find((p) => p.id === project.id)!.phases.find((p) => p.key === phase)!.tasks.find((x) => x.id === task)!;
      t.done = !t.done;
    });

  return (
    <>
      <PageHeader
        kicker="Übergabe"
        title={`Übergabe an ${cand?.name ?? "–"}`}
        sub="Acht Phasen in fester Reihenfolge. Eine Zeitleiste statt Kanban, weil die Schritte aufeinander aufbauen und Sie auf einen Blick sehen sollen, wo Sie stehen."
        actions={s.projects.length > 1 ? <select className="input" value={project.id} onChange={(e) => setPid(e.target.value)}>{s.projects.map((p) => <option key={p.id} value={p.id}>{s.candidate(p.candidateId)?.name}</option>)}</select> : undefined}
      />
      <div className="mb-10 grid grid-cols-2 gap-8 lg:grid-cols-4">
        <Stat label="Aktuelle Phase" value={`${Math.min(pr.current + 1, 8)} / 8`} hint={PHASES[Math.min(pr.current, 7)].title} tone="accent" />
        <Stat label="Aufgaben erledigt" value={`${pr.done} / ${pr.total}`} tone="ok" />
        <Stat label="Geplante Übergabe" value={<span className="text-[22px]">{fmtMonth(project.targetDate)}</span>} />
        <Stat label="Freigegebene Dokumente" value={s.documents.filter((d) => d.sharedWith.includes(project.candidateId)).length} hint={<Link href="/dokumente" className="hover:text-accent">Dokumente verwalten →</Link>} />
      </div>
      <div className="mb-8"><Progress value={(pr.done / pr.total) * 100} /></div>

      <ol>
        {project.phases.map((ph, i) => {
          const meta = PHASES.find((x) => x.key === ph.key)!;
          const done = ph.tasks.every((t) => t.done);
          const current = i === pr.current;
          const open = openPhase ? openPhase === ph.key : current;
          const n = ph.tasks.filter((t) => t.done).length;
          return (
            <li key={ph.key} className="grid grid-cols-[44px_1fr] gap-x-4">
              <div className="flex flex-col items-center">
                <span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-full border font-mono text-[11px] transition-colors", done ? "border-accent bg-accent text-paper" : current ? "border-accent text-accent" : "border-line text-ink3")}>{String(i + 1).padStart(2, "0")}</span>
                {i < 7 && <span className={cx("w-px flex-1", done ? "bg-accent" : "bg-line")} />}
              </div>
              <div className="pb-6">
                <button type="button" className="flex w-full items-baseline justify-between gap-4 text-left" onClick={() => setOpenPhase(open ? "none" : ph.key)}>
                  <span>
                    <span className={cx("text-[17px] font-bold tracking-[-0.03em]", !done && !current && "text-ink2")}>{meta.title}</span>
                    {current && <span className="label ml-3 text-accent">aktuell</span>}
                    <span className="block text-[13.5px] text-ink2">{meta.text}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[12px] text-ink3">{n}/{ph.tasks.length}</span>
                </button>
                {open && (
                  <ul className="enter mt-3 rounded-lg border border-line bg-surface">
                    {ph.tasks.map((t) => (
                      <li key={t.id} className="flex items-center gap-3 border-b border-line px-3.5 py-2.5 last:border-b-0">
                        <input type="checkbox" id={`${ph.key}-${t.id}`} className="h-4 w-4 accent-[var(--color-accent)]" checked={t.done} onChange={() => toggle(ph.key, t.id)} />
                        <label htmlFor={`${ph.key}-${t.id}`} className={cx("flex-1 cursor-pointer text-[14.5px]", t.done && "text-ink3 line-through")}>{t.title}</label>
                        <span className="label">{OWNER_LABEL[t.owner]}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <Concept>Wir organisieren und koordinieren. Verträge, Bewertung und steuerliche Fragen klären Fachanwälte und Steuerberater; über die Nachbesetzung entscheidet der Zulassungsausschuss.</Concept>
    </>
  );
}
