import { toLocalIsoDate } from "./format";

export type RangeMode = "day" | "week" | "month";

export function computeRange(anchor: string, mode: RangeMode): { from: string; to: string } {
  const d = new Date(`${anchor}T00:00:00`);

  if (mode === "day") {
    return { from: anchor, to: anchor };
  }

  if (mode === "week") {
    const day = d.getDay();
    const diffToMonday = (day + 6) % 7;
    const monday = new Date(d);
    monday.setDate(d.getDate() - diffToMonday);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return { from: toLocalIsoDate(monday), to: toLocalIsoDate(sunday) };
  }

  const first = new Date(d.getFullYear(), d.getMonth(), 1);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  return { from: toLocalIsoDate(first), to: toLocalIsoDate(last) };
}
