// Utils
import { weight3 } from "../../utils";
import { itemCount, money, percent, tenth } from "./format";

// Interfaces
import type { EvohCardFigures, EvohPair, EvohTally, EvohTotals } from "../interfaces";

const tallyRow = (label: string, { items, value }: EvohTally) => ({
  label,
  value: itemCount(items),
  sub: ` | ${money(value)}`,
});

/** A unit's average, with a pound's beside it where there is one. */
const pairRow = (
  label: string,
  { unit, pound }: EvohPair,
  show: (n: number) => string,
  showPound = show,
) => {
  const perPound = pound === null ? null : `${showPound(pound)} lb`;
  return unit === null
    ? { label, value: perPound ?? "—" }
    : { label, value: show(unit), sub: perPound ? ` | ${perPound}` : undefined };
};

/** `short` is a laptop's panel, where the two longer labels have no room. */
export const valueFigures = (t: EvohTotals, short: boolean): EvohCardFigures => ({
  hero: money(t.value),
  heroSub: "at cost",
  rows: [
    { label: "At avg sold price", value: money(t.priceValue) },
    tallyRow(short ? "Negative" : "Negative, not counted", t.negative),
    tallyRow(short ? "No receiver" : "No receiver, not counted", t.noReceiver),
  ],
});

export const averageFigures = ({ averages: a }: EvohTotals): EvohCardFigures => ({
  hero: a.value === null ? "—" : money(a.value),
  heroSub: "an item in stock",
  rows: [
    pairRow("Cost", a.cost, money),
    pairRow("Sold price", a.price, money),
    pairRow("Count", a.inventory, tenth, weight3),
  ],
});

export const sellThroughFigures = (t: EvohTotals): EvohCardFigures => ({
  hero: percent(t.sellThru, 1),
  heroSub: "of what came in",
  rows: [
    tallyRow("Under 50%", t.under50),
    tallyRow("50% to 99%", t.under100),
    tallyRow("100% and over", t.over),
  ],
});
