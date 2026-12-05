import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Staffel · Dashboard für Praxisinhaber (Prototyp)",
  description: "Interaktiver Prototyp mit fiktiven Beispieldaten.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
