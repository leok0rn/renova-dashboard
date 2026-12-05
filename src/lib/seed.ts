// Fiktive Beispieldaten. Keine realen Personen, Praxen oder Zahlen.
import { addDays, addMonths, iso, monthIso } from "./format";
import { PHASES } from "./options";
import type { CompatValues, Practice, Task, Workspace } from "./types";

export const VERSION = 3;

const emptyDigital = () => ({ pvs: "", records: "", onlineBooking: "", phone: "", billing: "", itState: 0, docs: "", ai: "", challenges: [], interest: "" });

export function emptyPractice(id: string): Practice {
  return {
    id, name: "", street: "", zip: "", city: "", specialties: [], qualifications: [], form: "", care: "", founded: "", website: "",
    description: "", doctors: "", staff: "", area: "", rooms: "", patients: "", hours: "", focus: [], equipment: [], premises: "",
    transit: "", parking: "", accessible: "", goals: [], compat: {}, digital: emptyDigital(),
  };
}

const compat = (v: [number, number, number, number, number, number], medical: string, workmodel: string, transition: string, s: [string, string, string]): CompatValues => ({
  continuity: v[0], change: v[1], leadership: v[2], closeness: v[3], digital: v[4], invest: v[5],
  medical, workmodel, transition, scStaff: s[0], scPatients: s[1], scDecision: s[2],
});

const STAFF = ["Zeit geben und begleiten", "Klare Erwartungen und Fristen", "Aufgaben neu verteilen"];
const PAT = ["Zeit nehmen, Verspätung in Kauf nehmen", "Folgetermin anbieten, Takt halten", "Das Team entscheidet je nach Lage mit"];
const DEC = ["Der Abgeber, bis zum Stichtag", "Der Nachfolger, er lebt damit", "Nur beide gemeinsam"];

const TASKS: Record<string, [string, Task["owner"]][]> = {
  kontakt: [["Interesse gegenseitig bestätigen", "beide"], ["Vertraulichkeit vereinbaren", "beide"]],
  kennenlernen: [["Erstgespräch führen", "beide"], ["Hospitationstage festlegen", "inhaber"]],
  praxis: [["Praxisprofil vollständig freigeben", "inhaber"], ["Team und Räume vorstellen", "inhaber"], ["Offene Fragen sammeln", "nachfolger"]],
  wirtschaft: [["BWA und Jahresabschlüsse freigeben", "inhaber"], ["Praxisbewertung beauftragen", "extern"], ["Zahlen gemeinsam durchgehen", "beide"]],
  finanzierung: [["Bankgespräch führen", "nachfolger"], ["Fördermittel vor Vertragsschluss beantragen", "nachfolger"]],
  vorbereitung: [["Fachanwalt für Medizinrecht einbinden", "extern"], ["Antrag beim Zulassungsausschuss vorbereiten", "beide"], ["Personal informieren", "inhaber"], ["Mietvertrag klären", "beide"]],
  uebergang: [["Stundenplan der Übergangsphase festlegen", "beide"], ["Patienten informieren", "inhaber"]],
  uebergabe: [["Übergabestichtag bestätigen", "beide"], ["Abrechnungsgenehmigungen neu beantragen", "nachfolger"]],
};

export function createSeed(): Workspace {
  const now = new Date();
  const d = (n: number) => iso(addDays(now, n));
  const m = (n: number) => monthIso(addMonths(now, n));
  const at = (days: number, h: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + days, h, 12).toISOString();
  const y = now.getFullYear();

  const pr1: Practice = {
    ...emptyPractice("pr1"),
    name: "Hausarztpraxis am Lindenplatz", street: "Lindenplatz 4", zip: "83512", city: "Wasserburg am Inn",
    specialties: ["Allgemeinmedizin"], qualifications: ["Sonografie", "Geriatrie"], form: "Einzelpraxis", care: "GKV und PKV",
    founded: "1998", website: "", description: "Hausärztliche Praxis mit festem Patientenstamm und eingespieltem Team von fünf Mitarbeiterinnen.",
    doctors: "1", staff: "5", area: "165", rooms: "4", patients: "1.300–1.500 Fälle pro Quartal", hours: "Mo–Fr 8–12 Uhr, Mo/Di/Do 15–18 Uhr",
    focus: ["Hausärztliche Grundversorgung", "Hausbesuche", "Chroniker-Programme (DMP)"], equipment: ["Sonografie", "EKG", "Labor"],
    premises: "Miete", transit: "", parking: "", accessible: "",
    goals: ["nachfolge", "vertretung", "anstellung"],
    compat: compat([4, 2, 3, 4, 2, 2], "Breite Grundversorgung", "Flexibel nach Absprache", "1 bis 3 Jahre, schrittweise", [STAFF[0], PAT[0], DEC[2]]),
    digital: { ...emptyDigital(), pvs: "Beispiel-PVS", records: "Hybrid", onlineBooking: "Nein", billing: "Intern" },
  };
  const pr2: Practice = {
    ...emptyPractice("pr2"), name: "Zweigpraxis Edling", street: "Bahnhofstraße 11", zip: "83533", city: "Edling",
    specialties: ["Allgemeinmedizin"], form: "Einzelpraxis", care: "GKV und PKV", goals: ["vertretung"],
  };

  return {
    version: VERSION,
    onboarded: false,
    user: { id: "u1", title: "Dr. med.", firstName: "Martin", lastName: "Beispiel", email: "praxis@beispiel.example", phone: "", role: "Praxisinhaber/in" },
    activePracticeId: "pr1",
    practices: [pr1, pr2],
    listings: [
      {
        id: "l1", practiceId: "pr1", type: "nachfolge", title: "Nachfolge Hausarztpraxis, schrittweise Übergabe", status: "aktiv", anonymous: true,
        createdAt: d(-64), updatedAt: d(-5),
        d: {
          handover: m(30), flexibility: "Einige Monate flexibel", earliest: m(24), latest: m(42), mode: "Schrittweise Übernahme",
          staffTakeover: "Ja, vollständig", overlap: true, employmentFirst: true, hospitation: true, replacementFirst: true,
          mandate: "Voller Versorgungsauftrag", area: "Gesperrt (Nachbesetzungsverfahren)", price: 120000, negotiable: "Teilweise",
          wantedQuals: ["Sonografie"], reason: "", revenue1: 412000, revenue2: 398000, revenue3: 385000, profit1: 171000, profit2: 164000, profit3: 158000,
          staffCosts: 118000, rent: 26400, patientMix: "58 % über 60 Jahre, 8 % privat versichert",
        },
        visibility: { preis: "kontakt", wirtschaft: "freigabe", grund: "freigabe" },
      },
      {
        id: "l2", practiceId: "pr1", type: "vertretung", title: "Urlaubsvertretung, zwei Wochen", status: "aktiv", anonymous: false,
        createdAt: d(-9), updatedAt: d(-9),
        d: { start: d(24), end: d(35), category: "Urlaub", specialty: "Allgemeinmedizin", days: ["Mo", "Di", "Mi", "Do", "Fr"], hours: "8–13 Uhr", payType: "Stunde", pay: 95, flexible: false, onboarding: true, laterCollab: true, succession: true },
        visibility: {},
      },
      {
        id: "l3", practiceId: "pr1", type: "anstellung", title: "Fachärztin/Facharzt in Teilzeit", status: "entwurf", anonymous: false,
        createdAt: d(-3), updatedAt: d(-3),
        d: { workload: "Teilzeit", hours: 20, specialty: "Allgemeinmedizin", contract: "Unbefristet", succession: true },
        visibility: {},
      },
      {
        id: "l4", practiceId: "pr1", type: "partner", title: "Praxispartner/in für gemeinsame Weiterführung", status: "pausiert", anonymous: true,
        createdAt: d(-120), updatedAt: d(-40),
        d: { startDate: m(12), equity: "Nach Kennenlernphase", share: "50 %", workload: "Vollzeit", specialty: "Allgemeinmedizin", succession: true },
        visibility: {},
      },
    ],
    candidates: [
      { id: "c1", name: "Dr. Hannah Brenner", initials: "HB", specialty: "Allgemeinmedizin", qualifications: ["Sonografie", "Palliativmedizin"], stage: "Fachärztin, angestellt in einer Praxis", experienceYears: 6, region: "Raum Rosenheim", radiusKm: 40, distanceKm: 22, goals: ["nachfolge", "anstellung"], availableFrom: m(8), workload: "Teilzeit, später Vollzeit", statement: "Ich möchte eine Praxis erst kennenlernen und dann Schritt für Schritt übernehmen. Wichtig sind mir ein gutes Team und Zeit für Patienten.", successionInterest: "ja", wantsEmploymentFirst: true, compat: compat([4, 3, 4, 4, 3, 3], "Breite Grundversorgung", "Flexibel nach Absprache", "1 bis 3 Jahre, schrittweise", [STAFF[0], PAT[0], DEC[2]]) },
      { id: "c2", name: "Jonas Weidlich", initials: "JW", specialty: "Allgemeinmedizin", qualifications: ["Notfallmedizin"], stage: "Arzt in Weiterbildung, 5. Jahr", experienceYears: 4, region: "München und Umland", radiusKm: 60, distanceKm: 55, goals: ["anstellung", "nachfolge"], availableFrom: m(14), workload: "Vollzeit", statement: "Nach dem Facharzt möchte ich aufs Land, aber nicht sofort mit einem Kredit starten.", successionInterest: "perspektivisch", wantsEmploymentFirst: true, compat: compat([3, 4, 5, 3, 5, 4], "Grundversorgung mit Schwerpunkten", "Vollzeit", "1 bis 3 Jahre, schrittweise", [STAFF[0], PAT[2], DEC[2]]) },
      { id: "c3", name: "Dr. Miriam Okafor", initials: "MO", specialty: "Innere Medizin", qualifications: ["Diabetologie", "Sonografie"], stage: "Fachärztin, angestellt in einer Klinik", experienceYears: 9, region: "Oberbayern", radiusKm: 50, distanceKm: 35, goals: ["partner", "nachfolge"], availableFrom: m(10), workload: "Vollzeit", statement: "Ich suche den Einstieg als Partnerin mit der Option, später ganz zu übernehmen.", successionInterest: "ja", wantsEmploymentFirst: false, compat: compat([3, 3, 4, 5, 4, 3], "Grundversorgung mit Schwerpunkten", "Vollzeit", "6 bis 12 Monate", [STAFF[1], PAT[1], DEC[2]]) },
      { id: "c4", name: "Dr. Stefan Reuter", initials: "SR", specialty: "Allgemeinmedizin", qualifications: ["Notfallmedizin", "Geriatrie"], stage: "Facharzt, freiberuflich in Vertretungen", experienceYears: 14, region: "Südostbayern", radiusKm: 80, distanceKm: 41, goals: ["vertretung"], availableFrom: m(0), workload: "Tage- und wochenweise", statement: "Ich vertrete seit Jahren in Hausarztpraxen und komme gern regelmäßig in dieselben Praxen.", successionInterest: "nein", wantsEmploymentFirst: false, compat: compat([4, 2, 2, 2, 2, 2], "Breite Grundversorgung", "Flexibel nach Absprache", "Offen", [STAFF[1], PAT[0], DEC[0]]) },
      { id: "c5", name: "Lea Thalhammer", initials: "LT", specialty: "Allgemeinmedizin", qualifications: [], stage: "Fachärztin seit einem Jahr", experienceYears: 6, region: "Wasserburg und Umgebung", radiusKm: 25, distanceKm: 12, goals: ["vertretung", "anstellung"], availableFrom: m(1), workload: "Teilzeit", statement: "Ich möchte verschiedene Praxen kennenlernen, bevor ich mich festlege.", successionInterest: "perspektivisch", wantsEmploymentFirst: true, compat: { continuity: 3, closeness: 4, digital: 4, workmodel: "Teilzeit" } },
      { id: "c6", name: "Dr. Paul Engel", initials: "PE", specialty: "Allgemeinmedizin", qualifications: ["Sportmedizin"], stage: "Facharzt, angestellt in einem MVZ", experienceYears: 11, region: "München", radiusKm: 50, distanceKm: 68, goals: ["nachfolge"], availableFrom: m(4), workload: "Vollzeit", statement: "Ich möchte zügig übernehmen und die Praxis digital und mit neuen Schwerpunkten aufstellen.", successionInterest: "ja", wantsEmploymentFirst: false, compat: compat([1, 5, 3, 2, 5, 5], "Mehr Prävention und Selbstzahlerleistungen", "Vollzeit", "Kurze Übergabe (bis 3 Monate)", [STAFF[2], PAT[1], DEC[1]]) },
    ],
    matches: [
      { id: "m1", candidateId: "c1", listingId: "l1", status: "gespraech", createdAt: d(-30) },
      { id: "m2", candidateId: "c3", listingId: "l1", status: "neu", createdAt: d(-2) },
      { id: "m3", candidateId: "c6", listingId: "l1", status: "neu", createdAt: d(-1) },
      { id: "m4", candidateId: "c2", listingId: "l1", status: "gemerkt", createdAt: d(-12) },
      { id: "m5", candidateId: "c4", listingId: "l2", status: "kontakt", createdAt: d(-7) },
      { id: "m6", candidateId: "c5", listingId: "l2", status: "neu", createdAt: d(-1) },
    ],
    conversations: [
      { id: "k1", candidateId: "c1", listingId: "l1", unread: 1, messages: [
        { id: "n1", from: "them", text: "Guten Tag, Ihr Angebot passt gut zu dem, was ich suche. Besonders die Möglichkeit, zunächst angestellt zu arbeiten.", at: at(-9, 19) },
        { id: "n2", from: "me", text: "Das freut mich. Kommen Sie gern für ein erstes Gespräch vorbei, danach können wir Hospitationstage vereinbaren.", at: at(-8, 13) },
        { id: "n3", from: "them", text: "Sehr gern. Der vorgeschlagene Termin passt. Könnte ich vorab die Sprechzeiten und die Teamgröße erfahren?", at: at(-1, 20) },
      ] },
      { id: "k2", candidateId: "c4", listingId: "l2", unread: 0, messages: [
        { id: "n4", from: "me", text: "Hätten Sie in den zwei Wochen Zeit für die Urlaubsvertretung?", at: at(-6, 12) },
        { id: "n5", from: "them", text: "Die erste Woche sicher, die zweite kläre ich bis Freitag.", at: at(-5, 9) },
      ] },
    ],
    appointments: [
      { id: "a1", practiceId: "pr1", type: "gespraech", title: "Erstgespräch in der Praxis", start: d(3), end: d(3), time: "18:00", candidateId: "c1", status: "bestaetigt" },
      { id: "a2", practiceId: "pr1", type: "vertretung", title: "Fortbildungsvertretung", start: d(8), end: d(9), time: "8:00–13:00", candidateId: "c4", status: "bestaetigt" },
      { id: "a3", practiceId: "pr1", type: "hospitation", title: "Hospitation, zwei Tage", start: d(13), end: d(14), time: "ganztägig", candidateId: "c1", status: "offen" },
      { id: "a4", practiceId: "pr1", type: "vertretung", title: "Krankheitsvertretung", start: d(-20), end: d(-16), time: "8:00–13:00", candidateId: "c4", status: "abgeschlossen" },
    ],
    documents: [
      { id: "d1", practiceId: "pr1", name: `BWA ${y - 1} (Beispiel)`, category: "wirtschaft", addedAt: d(-50), sharedWith: [] },
      { id: "d2", practiceId: "pr1", name: `Jahresabschluss ${y - 2} (Beispiel)`, category: "wirtschaft", addedAt: d(-50), sharedWith: [] },
      { id: "d3", practiceId: "pr1", name: "Mietvertrag Praxisräume (Beispiel)", category: "vertrag", addedAt: d(-41), sharedWith: [] },
      { id: "d4", practiceId: "pr1", name: "Geräte- und Inventarliste (Beispiel)", category: "organisation", addedAt: d(-20), sharedWith: ["c1"] },
    ],
    projects: [
      {
        id: "p1", practiceId: "pr1", listingId: "l1", candidateId: "c1", targetDate: m(30),
        phases: PHASES.map((ph, i) => ({
          key: ph.key,
          tasks: TASKS[ph.key].map(([title, owner], j) => ({ id: `${ph.key}${j}`, title, owner, done: i < 1 || (i === 1 && j === 0) })),
        })),
      },
    ],
    settings: {
      notifyMatches: true, notifyMessages: true, notifyAppointments: true, digest: "Täglich", anonymousDefault: true, showCity: true,
      team: [
        { name: "Sie", role: "Inhaber", access: "Alles" },
        { name: "Praxismanagement (Beispiel)", role: "Mitarbeit", access: "Inserate, Kalender, Nachrichten" },
        { name: "Steuerberatung (Beispiel)", role: "Extern", access: "Nur freigegebene Dokumente" },
      ],
    },
  };
}

export function newProjectPhases() {
  return PHASES.map((ph) => ({ key: ph.key, tasks: TASKS[ph.key].map(([title, owner], j) => ({ id: `${ph.key}${j}`, title, owner, done: false })) }));
}
