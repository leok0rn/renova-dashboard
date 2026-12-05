// Domänenmodell. Jede Entität ist getrennt, damit später eine echte Datenbank
// (eine Tabelle pro Entität) ohne Umbau des Frontends angebunden werden kann.

export type ID = string;

export type Goal = "vertretung" | "anstellung" | "partner" | "nachfolge" | "modernisierung";
export type ListingType = "nachfolge" | "vertretung" | "anstellung" | "partner";
export type ListingStatus = "entwurf" | "aktiv" | "pausiert" | "abgeschlossen";
/** Sichtbarkeitsstufe eines Informationsblocks im Inserat. */
export type Visibility = "oeffentlich" | "kontakt" | "freigabe";

export interface User {
  id: ID;
  title: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
}

/** Skalenwerte 1–5 und Auswahlantworten; Praxis und Kandidaten nutzen dieselben Schlüssel. */
export type CompatValues = Record<string, number | string>;

export interface DigitalProfile {
  pvs: string;
  records: string;
  onlineBooking: string;
  phone: string;
  billing: string;
  itState: number;
  docs: string;
  ai: string;
  challenges: string[];
  interest: string;
}

export interface Practice {
  id: ID;
  name: string;
  street: string;
  zip: string;
  city: string;
  specialties: string[];
  qualifications: string[];
  form: string;
  care: string;
  founded: string;
  website: string;
  description: string;
  doctors: string;
  staff: string;
  area: string;
  rooms: string;
  patients: string;
  hours: string;
  focus: string[];
  equipment: string[];
  premises: string;
  transit: string;
  parking: string;
  accessible: string;
  goals: Goal[];
  compat: CompatValues;
  digital: DigitalProfile;
}

export interface Listing {
  id: ID;
  practiceId: ID;
  type: ListingType;
  title: string;
  status: ListingStatus;
  anonymous: boolean;
  createdAt: string;
  updatedAt: string;
  /** Typabhängige Angaben; Feldschlüssel siehe lib/listingFields.ts */
  d: Record<string, string | number | boolean | string[]>;
  /** Nur Nachfolge: Sichtbarkeit je Informationsblock. */
  visibility: Record<string, Visibility>;
}

export interface Candidate {
  id: ID;
  name: string;
  initials: string;
  specialty: string;
  qualifications: string[];
  stage: string;
  experienceYears: number;
  region: string;
  radiusKm: number;
  distanceKm: number;
  goals: ListingType[];
  availableFrom: string;
  workload: string;
  statement: string;
  successionInterest: "ja" | "perspektivisch" | "nein";
  wantsEmploymentFirst: boolean;
  compat: CompatValues;
}

export type MatchStatus = "neu" | "gemerkt" | "kontakt" | "gespraech" | "abgelehnt";

export interface Match {
  id: ID;
  candidateId: ID;
  listingId: ID;
  status: MatchStatus;
  createdAt: string;
}

export interface Message {
  id: ID;
  from: "me" | "them";
  text: string;
  at: string;
}

export interface Conversation {
  id: ID;
  candidateId: ID;
  listingId: ID;
  unread: number;
  messages: Message[];
}

export type AppointmentType = "gespraech" | "hospitation" | "vertretung" | "uebergabe";

export interface Appointment {
  id: ID;
  practiceId: ID;
  type: AppointmentType;
  title: string;
  start: string; // ISO-Datum
  end: string; // ISO-Datum (inklusive)
  time: string;
  candidateId?: ID;
  status: "offen" | "bestaetigt" | "abgeschlossen";
}

export interface Doc {
  id: ID;
  practiceId: ID;
  name: string;
  category: "wirtschaft" | "vertrag" | "organisation";
  addedAt: string;
  sharedWith: ID[]; // Kandidaten mit individueller Freigabe
}

export interface Task {
  id: ID;
  title: string;
  owner: "inhaber" | "nachfolger" | "beide" | "extern";
  done: boolean;
}

export interface Phase {
  key: string;
  tasks: Task[];
}

export interface TransitionProject {
  id: ID;
  practiceId: ID;
  listingId: ID;
  candidateId: ID;
  targetDate: string;
  phases: Phase[];
}

export interface Settings {
  notifyMatches: boolean;
  notifyMessages: boolean;
  notifyAppointments: boolean;
  digest: string;
  anonymousDefault: boolean;
  showCity: boolean;
  team: { name: string; role: string; access: string }[];
}

export interface Workspace {
  version: number;
  onboarded: boolean;
  user: User;
  activePracticeId: ID;
  practices: Practice[];
  listings: Listing[];
  candidates: Candidate[];
  matches: Match[];
  conversations: Conversation[];
  appointments: Appointment[];
  documents: Doc[];
  projects: TransitionProject[];
  settings: Settings;
}
