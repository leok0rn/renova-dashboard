"use client";
import { useEffect, useState } from "react";
import { Avatar, Button, cx, Empty, PageHeader } from "@/components/ui";
import { scope } from "@/lib/derive";
import { fmtTime } from "@/lib/format";
import { TYPE_LABEL } from "@/lib/options";
import { uid, useMutate, useWs } from "@/lib/store";

export default function Messages() {
  const ws = useWs();
  const mutate = useMutate();
  const s = scope(ws);
  const [id, setId] = useState<string | undefined>(s.conversations[0]?.id);
  const [text, setText] = useState("");
  const conv = s.conversations.find((c) => c.id === id) ?? s.conversations[0];

  useEffect(() => {
    if (conv?.unread) mutate((w) => void (w.conversations.find((c) => c.id === conv.id)!.unread = 0));
  }, [conv?.id, conv?.unread, mutate]);

  const send = () => {
    if (!conv || !text.trim()) return;
    mutate((w) => void w.conversations.find((c) => c.id === conv.id)!.messages.push({ id: uid(), from: "me", text: text.trim(), at: new Date().toISOString() }));
    setText("");
  };

  return (
    <>
      <PageHeader kicker="Nachrichten" title="Nachrichten" />
      {!conv ? (
        <Empty title="Noch keine Gespräche" text="Nehmen Sie über die Kandidatenansicht Kontakt auf, dann erscheint das Gespräch hier." />
      ) : (
        <div className="grid min-h-[520px] rounded-lg border border-line bg-surface md:grid-cols-[280px_1fr]">
          <ul className="border-line md:border-r">
            {s.conversations.map((c) => {
              const cand = s.candidate(c.candidateId);
              const last = c.messages[c.messages.length - 1];
              const l = s.listings.find((x) => x.id === c.listingId);
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => setId(c.id)} className={cx("relative flex w-full items-center gap-3 border-b border-line px-4 py-3 text-left transition-colors", c.id === conv.id ? "bg-paper" : "hover:bg-sunken")}>
                    {c.id === conv.id && <span className="absolute inset-y-2 left-0 w-[3px] bg-accent" />}
                    <Avatar initials={cand?.initials ?? "?"} />
                    <span className="min-w-0 flex-1">
                      <span className="flex justify-between gap-2"><span className="truncate font-medium">{cand?.name}</span>{c.unread > 0 && <span className="font-mono text-[11px] text-accent">{c.unread} neu</span>}</span>
                      <span className="label block truncate">{l ? TYPE_LABEL[l.type] : ""}</span>
                      <span className="block truncate text-[13px] text-ink2">{last?.text ?? "Noch keine Nachricht"}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="flex min-w-0 flex-col">
            <div className="border-b border-line px-5 py-3">
              <div className="font-medium">{s.candidate(conv.candidateId)?.name}</div>
              <div className="text-[13px] text-ink2">{s.listings.find((x) => x.id === conv.listingId)?.title}</div>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-5">
              {conv.messages.length === 0 && <p className="text-ink2">Schreiben Sie die erste Nachricht.</p>}
              {conv.messages.map((m) => (
                <div key={m.id} className={cx("enter max-w-[78%]", m.from === "me" && "ml-auto")}>
                  <div className={cx("rounded-md px-3.5 py-2.5 text-[14.5px]", m.from === "me" ? "bg-ink text-paper" : "border border-line bg-paper")}>{m.text}</div>
                  <div className={cx("label mt-1", m.from === "me" && "text-right")}>{m.from === "me" ? "Sie" : "Kandidat"} · {fmtTime(m.at)}</div>
                </div>
              ))}
            </div>
            <div className="border-t border-line p-3">
              <div className="flex gap-2">
                <textarea className="input" rows={2} placeholder="Nachricht schreiben" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(); }} />
                <Button variant="primary" onClick={send} disabled={!text.trim()}>Senden</Button>
              </div>
              <p className="mt-1.5 text-[12px] text-ink3">Prototyp: Nachrichten werden nur in diesem Browser gespeichert, es antwortet niemand.</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
