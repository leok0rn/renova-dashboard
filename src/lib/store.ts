"use client";
import { create } from "zustand";
import { createSeed, VERSION } from "./seed";
import type { Practice, Workspace } from "./types";

/**
 * Datenzugriffsschicht. Das Frontend spricht nur mit diesem Interface.
 * Für ein echtes Backend wird `localRepository` durch eine API-Implementierung ersetzt.
 * Der Prototyp speichert ausschließlich fiktive Daten im localStorage dieses Browsers.
 */
export interface Repository {
  load(): Promise<Workspace | null>;
  save(ws: Workspace): Promise<void>;
  clear(): Promise<void>;
}

const KEY = "staffel.prototyp";

export const localRepository: Repository = {
  async load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as Workspace) : null;
    } catch {
      return null;
    }
  },
  async save(ws) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(ws));
    } catch {
      /* Speicher voll oder gesperrt: Prototyp läuft ohne Speicherung weiter */
    }
  },
  async clear() {
    window.localStorage.removeItem(KEY);
  },
};

const repo: Repository = localRepository;

interface State {
  ws: Workspace | null;
  init(): Promise<void>;
  mutate(fn: (ws: Workspace) => void): void;
  reset(): Promise<void>;
}

export const useStore = create<State>((set, get) => ({
  ws: null,
  async init() {
    if (get().ws) return;
    const saved = await repo.load();
    set({ ws: saved && saved.version === VERSION ? saved : createSeed() });
  },
  mutate(fn) {
    const cur = get().ws;
    if (!cur) return;
    const next = structuredClone(cur);
    fn(next);
    set({ ws: next });
    void repo.save(next);
  },
  async reset() {
    await repo.clear();
    set({ ws: createSeed() });
  },
}));

/** Nur innerhalb der Shell verwenden; dort ist der Arbeitsbereich garantiert geladen. */
export const useWs = () => useStore((s) => s.ws) as Workspace;
export const useMutate = () => useStore((s) => s.mutate);
export const activePractice = (ws: Workspace): Practice => ws.practices.find((p) => p.id === ws.activePracticeId) ?? ws.practices[0];
export const uid = () => Math.random().toString(36).slice(2, 10);

export interface Completeness { done: number; total: number; percent: number; missing: string[] }

export function completeness(p: Practice): Completeness {
  const checks: [string, boolean][] = [
    ["Praxisname und Adresse", !!(p.name && p.street && p.zip && p.city)],
    ["Fachrichtung", p.specialties.length > 0],
    ["Praxisform und Versorgung", !!(p.form && p.care)],
    ["Praxisbeschreibung", p.description.length > 20],
    ["Team und Räume", !!(p.doctors && p.staff && p.rooms)],
    ["Sprechzeiten", !!p.hours],
    ["Schwerpunkte und Ausstattung", p.focus.length > 0 && p.equipment.length > 0],
    ["Lage und Erreichbarkeit", !!(p.premises && p.parking && p.accessible)],
    ["Zusammenarbeit (Kompatibilität)", Object.keys(p.compat).length >= 8],
    ["Digitalstand", !!(p.digital.records && p.digital.interest)],
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([l]) => l);
  const done = checks.length - missing.length;
  return { done, total: checks.length, percent: Math.round((done / checks.length) * 100), missing };
}
