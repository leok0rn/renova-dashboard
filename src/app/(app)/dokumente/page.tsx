"use client";
import { useState } from "react";
import { Button, Chips, Concept, Empty, PageHeader } from "@/components/ui";
import { scope } from "@/lib/derive";
import { fmtDate, iso } from "@/lib/format";
import { uid, useMutate, useWs } from "@/lib/store";
import type { Doc } from "@/lib/types";

const CAT: Record<Doc["category"], string> = { wirtschaft: "Wirtschaft", vertrag: "Verträge", organisation: "Organisation" };

export default function Documents() {
  const ws = useWs();
  const mutate = useMutate();
  const s = scope(ws);
  const [name, setName] = useState("");
  const [cat, setCat] = useState<Doc["category"]>("wirtschaft");
  // Freigaben sind nur für Kandidaten möglich, mit denen bereits Kontakt besteht.
  const contacts = s.matches.filter((m) => m.status === "kontakt" || m.status === "gespraech").map((m) => s.candidate(m.candidateId)!).filter((c, i, a) => a.indexOf(c) === i);

  return (
    <>
      <PageHeader kicker="Dokumente" title="Dokumente" sub="Vertrauliche Unterlagen bleiben privat, bis Sie sie einer bestimmten Person freigeben." />
      <div className="mb-6"><Concept>Der geschützte Dokumentenbereich braucht ein Backend mit Verschlüsselung und Zugriffskontrolle. Im Prototyp werden deshalb keine Dateien hochgeladen, sondern nur Einträge mit Namen und Freigabe vermerkt.</Concept></div>

      {s.documents.length === 0 ? (
        <Empty title="Noch keine Dokumente vermerkt" />
      ) : (
        <div className="border-t border-line">
          {s.documents.map((d) => (
            <div key={d.id} className="grid items-center gap-x-6 gap-y-2 border-b border-line px-2 py-3.5 lg:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_auto]">
              <div className="min-w-0">
                <div className="label">{CAT[d.category]} · {fmtDate(d.addedAt)}</div>
                <div className="truncate text-[15px] font-medium">{d.name}</div>
              </div>
              <div>
                <div className="mb-1 text-[12.5px] text-ink2">{d.sharedWith.length ? "Freigegeben für" : "Privat. Freigeben für"}</div>
                {contacts.length ? (
                  <Chips options={contacts.map((c) => c.name)} value={contacts.filter((c) => d.sharedWith.includes(c.id)).map((c) => c.name)} onChange={(v) => mutate((w) => void (w.documents.find((x) => x.id === d.id)!.sharedWith = contacts.filter((c) => v.includes(c.name)).map((c) => c.id)))} />
                ) : (
                  <span className="text-[13px] text-ink3">Freigabe erst nach Kontaktaufnahme mit einem Kandidaten möglich.</span>
                )}
              </div>
              <Button small variant="danger" onClick={() => mutate((w) => void (w.documents = w.documents.filter((x) => x.id !== d.id)))}>Entfernen</Button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-end gap-2">
        <label className="text-[13px] text-ink2">Bezeichnung<input className="input mt-1 w-72" value={name} onChange={(e) => setName(e.target.value)} placeholder="z. B. BWA 2025" /></label>
        <label className="text-[13px] text-ink2">Kategorie<select className="input mt-1" value={cat} onChange={(e) => setCat(e.target.value as Doc["category"])}>{(Object.keys(CAT) as Doc["category"][]).map((k) => <option key={k} value={k}>{CAT[k]}</option>)}</select></label>
        <Button
          disabled={name.trim().length < 3}
          onClick={() => {
            mutate((w) => void w.documents.push({ id: uid(), practiceId: s.practice.id, name: name.trim(), category: cat, addedAt: iso(new Date()), sharedWith: [] }));
            setName("");
          }}
        >
          Eintrag vermerken
        </Button>
      </div>
    </>
  );
}
