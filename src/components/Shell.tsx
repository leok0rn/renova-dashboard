"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { activePractice, useStore } from "@/lib/store";
import { cx, Mark } from "./ui";

const NAV = [
  { href: "/uebersicht", label: "Übersicht" },
  { href: "/praxis", label: "Meine Praxis" },
  { href: "/inserate", label: "Inserate" },
  { href: "/kandidaten", label: "Kandidaten" },
  { href: "/nachrichten", label: "Nachrichten" },
  { href: "/kalender", label: "Kalender" },
  { href: "/uebergabe", label: "Übergabe" },
];
const NAV2 = [
  { href: "/dokumente", label: "Dokumente" },
  { href: "/einstellungen", label: "Einstellungen" },
];

export function PrototypeStrip() {
  return (
    <div className="label border-b border-line bg-sunken px-4 py-1.5 text-center">
      Prototyp · fiktive Beispieldaten · bitte keine echten Daten eingeben
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const ws = useStore((s) => s.ws);
  const init = useStore((s) => s.init);
  const mutate = useStore((s) => s.mutate);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    void init();
  }, [init]);
  useEffect(() => {
    if (ws && !ws.onboarded) router.replace("/start");
  }, [ws, router]);

  if (!ws || !ws.onboarded) return <div className="label p-10">Lädt …</div>;

  const p = activePractice(ws);
  const own = new Set(ws.listings.filter((l) => l.practiceId === p.id).map((l) => l.id));
  const counts: Record<string, number> = {
    "/kandidaten": ws.matches.filter((m) => own.has(m.listingId) && m.status === "neu").length,
    "/nachrichten": ws.conversations.filter((c) => own.has(c.listingId)).reduce((n, c) => n + c.unread, 0),
  };

  const item = (n: { href: string; label: string }, small?: boolean) => {
    const active = pathname.startsWith(n.href);
    return (
      <Link
        key={n.href}
        href={n.href}
        className={cx(
          "relative flex shrink-0 items-center justify-between gap-3 px-5 py-[7px] transition-colors",
          small ? "text-[13px]" : "text-[14.5px]",
          active ? "font-medium text-ink" : "text-ink2 hover:text-ink",
        )}
      >
        {active && <span className="absolute inset-y-1 left-0 hidden w-[3px] bg-accent lg:block" />}
        <span className={cx(active && "max-lg:underline max-lg:decoration-accent max-lg:decoration-2 max-lg:underline-offset-8")}>{n.label}</span>
        {counts[n.href] > 0 && <span className="font-mono text-[11px] text-accent">{counts[n.href]}</span>}
      </Link>
    );
  };

  const switcher = (
    <select
      aria-label="Praxis wechseln"
      className="input !py-1.5 !text-[13px]"
      value={p.id}
      onChange={(e) => mutate((w) => void (w.activePracticeId = e.target.value))}
    >
      {ws.practices.map((x) => <option key={x.id} value={x.id}>{x.name || "Unbenannte Praxis"}</option>)}
    </select>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <PrototypeStrip />
      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="shrink-0 border-line bg-sunken/60 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[228px] lg:flex-col lg:border-r">
          <div className="flex items-center justify-between gap-3 px-5 pb-4 pt-5">
            <Link href="/uebersicht" className="flex items-center gap-2.5">
              <Mark />
              <span className="text-[17px] font-bold tracking-[-0.04em]">Staffel</span>
            </Link>
            <div className="w-44 lg:hidden">{switcher}</div>
          </div>
          <div className="hidden px-5 pb-5 lg:block">
            <div className="label mb-1.5">Praxis</div>
            {switcher}
          </div>
          <nav aria-label="Hauptnavigation" className="flex overflow-x-auto border-y border-line lg:block lg:flex-1 lg:border-0">
            {NAV.map((n) => item(n))}
            <div className="flex lg:mt-6 lg:block lg:border-t lg:border-line lg:pt-4">{NAV2.map((n) => item(n, true))}</div>
          </nav>
          <div className="hidden border-t border-line px-5 py-4 text-[13px] lg:block">
            <div className="font-medium">{ws.user.title} {ws.user.firstName} {ws.user.lastName}</div>
            <div className="text-ink3">{ws.user.role}</div>
          </div>
        </aside>
        <main key={pathname + p.id} className="enter min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
          <div className="mx-auto max-w-[1080px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
