// Utils
import { SIDES } from ".";
import { plain } from "./readouts";
import { rangeLabel } from "./weeks";

// Interfaces
import type {
  ByPeriod,
  ChartWeek,
  LoadState,
  Readout,
  WeekPair,
} from "../interfaces";

/** The steps a scale can go up in, and the most it may take. */
const STEPS = [1, 2, 2.5, 5, 10, 20, 25, 50, 100];
const MOST_STEPS = 4;

/** Rounding left over from dividing, which would otherwise cost a step. */
const DUST = 1e-9;

/** The round numbers up the side of a chart, lowest first. They fit the values rather than start at zero, so a small difference still shows. */
export const scaleOf = (values: (number | null)[]): number[] => {
  const held = values.filter((v) => v !== null);
  let low = held.length ? Math.min(...held) : 0;
  let high = held.length ? Math.max(...held) : 0;
  if (low === high) {
    const room = Math.abs(high) * 0.1;
    low -= room;
    high += room || 1;
  }
  const size = 10 ** (Math.floor(Math.log10(high - low)) - 1);
  const ends = (step: number) => [
    Math.floor(low / step + DUST),
    Math.ceil(high / step - DUST),
  ];
  const step =
    STEPS.map((s) => s * size).find((s) => {
      const [from, to] = ends(s);
      return to - from <= MOST_STEPS;
    }) ?? high - low;
  const [from, to] = ends(step);
  return Array.from({ length: to - from + 1 }, (_, i) => (from + i) * step);
};

/** How far down the chart a value is, in percent. */
export const downOf = (value: number, scale: number[]) => {
  const [low, high] = [scale[0], scale[scale.length - 1]];
  return (1 - (value - low) / (high - low)) * 100;
};

/** A line's points as SVG reads them, on a chart 100 by 100. A week with no value breaks it in two. */
export const linePieces = (
  values: (number | null)[],
  scale: number[],
): string[] => {
  const pieces: string[][] = [[]];
  values.forEach((v, i) => {
    if (v === null) pieces.push([]);
    else
      pieces[pieces.length - 1].push(
        `${((i + 0.5) / values.length) * 100},${downOf(v, scale)}`,
      );
  });
  return pieces.filter((p) => p.length > 1).map((p) => p.join(" "));
};

/** How far down each line's last figure goes. Two that finish closer than `apart` are pushed that far from each other. */
export const endsOf = (
  last: (number | null)[],
  scale: number[],
  apart: number,
): (number | null)[] => {
  const at = last.map((v) => (v === null ? null : downOf(v, scale)));
  const [a, b] = at;
  if (at.length !== 2 || a === null || b === null) return at;
  const push = Math.max(0, apart - Math.abs(a - b)) / 2;
  return a <= b ? [a - push, b + push] : [a + push, b - push];
};

/** The weeks to draw: all of them, with the prior ones empty until they are in and gone if they didn't load. */
export const chartWeeks = (
  { now, prior }: ByPeriod<ChartWeek[]>,
  state: LoadState,
): ChartWeek[] => [
  ...(state === "in"
    ? prior
    : state === "loading"
      ? prior.map(({ days, values }) => ({
          days,
          values: values.map(() => null),
        }))
      : []),
  ...now,
];

/** Both lists' value each week, for the tooltip, by the day the week ends. */
export const pairReadouts = (
  weeks: WeekPair[],
  what: string,
  show: (v: number) => string,
): Record<string, Readout> =>
  Object.fromEntries(
    weeks.map(({ days, values }) => [
      days.end,
      {
        title: rangeLabel(days),
        pair: true,
        rows: [
          {
            label: what,
            values: SIDES.map((s) => {
              const value = values[s];
              return plain(value === null ? "—" : show(value));
            }),
          },
        ],
      },
    ]),
  );
