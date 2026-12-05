const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);
export const monthIso = (d: Date) => iso(d).slice(0, 7);

export const fmtDate = (s: string) => {
  if (!s) return "–";
  const d = parse(s);
  return `${d.getDate()}. ${MONTHS[d.getMonth()].slice(0, 3)}. ${d.getFullYear()}`;
};
export const fmtDay = (s: string) => {
  const d = parse(s);
  return `${d.getDate()}. ${MONTHS[d.getMonth()].slice(0, 3)}.`;
};
export const fmtMonth = (s: string) => {
  if (!s) return "–";
  const d = parse(s);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};
export const monthName = (d: Date) => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
export const fmtEuro = (n: unknown) =>
  typeof n === "number" && !Number.isNaN(n) ? `${n.toLocaleString("de-DE")} €` : "–";
export const fmtTime = (s: string) => {
  const d = new Date(s);
  return `${fmtDay(iso(d))} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};
export const daysUntil = (s: string) => Math.round((parse(s).getTime() - parse(iso(new Date())).getTime()) / 86400000);
