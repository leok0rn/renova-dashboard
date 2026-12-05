"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useStore } from "@/lib/store";

export default function Home() {
  const ws = useStore((s) => s.ws);
  const init = useStore((s) => s.init);
  const router = useRouter();
  useEffect(() => {
    void init();
  }, [init]);
  useEffect(() => {
    if (ws) router.replace(ws.onboarded ? "/uebersicht" : "/start");
  }, [ws, router]);
  return <div className="label p-10">Lädt …</div>;
}
