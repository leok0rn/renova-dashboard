"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, Button, cx, Drawer, Empty, PageHeader, Segmented, Status, type Tone } from "@/components/ui";
import { scope } from "@/lib/derive";
import { addDays, fmtMonth, iso } from "@/lib/format";
import { type Criterion, explainMatch, summarize } from "@/lib/matching";
import { MATCH_LABEL, TYPE_LABEL } from "@/lib/options";
import { newProjectPhases } from "@/lib/seed";
import { uid, useMutate, useWs } from "@/lib/store";
import type { Match, MatchStatus } from "@/lib/types";

const KIND: Record<Criterion["kind"], { tone: Tone; label: string; bar: string }> = {
  match: { tone: "ok", label: "Passt", bar: "bg-ok" },
  talk: { tone: "warn", label: "Gesprächsthema", bar: "bg-warn" },
  differ: { tone: "bad", label: "Unterschiedlich", bar: "bg-bad" },
  open: { tone: "mute", label: "Offen", bar: "bg-line" },
};
const STATUS_TONE: Record<MatchStatus, Tone> = { neu: "accent", gemerkt: "warn", kontakt: "ok", gespraech: "ok", abgelehnt: "mute" };

function Bar({ cs }: { cs: Criterion[] }) {
  const s = summarize(cs);
  return (
    <div>
      <div className="flex h-1.5 w-full gap-px overflow-hidden">
        {(["match", "talk", "differ", "open"] as const).map((k) => s[k] > 0 && <span key={k} className={KIND[k].bar} style={{ flex: s[k] }} />)}
      </div>
      <div className="mt-1.5 text-[12.5px] text-ink2">
        {s.match} von {s.answered} Kriterien passen{s.talk ? ` · ${s.talk} Gesprächsthemen` : ""}{s.differ ? ` · ${s.differ} Unterschiede` : ""}
      </div>
    </div>
  );
}

function Criteria({ cs }: { cs: Criterion[] }) {
  return (
    <>
      {(["Rahmen", "Zusammenarbeit"] as const).map((g) => (
        <div key={g} className="mb-6">
          <div className="label mb-2">{g}</div>
          <ul className="border-t border-line">
            {cs.filter((c) => c.group === g).map((c) => (
              <li key={c.label} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-2">
                <div>
                  <div className="text-[14px] font-medium">{c.label}</div>
                  <div className="text-[13px] text-ink2">{c.detail}</div>
                </div>
                <Status tone={KIND[c.kind].tone}>{KIND[c.kind].label}</Status>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}

export default function Candidates() {
  const ws = useWs();
  const mutate = useMutate();
  const router = useRouter();
  const s = scope(ws);
  const [filter, setFilter] = useState<"offen" | MatchStatus | "alle">("offen");
  const [listing, setListing] = useState("alle");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [cmp, setCmp] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [date, setDate] = useState(iso(addDays(new Date(), 7)));

  const rows = s.matches
    .map((m) => {
      const c = s.candidate(m.candidateId)!;
      const l = s.listings.find((x) => x.id === m.listingId)!;
      return { m, c, l, cs: explainMatch(s.practice, l, c) };
    })
    .filter((r) => (filter === "alle" || (filter === "offen" ? r.m.status !== "abgelehnt" : r.m.status === filter)) && (listing === "alle" || r.l.id === listing) && `${r.c.name} ${r.c.specialty} ${r.c.region}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => summarize(b.cs).match / (summarize(b.cs).answered || 1) - summarize(a.cs).match / (summarize(a.cs).answered || 1));

  const open = rows.find((r) => r.m.id === openId) ?? s.matches.filter((m) => m.id === openId).map((m) => { const c = s.candidate(m.candidateId)!; const l = s.listings.find((x) => x.id === m.listingId)!; return { m, c, l, cs: explainMatch(s.practice, l, c) }; })[0];
  const setStatus = (m: Match, st: MatchStatus) => mutate((w) => void (w.matches.find((x) => x.id === m.id)!.status = st));

  const contact = (m: Match) => {
    mutate((w) => {
      const x = w.matches.find((y) => y.id === m.id)!;
      if (x.status === "neu" || x.status === "gemerkt") x.status = "kontakt";
      if (!w.conversations.some((k) => k.candidateId === m.candidateId && k.listingId === m.listingId)) w.conversations.unshift({ id: uid(), candidateId: m.candidateId, listingId: m.listingId, unread: 0, messages: [] });
    });
    router.push("/nachrichten");
  };
  const schedule = (m: Match, name: string) => {
    mutate((w) => {
      w.matches.find((y) => y.id === m.id)!.status = "gespraech";
      w.appointments.push({ id: uid(), practiceId: s.practice.id, type: "gespraech", title: `Gespräch mit ${name}`, start: date, end: date, time: "nach Absprache", candidateId: m.candidateId, status: "offen" });
    });
    setOpenId(null);
    router.push("/kalender");
  };
  const startProject = (m: Match, target: string) => {
    mutate((w) => {
      if (!w.projects.some((p) => p.listingId === m.listingId && p.candidateId === m.candidateId)) w.projects.push({ id: uid(), practiceId: s.practice.id, listingId: m.listingId, candidateId: m.candidateId, targetDate: target, phases: newProjectPhases() });
    });
    router.push("/uebergabe");
  };

  const cmpRows = rows.filter((r) => cmp.includes(r.m.id));

  return (
    <>
      <PageHeader kicker="Kandidaten" title="Kandidaten und Matches" sub="Kein Punktwert aus der Blackbox: Sie sehen für jedes Kriterium, was passt, was offen ist und worüber Sie sprechen sollten." actions={cmp.length >= 2 ? <Button variant="primary" onClick={() => setComparing(true)}>{cmp.length} vergleichen</Button> : undefined} />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Segmented options={[{ value: "offen", label: "Aktuell" }, { value: "neu", label: "Neu" }, { value: "gemerkt", label: "Gemerkt" }, { value: "gespraech", label: "Im Gespräch" }, { value: "abgelehnt", label: "Abgelehnt" }]} value={filter as "offen"} onChange={(v) => setFilter(v)} />
        <select className="input !w-auto max-w-[260px]" aria-label="Inserat" value={listing} onChange={(e) => setListing(e.target.value)}>
          <option value="alle">Alle Inserate</option>
          {s.listings.map((l) => <option key={l.id} value={l.id}>{TYPE_LABEL[l.type]}: {l.title}</option>)}
        </select>
        <input className="input max-w-[200px]" placeholder="Suchen" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {rows.length === 0 ? (
        <Empty title="Keine Kandidaten in dieser Ansicht" text="Sobald ein aktives Inserat zu einem Profil passt, erscheint es hier." />
      ) : (
        <div className="border-t border-line">
          {rows.map(({ m, c, l, cs }) => (
            <div key={m.id} className={cx("row-hover grid items-center gap-x-5 gap-y-2 border-b border-line px-2 py-4 md:grid-cols-[auto_minmax(0,5fr)_minmax(0,4fr)_auto]", m.status === "abgelehnt" && "opacity-60")}>
              <input type="checkbox" aria-label={`${c.name} vergleichen`} className="h-4 w-4 accent-[var(--color-accent)]" checked={cmp.includes(m.id)} disabled={!cmp.includes(m.id) && cmp.length >= 3} onChange={(e) => setCmp(e.target.checked ? [...cmp, m.id] : cmp.filter((x) => x !== m.id))} />
              <button type="button" className="flex min-w-0 items-center gap-3 text-left" onClick={() => setOpenId(m.id)}>
                <Avatar initials={c.initials} />
                <span className="min-w-0">
                  <span className="block truncate text-[16px] font-medium">{c.name}</span>
                  <span className="block truncate text-[13px] text-ink2">{c.stage} · {c.specialty} · {c.distanceKm} km</span>
                  <span className="label block truncate">für {TYPE_LABEL[l.type]}</span>
                </span>
              </button>
              <Bar cs={cs} />
              <div className="flex items-center gap-3 md:w-44 md:justify-end">
                <Status tone={STATUS_TONE[m.status]}>{MATCH_LABEL[m.status]}</Status>
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="mt-4 text-[12.5px] text-ink3">Alle Personen sind frei erfundene Beispielprofile. Bis zu drei Kandidaten lassen sich zum Vergleich auswählen.</p>

      <Drawer open={!!open} onClose={() => setOpenId(null)} title={open?.c.name ?? ""} kicker={open ? `Kandidat für ${TYPE_LABEL[open.l.type]} · ${MATCH_LABEL[open.m.status]}` : ""}>
        {open && (
          <>
            <div className="mb-5 flex flex-wrap gap-2">
              <Button variant="primary" onClick={() => contact(open.m)}>Kontakt aufnehmen</Button>
              <Button onClick={() => setStatus(open.m, open.m.status === "gemerkt" ? "neu" : "gemerkt")}>{open.m.status === "gemerkt" ? "Nicht mehr merken" : "Merken"}</Button>
              {open.m.status === "abgelehnt" ? <Button onClick={() => setStatus(open.m, "neu")}>Ablehnung zurücknehmen</Button> : <Button variant="danger" onClick={() => { setStatus(open.m, "abgelehnt"); setOpenId(null); }}>Ablehnen</Button>}
            </div>
            <div className="mb-6 flex flex-wrap items-end gap-2 rounded-md bg-sunken/60 p-3">
              <label className="text-[13px] text-ink2">Gesprächstermin vorschlagen<input type="date" className="input mt-1" value={date} onChange={(e) => setDate(e.target.value)} /></label>
              <Button onClick={() => schedule(open.m, open.c.name)}>Gespräch vereinbaren</Button>
              {open.l.type === "nachfolge" && <Button onClick={() => startProject(open.m, String(open.l.d.handover ?? ""))}>Übergabe starten</Button>}
            </div>
            <p className="mb-5 border-l-[3px] border-accent pl-4 text-[15px]">„{open.c.statement}“</p>
            <dl className="mb-6 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]">
              {[["Fachrichtung", open.c.specialty], ["Berufserfahrung", `${open.c.experienceYears} Jahre`], ["Aktuell", open.c.stage], ["Qualifikationen", open.c.qualifications.join(", ") || "–"], ["Wunschregion", `${open.c.region} (${open.c.radiusKm} km)`], ["Verfügbar ab", fmtMonth(open.c.availableFrom)], ["Arbeitsumfang", open.c.workload], ["Nachfolgeinteresse", { ja: "Ja", perspektivisch: "Perspektivisch", nein: "Nein" }[open.c.successionInterest]], ["Ziele", open.c.goals.map((g) => TYPE_LABEL[g]).join(", ")]].map(([k, v]) => (
                <div key={k}><dt className="label">{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            <div className="mb-5"><Bar cs={open.cs} /></div>
            <Criteria cs={open.cs} />
          </>
        )}
      </Drawer>

      <Drawer wide open={comparing && cmpRows.length >= 2} onClose={() => setComparing(false)} title="Kandidaten vergleichen" kicker={`${cmpRows.length} Profile`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-line">
                <th className="label py-2 pr-4 font-normal">Kriterium</th>
                {cmpRows.map((r) => <th key={r.m.id} className="py-2 pr-4 text-[15px]">{r.c.name}<div className="text-[12.5px] font-normal text-ink2">{r.c.experienceYears} J. · {r.c.distanceKm} km · ab {fmtMonth(r.c.availableFrom)}</div></th>)}
              </tr>
            </thead>
            <tbody>
              {(cmpRows[0]?.cs ?? []).map((c) => (
                <tr key={c.label} className="border-b border-line align-top">
                  <td className="py-2 pr-4 text-ink2">{c.label}</td>
                  {cmpRows.map((r) => {
                    const x = r.cs.find((y) => y.label === c.label);
                    return <td key={r.m.id} className="py-2 pr-4">{x ? <><Status tone={KIND[x.kind].tone}>{KIND[x.kind].label}</Status><div className="text-[12.5px] text-ink3">{x.detail}</div></> : "–"}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Drawer>
    </>
  );
}
