/** How many rows a preset holds. */
export const rowsNote = (n: number): string =>
  `${n.toLocaleString()} ${n === 1 ? "row" : "rows"}`;
