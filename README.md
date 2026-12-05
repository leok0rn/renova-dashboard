# Staffel (Arbeitstitel) – Dashboard für Praxisinhaber

Interaktiver Prototyp mit fiktiven Beispieldaten. Kein Backend, keine Anmeldung, keine echten Daten.

## Starten

```bash
npm install
npm run dev
```

Dann http://localhost:3000 öffnen. Zurücksetzen: Einstellungen → „Prototyp zurücksetzen“.

## Aufbau

- `src/lib/types.ts` – Entitäten (User, Practice, Listing, Candidate, Match, Conversation, Appointment, Doc, TransitionProject)
- `src/lib/store.ts` – Datenzugriff über das `Repository`-Interface; aktuell `localRepository` (localStorage), später API
- `src/lib/options.ts` – Auswahllisten, deklarative Inseratsfelder je Typ, Kompatibilitätsfragen, Übergabephasen
- `src/lib/matching.ts` – nachvollziehbarer Abgleich je Kriterium, kein Blackbox-Score
- `src/lib/seed.ts` – Beispieldaten
- `src/components/ui.tsx` – Designsystem-Bausteine
- `src/app/start` – Onboarding; `src/app/(app)/*` – Dashboard-Bereiche
