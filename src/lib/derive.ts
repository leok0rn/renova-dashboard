// Abgeleitete Sichten auf den Arbeitsbereich, jeweils für die aktive Praxis.
import { fmtDay, iso } from "./format";
import { GOALS, PHASES } from "./options";
import { activePractice, completeness } from "./store";
import type { Workspace } from "./types";

export function scope(ws: Workspace) {
  const practice = activePractice(ws);
  const listings = ws.listings.filter((l) => l.practiceId === practice.id);
  const ids = new Set(listings.map((l) => l.id));
  return {
    practice,
    listings,
    matches: ws.matches.filter((m) => ids.has(m.listingId)),
    conversations: ws.conversations.filter((c) => ids.has(c.listingId)),
    appointments: ws.appointments.filter((a) => a.practiceId === practice.id),
    documents: ws.documents.filter((d) => d.practiceId === practice.id),
    projects: ws.projects.filter((p) => p.practiceId === practice.id),
    candidate: (id?: string) => ws.candidates.find((c) => c.id === id),
  };
}

export interface OpenTask { title: string; href: string; area: string }

export function openTasks(ws: Workspace): OpenTask[] {
  const s = scope(ws);
  const out: OpenTask[] = [];
  const today = iso(new Date());
  const neu = s.matches.filter((m) => m.status === "neu").length;
  const unread = s.conversations.reduce((n, c) => n + c.unread, 0);
  if (unread) out.push({ title: `${unread} ungelesene ${unread === 1 ? "Nachricht" : "Nachrichten"} beantworten`, href: "/nachrichten", area: "Nachrichten" });
  if (neu) out.push({ title: `${neu} neue ${neu === 1 ? "Kandidatin oder Kandidaten" : "Kandidaten"} ansehen`, href: "/kandidaten", area: "Kandidaten" });
  for (const a of s.appointments) if (a.status === "offen" && a.end >= today) out.push({ title: `${a.title} am ${fmtDay(a.start)} bestätigen`, href: "/kalender", area: "Kalender" });
  for (const l of s.listings) {
    if (l.status === "entwurf") out.push({ title: `Entwurf „${l.title}“ fertigstellen`, href: "/inserate", area: "Inserate" });
    if (l.type === "vertretung" && l.status === "aktiv" && String(l.d.end ?? "") >= today)
      out.push({ title: `Vertretung ab ${fmtDay(String(l.d.start))} ist noch nicht besetzt`, href: "/kandidaten", area: "Vertretung" });
  }
  for (const p of s.projects) {
    const ph = p.phases.find((x) => x.tasks.some((t) => !t.done));
    const t = ph?.tasks.find((x) => !x.done && x.owner !== "nachfolger" && x.owner !== "extern");
    if (ph && t) out.push({ title: t.title, href: "/uebergabe", area: `Übergabe · ${PHASES.find((x) => x.key === ph.key)?.title}` });
  }
  for (const g of GOALS) if (g.listing && s.practice.goals.includes(g.key) && !s.listings.some((l) => l.type === g.listing)) out.push({ title: `Inserat anlegen: ${g.label}`, href: "/inserate", area: "Inserate" });
  const c = completeness(s.practice);
  if (c.missing.length) out.push({ title: `Praxisprofil ergänzen: ${c.missing[0]}`, href: "/praxis", area: "Meine Praxis" });
  return out;
}

export function projectProgress(p: Workspace["projects"][number]) {
  const all = p.phases.flatMap((x) => x.tasks);
  const current = p.phases.findIndex((x) => x.tasks.some((t) => !t.done));
  return { done: all.filter((t) => t.done).length, total: all.length, current: current === -1 ? p.phases.length : current };
}
