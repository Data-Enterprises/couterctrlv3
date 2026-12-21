/** A figure as a file holds it: plain digits a spreadsheet can add up, blank
 *  where there is none. */
export const cell = (n: number | null | undefined, places = 2) =>
  n === null || n === undefined || !Number.isFinite(n)
    ? ""
    : (Number(n.toFixed(places)) || 0).toFixed(places);

/** Units or pounds, which can carry a fraction but usually don't. */
export const qtyCell = (n: number | null | undefined) =>
  n === null || n === undefined ? "" : Math.round(n * 1000) / 1000 || 0;

/** A change in percent, or null with nothing to change from. */
export const change = (now: number, before: number | null | undefined) =>
  before ? ((now - before) / Math.abs(before)) * 100 : null;

/** How a grade reads in a file. */
export const gradeText = (sev: "critical" | "watch" | "healthy" | null) =>
  sev === "critical"
    ? "Critical"
    : sev === "watch"
      ? "Watch"
      : sev === "healthy"
        ? "Healthy"
        : "Not graded";
