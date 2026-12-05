// Nachvollziehbares Matching: keine Blackbox, kein Persönlichkeits-Score.
// Jedes Kriterium vergleicht eine konkrete Angabe der Praxis mit einer Angabe des Kandidaten.
import { COMPAT_DIMS } from "./options";
import type { Candidate, Listing, Practice } from "./types";

export type CriterionKind = "match" | "talk" | "differ" | "open";
export interface Criterion {
  group: "Rahmen" | "Zusammenarbeit";
  label: string;
  kind: CriterionKind;
  detail: string;
}

const listingMonth = (l: Listing) => String(l.d.handover ?? l.d.startDate ?? l.d.start ?? "").slice(0, 7);

export function explainMatch(p: Practice, l: Listing, c: Candidate): Criterion[] {
  const out: Criterion[] = [];
  const spec = (l.d.specialty as string) || p.specialties[0] || "";
  out.push({
    group: "Rahmen", label: "Fachrichtung", kind: !spec ? "open" : spec === c.specialty ? "match" : "differ",
    detail: spec === c.specialty ? `${c.specialty} wie gesucht` : `Gesucht: ${spec || "offen"}, Kandidat: ${c.specialty}`,
  });
  out.push({
    group: "Rahmen", label: "Berufliches Ziel", kind: c.goals.includes(l.type) ? "match" : "talk",
    detail: c.goals.includes(l.type) ? "Sucht ausdrücklich diese Art der Zusammenarbeit" : "Hat dieses Ziel nicht als Priorität angegeben",
  });
  out.push({
    group: "Rahmen", label: "Entfernung", kind: c.distanceKm <= c.radiusKm ? "match" : "talk",
    detail: `${c.distanceKm} km entfernt, Suchradius ${c.radiusKm} km`,
  });
  const lm = listingMonth(l);
  if (lm) {
    const ok = c.availableFrom <= lm;
    out.push({ group: "Rahmen", label: "Zeitlicher Rahmen", kind: ok ? "match" : "talk", detail: ok ? "Rechtzeitig verfügbar" : "Erst nach Ihrem Wunschtermin verfügbar" });
  }
  const wanted = ((l.d.wantedQuals ?? l.d.quals) as string[] | undefined) ?? [];
  if (wanted.length) {
    const hit = wanted.filter((q) => c.qualifications.includes(q));
    out.push({
      group: "Rahmen", label: "Qualifikationen", kind: hit.length === wanted.length ? "match" : hit.length ? "talk" : "differ",
      detail: hit.length === wanted.length ? `Vorhanden: ${hit.join(", ")}` : `Fehlt: ${wanted.filter((q) => !hit.includes(q)).join(", ")}`,
    });
  }
  if (l.type === "nachfolge") {
    if (c.wantsEmploymentFirst) {
      out.push({
        group: "Rahmen", label: "Erst anstellen, dann übernehmen", kind: l.d.employmentFirst ? "match" : "differ",
        detail: l.d.employmentFirst ? "Beide Seiten sind dafür offen" : "Kandidat wünscht eine Anstellung vorab, Ihr Angebot sieht sie nicht vor",
      });
    }
  } else if (l.d.succession) {
    out.push({
      group: "Rahmen", label: "Nachfolgeperspektive", kind: c.successionInterest === "nein" ? "talk" : "match",
      detail: c.successionInterest === "ja" ? "Hat Interesse an einer späteren Übernahme" : c.successionInterest === "perspektivisch" ? "Kann sich eine Übernahme später vorstellen" : "Derzeit kein Interesse an einer Übernahme",
    });
  }

  for (const dim of COMPAT_DIMS) {
    const a = p.compat[dim.key];
    const b = c.compat[dim.key];
    if (a === undefined || b === undefined) {
      out.push({ group: "Zusammenarbeit", label: dim.topic, kind: "open", detail: a === undefined ? "Von Ihnen noch nicht beantwortet" : "Vom Kandidaten noch nicht beantwortet" });
    } else if (dim.kind === "scale") {
      const diff = Math.abs(Number(a) - Number(b));
      out.push({
        group: "Zusammenarbeit", label: dim.topic, kind: diff <= 1 ? "match" : diff === 2 ? "talk" : "differ",
        detail: diff <= 1 ? "Ähnliche Vorstellung" : `Sie: eher „${Number(a) >= 3 ? dim.high : dim.low}“, Kandidat: eher „${Number(b) >= 3 ? dim.high : dim.low}“`,
      });
    } else {
      out.push({ group: "Zusammenarbeit", label: dim.topic, kind: a === b ? "match" : "talk", detail: a === b ? `Beide: ${a}` : `Sie: ${a} · Kandidat: ${b}` });
    }
  }
  return out;
}

export function summarize(cs: Criterion[]) {
  const n = (k: CriterionKind) => cs.filter((c) => c.kind === k).length;
  const answered = cs.length - n("open");
  return { match: n("match"), talk: n("talk"), differ: n("differ"), open: n("open"), answered, total: cs.length };
}
