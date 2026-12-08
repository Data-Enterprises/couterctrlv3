// Utils
import { laneLabel } from "../../../../../../utils/exceptionLines";
import { countedEvents } from "../../utils/data";
import { aroundOf, overlapsOf, sumOf, trainingReceipts } from "../../utils/events";
import { moneySlide } from "../../utils/money";
import { slicesOf, usualWeeks } from "../../utils/shares";
import { windowsOf } from "../../utils/windows";
import { daysFrom, pctOf } from "../../utils";
import { isSelfCheckout } from "../../../utils";

// Interfaces
import type { ExceptionLine } from "../../../../../../api/exceptionLines";
import type { InvestigationData, LpEvent } from "../../interfaces";

/** The weeks of history shown: five before the usual two, then the two, then this week. */
export const HISTORY_WEEKS = 5;
/** Points their busiest lane's share has to be over the other cashiers' share there to stand out. */
const LANE_AHEAD_PTS = 10;
/** An item on at least this many of their events stands out, and goes to pricing. */
export const REPEAT_MIN = 3;

/**
 * Everything the cashier investigation's four steps read, worked out once: their events against their own weeks before
 * and against the store's other cashiers, what came around them, and where and when they sit.
 */
export const cashierFacts = (d: InvestigationData, cashier: string, name: string, history: ExceptionLine[]) => {
  const { metric, type, mine: S } = d;
  const isTheirs = (e: LpEvent) => e.cashier === cashier;
  const around = aroundOf(S.week, S.allWeek, S.paidOuts, trainingReceipts(S.allWeek));
  const own = S.week.filter(isTheirs);
  const others = S.week.filter((e) => !isTheirs(e));
  const ownUsual = S.usual.filter(isTheirs);
  const usualSplit = usualWeeks(ownUsual, d.usualStart);
  const past = countedEvents(history, type).filter(isTheirs);

  // Their weeks, oldest first: the five before the usual two, the usual two, then this week.
  const firstHistory = daysFrom(d.usualStart, 1)[0];
  const weekStarts = Array.from({ length: HISTORY_WEEKS }, (_v, i) => {
    const [y, m, dd] = firstHistory.split("-").map(Number);
    const dt = new Date(y, m - 1, dd - 7 * (HISTORY_WEEKS - i));
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  });
  const historyWeeks = weekStarts.map((s) => {
    const days = new Set(daysFrom(s));
    return past.filter((e) => days.has(e.day));
  });
  const weeks = [...historyWeeks, usualSplit[0], usualSplit[1], own];
  const starts = [...weekStarts, d.usualStart, daysFrom(d.usualStart, 8)[7], d.weekStart];
  const haveHistory = history.length > 0;
  // Their usual week: the seven before this one when they are in, else the two usual weeks.
  const before = haveHistory ? weeks.slice(0, -1) : weeks.slice(HISTORY_WEEKS, -1);
  const usualSize = before.reduce((s, w) => s + sumOf(w, metric), 0) / before.length;
  const usualCount = before.reduce((s, w) => s + w.length, 0) / before.length;

  const size = sumOf(own, metric);
  const storeSize = sumOf(S.week, metric);
  const share = pctOf(size, storeSize);
  const usualShare = pctOf(sumOf(ownUsual, metric), sumOf(S.usual, metric));
  const colleagues = new Set(others.map((e) => e.cashier)).size;
  // The store's middle cashier: of everyone who rang this week (a self-checkout station is a lane, not a person), the
  // middle count of the type, a cashier with none counting as none.
  const people = new Map<string, number>();
  S.allWeek.forEach((l) => {
    const k = String(l.cashier_number ?? "").trim();
    if (k && k !== cashier && !isSelfCheckout(l.cashier_name ?? "")) people.set(k, 0);
  });
  others.forEach((e) => people.has(e.cashier) && people.set(e.cashier, (people.get(e.cashier) ?? 0) + 1));
  const counts = [...people.values()].sort((a, b) => a - b);
  const middle = counts.length ? (counts.length % 2 ? counts[(counts.length - 1) / 2] : (counts[counts.length / 2 - 1] + counts[counts.length / 2]) / 2) : 0;
  const rank = counts.filter((c) => c > own.length).length + 1;

  const lanes = slicesOf(own, (e) => e.lane, (_e, k) => laneLabel(k), metric);
  const othersLanes = slicesOf(others, (e) => e.lane, (_e, k) => laneLabel(k), metric);
  const othersOnLane = othersLanes.find((o) => o.key === lanes[0]?.key)?.share ?? 0;
  const laneStands = !!lanes[0] && lanes[0].share - othersOnLane >= LANE_AHEAD_PTS;
  const windows = windowsOf(own, metric);
  const overlaps = overlapsOf(S.allWeek).get(cashier) ?? 0;
  const training = new Set(S.allWeek.filter((l) => l.sale_type === "TRAIN" && String(l.cashier_number ?? "").trim() === cashier).map((l) => l.sale_id)).size;
  const shift = new Set(S.allWeek.filter((l) => S.shiftNoSales.has(l.sale_id) && String(l.cashier_number ?? "").trim() === cashier).map((l) => l.sale_id)).size;
  const money = moneySlide(type, { name, short: name, events: own, around, side: S, shift }, null);

  return {
    d,
    metric,
    type,
    S,
    cashier,
    name,
    around,
    own,
    others,
    ownUsual,
    weeks,
    starts,
    haveHistory,
    usualSize,
    usualCount,
    size,
    storeSize,
    share,
    usualShare,
    colleagues,
    middle,
    rank,
    cashiers: counts.length + 1,
    lanes,
    othersLanes,
    othersOnLane,
    laneStands,
    windows,
    overlaps,
    training,
    money,
  };
};

/** The cashier investigation's worked-out facts. */
export type CashierFacts = ReturnType<typeof cashierFacts>;
