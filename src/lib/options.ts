import type { AppointmentType, Goal, ListingStatus, ListingType, MatchStatus, Visibility } from "./types";

export const SPECIALTIES = [
  "Allgemeinmedizin", "Innere Medizin", "Kinder- und Jugendmedizin", "Gynäkologie", "Orthopädie",
  "Dermatologie", "HNO", "Augenheilkunde", "Neurologie", "Psychotherapie", "Urologie",
];
export const QUALIFICATIONS = [
  "Notfallmedizin", "Palliativmedizin", "Geriatrie", "Diabetologie", "Sportmedizin", "Akupunktur",
  "Sonografie", "Psychosomatische Grundversorgung", "Naturheilverfahren", "Reisemedizin",
];
export const EQUIPMENT = ["Sonografie", "EKG", "Langzeit-EKG", "Lungenfunktion", "Labor", "Röntgen", "Ergometrie", "Kleine Chirurgie"];
export const FOCUS = ["Hausärztliche Grundversorgung", "Chroniker-Programme (DMP)", "Hausbesuche", "Prävention", "Geriatrie", "Pflegeheim-Betreuung"];
export const ROLES = ["Praxisinhaber/in", "Mitinhaber/in", "Praxismanagement", "Sonstige"];
export const PRACTICE_FORMS = ["Einzelpraxis", "Berufsausübungsgemeinschaft (BAG)", "MVZ", "Sonstige"];
export const CARE = ["GKV und PKV", "Nur GKV", "Nur PKV"];

export const GOALS: { key: Goal; label: string; text: string; listing?: ListingType }[] = [
  { key: "vertretung", label: "Praxisvertretung finden", text: "Kurzfristig Urlaub, Krankheit oder Fortbildung überbrücken.", listing: "vertretung" },
  { key: "anstellung", label: "Angestellten Arzt finden", text: "Dauerhafte Verstärkung in Voll- oder Teilzeit.", listing: "anstellung" },
  { key: "partner", label: "Praxispartner finden", text: "Verantwortung und Anteile teilen.", listing: "partner" },
  { key: "nachfolge", label: "Praxisnachfolger finden", text: "Früh beginnen, auch Jahre vor der Abgabe.", listing: "nachfolge" },
  { key: "modernisierung", label: "Praxis modernisieren", text: "Perspektivisches Angebot. Wir fragen zunächst nur Ihr Interesse ab." },
];

export const TYPE_LABEL: Record<ListingType, string> = {
  nachfolge: "Nachfolge", vertretung: "Vertretung", anstellung: "Anstellung", partner: "Partnerschaft",
};
export const STATUS_LABEL: Record<ListingStatus, string> = {
  entwurf: "Entwurf", aktiv: "Aktiv", pausiert: "Pausiert", abgeschlossen: "Abgeschlossen",
};
export const MATCH_LABEL: Record<MatchStatus, string> = {
  neu: "Neu", gemerkt: "Gemerkt", kontakt: "Kontakt aufgenommen", gespraech: "Gespräch vereinbart", abgelehnt: "Abgelehnt",
};
export const APPT_LABEL: Record<AppointmentType, string> = {
  gespraech: "Gespräch", hospitation: "Hospitation", vertretung: "Vertretung", uebergabe: "Übergabe",
};
export const VIS_LABEL: Record<Visibility, string> = {
  oeffentlich: "Im Inserat sichtbar", kontakt: "Nach Kontaktaufnahme", freigabe: "Nur nach meiner Freigabe",
};

// ---------- Inseratsfelder (deklarativ, damit die Formulare dynamisch auf den Typ reagieren) ----------

export type FieldKind = "text" | "number" | "date" | "month" | "select" | "toggle" | "chips" | "textarea";
export interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
  options?: string[];
  required?: boolean;
  hint?: string;
  unit?: string;
  wide?: boolean;
}
export interface FieldGroup {
  key: string;
  title: string;
  note?: string;
  optional?: boolean;
  /** Schlüssel des Sichtbarkeitsblocks (nur Nachfolge). */
  vis?: string;
  fields: FieldDef[];
}

const EXPERIENCE = ["Keine Vorgabe", "Facharztanerkennung", "Mindestens 3 Jahre Praxis", "Mindestens 5 Jahre Praxis"];
const DAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa"];

export const LISTING_FIELDS: Record<ListingType, FieldGroup[]> = {
  vertretung: [
    {
      key: "kern", title: "Das Wichtigste",
      fields: [
        { key: "start", label: "Beginn", kind: "date", required: true },
        { key: "end", label: "Ende", kind: "date", required: true },
        { key: "category", label: "Anlass", kind: "select", options: ["Urlaub", "Krankheit", "Fortbildung", "Elternzeit", "Sonstiges"], required: true },
        { key: "specialty", label: "Fachrichtung", kind: "select", options: SPECIALTIES, required: true },
        { key: "days", label: "Wochentage", kind: "chips", options: DAYS, required: true },
        { key: "hours", label: "Arbeitszeiten", kind: "text", hint: "z. B. 8–13 Uhr" },
        { key: "payType", label: "Vergütung pro", kind: "select", options: ["Stunde", "Tag"] },
        { key: "pay", label: "Vergütung", kind: "number", unit: "€" },
        { key: "flexible", label: "Zeitraum ist flexibel", kind: "toggle" },
      ],
    },
    {
      key: "mehr", title: "Weitere Angaben", optional: true,
      fields: [
        { key: "quals", label: "Zusatzqualifikationen", kind: "chips", options: QUALIFICATIONS, wide: true },
        { key: "experience", label: "Benötigte Berufserfahrung", kind: "select", options: EXPERIENCE },
        { key: "tasks", label: "Aufgabenbereich", kind: "textarea", wide: true },
        { key: "onboarding", label: "Einarbeitung möglich", kind: "toggle" },
        { key: "lodging", label: "Unterkunft verfügbar", kind: "toggle" },
        { key: "recurring", label: "Wiederkehrende Einsätze gewünscht", kind: "toggle" },
        { key: "laterCollab", label: "Interesse an späterer Zusammenarbeit", kind: "toggle" },
        { key: "succession", label: "Nachfolgeperspektive denkbar", kind: "toggle" },
      ],
    },
  ],
  anstellung: [
    {
      key: "kern", title: "Stelle",
      fields: [
        { key: "startDate", label: "Gewünschter Arbeitsbeginn", kind: "month", required: true },
        { key: "workload", label: "Umfang", kind: "select", options: ["Vollzeit", "Teilzeit"], required: true },
        { key: "hours", label: "Wochenstunden", kind: "number", unit: "Std." },
        { key: "contract", label: "Vertrag", kind: "select", options: ["Unbefristet", "Befristet"] },
        { key: "salaryMin", label: "Gehalt von", kind: "number", unit: "€/Jahr" },
        { key: "salaryMax", label: "Gehalt bis", kind: "number", unit: "€/Jahr" },
      ],
    },
    {
      key: "profil", title: "Gesuchtes Profil",
      fields: [
        { key: "specialty", label: "Fachrichtung", kind: "select", options: SPECIALTIES, required: true },
        { key: "experience", label: "Gewünschte Berufserfahrung", kind: "select", options: EXPERIENCE },
        { key: "quals", label: "Erforderliche Qualifikationen", kind: "chips", options: QUALIFICATIONS, wide: true },
      ],
    },
    {
      key: "perspektive", title: "Perspektive", optional: true,
      fields: [
        { key: "trainingAuth", label: "Weiterbildungsbefugnis vorhanden", kind: "toggle" },
        { key: "equity", label: "Beteiligungsmöglichkeit", kind: "select", options: ["Ja", "Perspektivisch", "Nein"] },
        { key: "succession", label: "Perspektivische Praxisübernahme", kind: "toggle" },
        { key: "description", label: "Beschreibung der Zusammenarbeit", kind: "textarea", wide: true },
      ],
    },
  ],
  partner: [
    {
      key: "kern", title: "Einstieg",
      fields: [
        { key: "startDate", label: "Gewünschter Einstieg", kind: "month", required: true },
        { key: "equity", label: "Beteiligung", kind: "select", options: ["Sofort", "Nach Kennenlernphase", "Verhandelbar"], required: true },
        { key: "share", label: "Angestrebter Anteil", kind: "text", hint: "z. B. 50 %" },
        { key: "workload", label: "Umfang", kind: "select", options: ["Vollzeit", "Teilzeit"], required: true },
        { key: "hours", label: "Wochenstunden", kind: "number", unit: "Std." },
      ],
    },
    {
      key: "profil", title: "Gesuchtes Profil",
      fields: [
        { key: "specialty", label: "Fachrichtung", kind: "select", options: SPECIALTIES, required: true },
        { key: "experience", label: "Gewünschte Berufserfahrung", kind: "select", options: EXPERIENCE },
        { key: "quals", label: "Erforderliche Qualifikationen", kind: "chips", options: QUALIFICATIONS, wide: true },
        { key: "succession", label: "Perspektivische Praxisübernahme", kind: "toggle" },
        { key: "description", label: "Beschreibung der Zusammenarbeit", kind: "textarea", wide: true },
      ],
    },
  ],
  nachfolge: [
    {
      key: "zeit", title: "Zeitplan", note: "Sie können das Angebot schon mehrere Jahre vor der Übergabe einstellen.",
      fields: [
        { key: "handover", label: "Geplanter Übergabezeitpunkt", kind: "month", required: true },
        { key: "flexibility", label: "Flexibilität", kind: "select", options: ["Fester Termin", "Einige Monate flexibel", "Sehr flexibel"], required: true },
        { key: "earliest", label: "Frühestens", kind: "month" },
        { key: "latest", label: "Spätestens", kind: "month" },
      ],
    },
    {
      key: "modell", title: "Übergabemodell",
      fields: [
        { key: "mode", label: "Art der Übernahme", kind: "select", options: ["Vollständige Übernahme", "Anteilige Übernahme", "Schrittweise Übernahme"], required: true },
        { key: "staffTakeover", label: "Übernahme des Personals", kind: "select", options: ["Ja, vollständig", "Teilweise", "Noch offen"] },
        { key: "overlap", label: "Gemeinsame Übergangsphase möglich", kind: "toggle" },
        { key: "employmentFirst", label: "Vorherige Anstellung möglich", kind: "toggle" },
        { key: "hospitation", label: "Hospitation möglich", kind: "toggle" },
        { key: "replacementFirst", label: "Vorherige Praxisvertretung möglich", kind: "toggle" },
      ],
    },
    {
      key: "sitz", title: "Versorgungsauftrag und Preis", vis: "preis",
      fields: [
        { key: "mandate", label: "Umfang des Versorgungsauftrags", kind: "select", options: ["Voller Versorgungsauftrag", "Halber Versorgungsauftrag", "Anderer Umfang"], required: true },
        { key: "area", label: "Planungsbereich", kind: "select", options: ["Gesperrt (Nachbesetzungsverfahren)", "Offen", "Noch unklar"] },
        { key: "price", label: "Kaufpreisvorstellung", kind: "number", unit: "€" },
        { key: "negotiable", label: "Verhandlungsbereitschaft", kind: "select", options: ["Ja", "Teilweise", "Nein"] },
      ],
    },
    {
      key: "wunsch", title: "Gewünschter Nachfolger", optional: true, vis: "grund",
      fields: [
        { key: "wantedQuals", label: "Gewünschte Qualifikationen", kind: "chips", options: QUALIFICATIONS, wide: true },
        { key: "reason", label: "Grund der Praxisabgabe", kind: "textarea", wide: true, hint: "Freiwillig" },
      ],
    },
    {
      key: "wirtschaft", title: "Wirtschaftliche Angaben", optional: true, vis: "wirtschaft",
      note: "Vertraulich. Bitte im Prototyp nur fiktive Zahlen eintragen. Keine Patientendaten.",
      fields: [
        { key: "revenue1", label: "Umsatz Vorjahr", kind: "number", unit: "€" },
        { key: "revenue2", label: "Umsatz vor 2 Jahren", kind: "number", unit: "€" },
        { key: "revenue3", label: "Umsatz vor 3 Jahren", kind: "number", unit: "€" },
        { key: "profit1", label: "Überschuss Vorjahr", kind: "number", unit: "€" },
        { key: "profit2", label: "Überschuss vor 2 Jahren", kind: "number", unit: "€" },
        { key: "profit3", label: "Überschuss vor 3 Jahren", kind: "number", unit: "€" },
        { key: "staffCosts", label: "Personalkosten", kind: "number", unit: "€/Jahr" },
        { key: "rent", label: "Mietkosten", kind: "number", unit: "€/Jahr" },
        { key: "otherCosts", label: "Sonstige Betriebskosten", kind: "number", unit: "€/Jahr" },
        { key: "invest", label: "Investitionsbedarf", kind: "number", unit: "€" },
        { key: "patientMix", label: "Patientenstruktur (nur aggregiert)", kind: "text", wide: true, hint: "z. B. 62 % über 60 Jahre, 9 % privat" },
      ],
    },
  ],
};

// ---------- Kompatibilitätsprofil ----------

export interface CompatDim {
  key: string;
  topic: string;
  kind: "scale" | "choice" | "scenario";
  question: string;
  low?: string;
  high?: string;
  options?: string[];
}

export const COMPAT_DIMS: CompatDim[] = [
  { key: "continuity", topic: "Praxisphilosophie", kind: "scale", question: "Wie wichtig ist Ihnen, dass die Praxis in Ihrem Sinn weitergeführt wird?", low: "Neue Ausrichtung ist willkommen", high: "Fortführung ist mir sehr wichtig" },
  { key: "change", topic: "Strukturelle Veränderungen", kind: "scale", question: "Wie offen sind Sie für veränderte Abläufe und Strukturen?", low: "Bewährtes beibehalten", high: "Grundlegend neu denken" },
  { key: "leadership", topic: "Führungsstil", kind: "scale", question: "Wie werden Entscheidungen in Ihrer Praxis getroffen?", low: "Klare Vorgaben der Leitung", high: "Gemeinsam im Team" },
  { key: "closeness", topic: "Persönliche Zusammenarbeit", kind: "scale", question: "Wie eng möchten Sie mit Kollegen zusammenarbeiten?", low: "Jeder arbeitet eigenständig", high: "Enger täglicher Austausch" },
  { key: "digital", topic: "Digitalisierung", kind: "scale", question: "Wie stehen Sie zu digitalen Werkzeugen im Praxisalltag?", low: "Nur was nötig ist", high: "So viel wie sinnvoll möglich" },
  { key: "invest", topic: "Investitionen", kind: "scale", question: "Wie viel sollte in den nächsten Jahren investiert werden?", low: "Bestand erhalten", high: "Deutlich modernisieren" },
  { key: "medical", topic: "Medizinische Ausrichtung", kind: "choice", question: "Welche Ausrichtung soll die Praxis künftig haben?", options: ["Breite Grundversorgung", "Grundversorgung mit Schwerpunkten", "Stärker spezialisiert", "Mehr Prävention und Selbstzahlerleistungen"] },
  { key: "workmodel", topic: "Arbeitsmodell", kind: "choice", question: "Welches Arbeitsmodell passt zur Praxis?", options: ["Vollzeit", "Teilzeit", "Jobsharing", "Flexibel nach Absprache"] },
  { key: "transition", topic: "Übergangsphase", kind: "choice", question: "Wie lange möchten Sie gemeinsam arbeiten?", options: ["Kurze Übergabe (bis 3 Monate)", "6 bis 12 Monate", "1 bis 3 Jahre, schrittweise", "Offen"] },
  { key: "scStaff", topic: "Umgang mit Personal", kind: "scenario", question: "Eine langjährige Mitarbeiterin tut sich mit neuen Abläufen schwer. Was ist Ihnen wichtiger?", options: ["Zeit geben und begleiten", "Klare Erwartungen und Fristen", "Aufgaben neu verteilen"] },
  { key: "scPatients", topic: "Arbeitskultur", kind: "scenario", question: "Das Wartezimmer ist voll, ein Patient braucht deutlich länger. Wie handeln Sie?", options: ["Zeit nehmen, Verspätung in Kauf nehmen", "Folgetermin anbieten, Takt halten", "Das Team entscheidet je nach Lage mit"] },
  { key: "scDecision", topic: "Entscheidungen im Übergang", kind: "scenario", question: "In der Übergangsphase sind Sie sich über eine größere Anschaffung uneinig. Wer entscheidet?", options: ["Der Abgeber, bis zum Stichtag", "Der Nachfolger, er lebt damit", "Nur beide gemeinsam"] },
];

export const DIGITAL_FIELDS: FieldDef[] = [
  { key: "pvs", label: "Praxisverwaltungssystem", kind: "text", hint: "Name des Systems" },
  { key: "records", label: "Patientenakten", kind: "select", options: ["Papier", "Hybrid", "Digital"] },
  { key: "onlineBooking", label: "Online-Terminbuchung", kind: "select", options: ["Ja", "Geplant", "Nein"] },
  { key: "phone", label: "Telefonorganisation", kind: "select", options: ["Empfang nimmt alles an", "Anrufbeantworter zu Stoßzeiten", "Telefonassistenz", "Externer Dienst"] },
  { key: "billing", label: "Abrechnung", kind: "select", options: ["Intern", "Extern", "Gemischt"] },
  { key: "docs", label: "Digitale Dokumentenverwaltung", kind: "select", options: ["Ja", "Teilweise", "Nein"] },
  { key: "ai", label: "Einsatz von KI-Anwendungen", kind: "select", options: ["Ja", "Testweise", "Nein"] },
  { key: "challenges", label: "Größte administrative Herausforderungen", kind: "chips", wide: true, options: ["Anfragen von Kassen und Ämtern", "Telefon und Terminvergabe", "Abrechnung", "Dokumentation", "Personalplanung", "IT-Ausfälle", "Formulare und Atteste"] },
  { key: "interest", label: "Interesse an Modernisierung", kind: "select", options: ["Ja", "Vielleicht", "Nein"] },
];

export const PHASES: { key: string; title: string; text: string }[] = [
  { key: "kontakt", title: "Erstkontakt", text: "Interesse beidseitig bestätigt." },
  { key: "kennenlernen", title: "Persönliches Kennenlernen", text: "Gespräch, Hospitation oder Vertretung." },
  { key: "praxis", title: "Prüfung der Praxisinformationen", text: "Struktur, Team, Räume, Verträge." },
  { key: "wirtschaft", title: "Wirtschaftliche Prüfung", text: "Freigegebene Zahlen und Unterlagen." },
  { key: "finanzierung", title: "Finanzierung", text: "Bankgespräche und Fördermittel." },
  { key: "vorbereitung", title: "Organisatorische und rechtliche Vorbereitung", text: "Mit Fachanwalt, Steuerberatung und KV. Wir koordinieren, beraten aber nicht rechtlich." },
  { key: "uebergang", title: "Gemeinsame Übergangsphase", text: "Schrittweise Übergabe von Patienten und Aufgaben." },
  { key: "uebergabe", title: "Praxisübergabe", text: "Stichtag und Abschluss." },
];

export const OWNER_LABEL = { inhaber: "Sie", nachfolger: "Nachfolger", beide: "Beide", extern: "Extern" } as const;
