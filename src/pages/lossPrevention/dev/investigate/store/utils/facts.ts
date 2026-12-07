// Utils
import { laneLabel } from "../../../../../../utils/exceptionLines";
import { aroundOf, overlapsOf, sumOf, trainingReceipts } from "../../utils/events";
import { moneySlide } from "../../utils/money";
import { aheadRun, bandShares, dayShares, slicesOf, topTwo, usualWeeks } from "../../utils/shares";
import { windowsOf } from "../../utils/windows";
import { AHEAD_PTS } from "../../utils";
import { isSelfCheckout } from "../../../utils";

// Interfaces
import type { InvestigationData } from "../../interfaces";

/** Points the open store's top two cashiers have to be ahead of the other store's top two to read as concentrated. */
export const CONCENTRATED_PTS = 15;
/** The least share the top two hold to read as concentrated. */
export const CONCENTRATED_MIN = 40;

/**
 * Everything the store investigation's four steps read, worked out once: the two stores' sizes and how the gap
 * splits, what came around each event, where the events sit at each store, and the windows worth pulling.
 */
export const storeFacts = (d: InvestigationData) => {
  const { metric, type, mine: A, theirs: B } = d;
  const aroundA = aroundOf(A.week, A.allWeek, A.paidOuts, trainingReceipts(A.allWeek));
  const aroundB = aroundOf(B.week, B.allWeek, B.paidOuts, trainingReceipts(B.allWeek));
  const sizeA = sumOf(A.week, metric);
  const sizeB = sumOf(B.week, metric);
  const nA = A.week.length;
  const nB = B.week.length;
  const avgA = nA ? sizeA / nA : 0;
  const avgB = nB ? sizeB / nB : 0;
  const gap = sizeA - sizeB;
  // The gap split exactly: more events at the other store's size, and bigger events on this store's count.
  const more = metric === "qty" ? gap : (nA - nB) * avgB;
  const bigger = metric === "qty" ? 0 : nA * (avgA - avgB);
  const usualA = usualWeeks(A.usual, d.usualStart);
  const usualB = usualWeeks(B.usual, d.usualStart);
  const usualSizeA = sumOf(A.usual, metric) / 2;

  // People only: a self-checkout station is a lane, so it counts on Lanes and never as a cashier. Shares stay of the whole store.
  const cashiersA = slicesOf(A.week, (e) => e.cashier, (e) => e.cashierName, metric).filter((c) => !isSelfCheckout(c.label));
  const cashiersB = slicesOf(B.week, (e) => e.cashier, (e) => e.cashierName, metric).filter((c) => !isSelfCheckout(c.label));
  const topA = topTwo(cashiersA);
  const topB = topTwo(cashiersB);
  const concentrated = cashiersA.length >= 3 && topA.both >= CONCENTRATED_MIN && topA.both - topB.both >= CONCENTRATED_PTS;

  const lanesA = slicesOf(A.week, (e) => e.lane, (_e, k) => laneLabel(k), metric);
  const lanesB = slicesOf(B.week, (e) => e.lane, (_e, k) => laneLabel(k), metric);
  const laneStands = lanesA.length > 1 && (lanesA[0]?.share ?? 0) - (lanesB[0]?.share ?? 0) >= AHEAD_PTS;

  const bandsA = bandShares(A.week, metric);
  const bandsB = bandShares(B.week, metric);
  const hoursRun = aheadRun(bandsA, bandsB);
  const daysA = dayShares(A.week, d.weekStart, metric);
  const daysB = dayShares(B.week, d.weekStart, metric);
  const daysRun = aheadRun(daysA, daysB);

  const windows = windowsOf(A.week, metric);
  const overlaps = [...overlapsOf(A.allWeek).values()].reduce((s, n) => s + n, 0);
  const money = moneySlide(
    type,
    { name: A.name, short: A.short, events: A.week, around: aroundA, side: A, shift: A.shiftNoSales.size },
    { name: B.name, short: B.short, events: B.week, around: aroundB, side: B, shift: B.shiftNoSales.size },
  );

  return {
    d,
    metric,
    type,
    A,
    B,
    aroundA,
    aroundB,
    sizeA,
    sizeB,
    nA,
    nB,
    avgA,
    avgB,
    gap,
    more,
    bigger,
    usualA,
    usualB,
    usualSizeA,
    cashiersA,
    cashiersB,
    topA,
    topB,
    concentrated,
    lanesA,
    lanesB,
    laneStands,
    bandsA,
    bandsB,
    hoursRun,
    daysA,
    daysB,
    daysRun,
    windows,
    overlaps,
    money,
  };
};

/** The store investigation's worked-out facts. */
export type StoreFacts = ReturnType<typeof storeFacts>;
