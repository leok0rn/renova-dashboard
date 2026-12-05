"use client";
import { useState } from "react";
import { Button, cx, PageHeader, Section, Segmented, Status, type Tone } from "@/components/ui";
import { scope } from "@/lib/derive";
import { addDays, addMonths, fmtDay, iso, monthName } from "@/lib/format";
import { APPT_LABEL } from "@/lib/options";
import { useMutate, useWs } from "@/lib/store";
import type { AppointmentType } from "@/lib/types";

type St = "offen" | "bestaetigt" | "abgeschlossen";
const ST: Record<St, { tone: Tone; label: string; cls: string }> = {
  offen: { tone: "warn", label: "Offen", cls: "border-warn bg-warn-soft text-ink" },
  bestaetigt: { tone: "accent", label: "Bestätigt", cls: "border-accent bg-accent-soft text-ink" },
  abgeschlossen: { tone: "mute", label: "Abgeschlossen", cls: "border-ink3 bg-sunken text-ink2" },
};

export default function Calendar() {
  const ws = useWs();
  const mutate = useMutate();
  const s = scope(ws);
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [type, setType] = useState<"alle" | AppointmentType>("alle");
  const today = iso(new Date());

  const items = [
    ...s.appointments.map((a) => ({ id: a.id, type: a.type, title: a.title, start: a.start, end: a.end, time: a.time, who: s.candidate(a.candidateId)?.name, status: a.status as St, listing: false })),
    ...s.listings.filter((l) => l.type === "vertretung" && l.status === "aktiv" && l.d.start).map((l) => ({ id: l.id, type: "vertretung" as const, title: `${l.title} (unbesetzt)`, start: String(l.d.start), end: String(l.d.end ?? l.d.start), time: String(l.d.hours ?? ""), who: undefined as string | undefined, status: "offen" as St, listing: true })),
  ].filter((i) => type === "alle" || i.type === type).sort((a, b) => a.start.localeCompare(b.start));

  const first = addDays(month, -((month.getDay() + 6) % 7));
  const days = Array.from({ length: 42 }, (_, i) => addDays(first, i));
  const inMonth = items.filter((i) => i.end >= iso(month) && i.start < iso(addMonths(month, 1)));
  const setStatus = (id: string, st: St) => mutate((w) => void (w.appointments.find((a) => a.id === id)!.status = st));

  return (
    <>
      <PageHeader kicker="Kalender" title={monthName(month)} actions={<><Button onClick={() => setMonth(addMonths(month, -1))}>←</Button><Button onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Heute</Button><Button onClick={() => setMonth(addMonths(month, 1))}>→</Button></>} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Segmented options={[{ value: "alle", label: "Alle" }, ...(Object.keys(APPT_LABEL) as AppointmentType[]).map((k) => ({ value: k, label: APPT_LABEL[k] }))]} value={type} onChange={setType} />
        <div className="flex gap-4">{(Object.keys(ST) as St[]).map((k) => <Status key={k} tone={ST[k].tone}>{ST[k].label}</Status>)}</div>
      </div>

      <div className="mb-10 overflow-hidden rounded-lg border border-line bg-surface">
        <div className="grid grid-cols-7 border-b border-line">
          {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d) => <div key={d} className="label px-2 py-2">{d}</div>)}
        </div>
        <div className="grid grid-cols-7">
          {days.map((d, i) => {
            const k = iso(d);
            const here = items.filter((x) => x.start <= k && x.end >= k);
            return (
              <div key={k} className={cx("min-h-[84px] border-b border-line p-1.5", i % 7 !== 6 && "border-r", d.getMonth() !== month.getMonth() && "bg-paper/70 text-ink3")}>
                <div className={cx("mb-1 inline-grid h-5 min-w-5 place-items-center px-1 font-mono text-[11px]", k === today && "rounded bg-ink text-paper")}>{d.getDate()}</div>
                {here.map((x) => (
                  <div key={x.id} title={x.title} className={cx("mb-0.5 truncate border-l-2 px-1.5 py-0.5 text-[11.5px] leading-tight", ST[x.status].cls)}>
                    {x.start === k || d.getDay() === 1 ? APPT_LABEL[x.type] : " "}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <Section n="01" title={`Einträge im ${monthName(month)}`} aside={`${inMonth.length} Einträge`}>
        {inMonth.length === 0 ? (
          <p className="text-ink2">Keine Einträge in diesem Monat.</p>
        ) : (
          <ul className="border-t border-line">
            {inMonth.map((x) => (
              <li key={x.id} className="grid items-center gap-x-5 gap-y-1 border-b border-line px-2 py-3 sm:grid-cols-[120px_1fr_auto_auto]">
                <span className="text-[15px] font-bold tracking-[-0.02em]">{fmtDay(x.start)}{x.end !== x.start ? ` – ${fmtDay(x.end)}` : ""}</span>
                <span className="min-w-0">
                  <span className="label block">{APPT_LABEL[x.type]}{x.time ? ` · ${x.time}` : ""}</span>
                  <span className="block truncate text-[15px]">{x.title}{x.who ? ` · ${x.who}` : ""}</span>
                </span>
                <span className="w-28"><Status tone={ST[x.status].tone}>{ST[x.status].label}</Status></span>
                <span className="flex w-28 justify-end">
                  {!x.listing && x.status === "offen" && <Button small onClick={() => setStatus(x.id, "bestaetigt")}>Bestätigen</Button>}
                  {!x.listing && x.status === "bestaetigt" && x.end < today && <Button small onClick={() => setStatus(x.id, "abgeschlossen")}>Abschließen</Button>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Section>
    </>
  );
}
