// API
import { getItemActions, type ItemActionsResp } from "../../../../../api/subMargins";

// Utils
import { shiftIso } from "../../../../../utils/grading";
import { isWeighted, rowPricedUnits } from "../../../../../utils/pricedUnits";
import { inBatches } from "../../../../../utils/paging";
import { normalizeProductCode } from "../../../../../utils/productCode";
import { fetchReceiversByItem, toReceiptLineFromSearch } from "../../../../../utils/receivers";
import { onlyStoreNumber } from "../../../../../utils/storeIdentity";
import { MOVEMENT_DAYS, stockMovement } from "../../../../../utils/stockMovement";
import { countPlaces, weight3 } from "./index";

// Interfaces
import type { ReceivedLine, SubDeptMargin } from "../../../../../interfaces";
import type {
  ItemMovement,
  MovementDetail,
  MovementFigure,
  MovementReceiver,
  MovementScope,
} from "../interfaces";

/** The most receivers read per request's worth of items. Past it the read
 *  fails, since part of the receivers would pass for all of them. */
const MAX_RECEIVERS = 3000;

/** The most items the sales read takes at once. */
const MAX_CODES = 2000;

export const MOVEMENT_FAILED = "Could not load the last 14 days";

/** The first of the 14 days that end on `end` (yyyy-mm-dd). */
export const movementStart = (end: string) => shiftIso(end, -(MOVEMENT_DAYS - 1));

/** An item sold by weight is received by weight too: its receiver's qty can be
 *  cases or packs. A line with no weight on it keeps its qty. */
export const inPounds = (line: ReceivedLine): ReceivedLine =>
  line.weight ? { ...line, sellingUnits: line.weight } : line;

/** The days and receivers behind one item's 14 days. A weighed line's cost is
 *  per pound, whatever its receiver counted it in. */
const movementDetail = (
  days: string[],
  sales: SubDeptMargin[],
  receipts: ReceivedLine[],
  weighed: boolean,
): MovementDetail => {
  const sold = days.map(() => 0);
  const net = days.map(() => 0);
  for (const r of sales) {
    const at = days.indexOf(r.sale_date.slice(0, 10));
    if (at < 0) continue;
    sold[at] += rowPricedUnits(r);
    net[at] += r.net_sales;
  }
  const receivers = receipts
    .filter((l) => l.date.slice(0, 10) >= days[0])
    .map((l): MovementReceiver => {
      const qty = weighed ? inPounds(l).sellingUnits : l.sellingUnits;
      return {
        date: l.date.slice(0, 10),
        vendor: l.vendorName,
        qty,
        cost: qty ? (l.unitCost * l.sellingUnits) / qty : 0,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  return { start: days[0], sold, net, receivers };
};

/** Rows filed under their item. */
const byCode = <T>(rows: T[], codeOf: (row: T) => string) => {
  const out = new Map<string, T[]>();
  for (const r of rows) {
    const held = out.get(codeOf(r));
    if (held) held.push(r);
    else out.set(codeOf(r), [r]);
  }
  return out;
};

/** The items' 14 days of sales, a request per 2,000 items. */
const readSales = async (scope: MovementScope, start: string, codes: string[]) => {
  const answers = await Promise.all(
    inBatches(codes, MAX_CODES).map((batch) =>
      getItemActions(scope.url, scope.token, start, scope.end, 0, scope.storeid, 1, batch),
    ),
  );
  return answers.flatMap((sold): SubDeptMargin[] => {
    const body: ItemActionsResp = sold.data;
    if (body.error !== 0) throw new Error(body.msg ?? "Could not load sales");
    return body.data;
  });
};

/** The last 14 days for a list of items: what their carried against what rang,
 *  by product code. `storeNumber` narrows to one of two stores sharing a
 *  storeid; `onPart` is told as each of the two reads lands. Throws when either
 *  fails or is cut short, so that never reads as nothing received. */
export const fetchMovements = async (
  scope: MovementScope,
  codes: string[],
  storeNumber: string | null,
  onPart?: () => void,
): Promise<Map<string, ItemMovement>> => {
  const wanted = [...new Set(codes.map(normalizeProductCode))].filter(Boolean);
  if (!wanted.length) return new Map();
  const start = movementStart(scope.end);
  const landed = <T>(value: T) => {
    onPart?.();
    return value;
  };
  const [found, sold] = await Promise.all([
    fetchReceiversByItem(scope, wanted, MOVEMENT_DAYS - 1, MAX_RECEIVERS).then(landed),
    readSales(scope, start, wanted).then(landed),
  ]);
  if (found.skipped > 0) throw new Error("Too many receivers to read");

  const here = <T extends { store_number: string }>(rows: T[]) =>
    storeNumber === null ? rows : onlyStoreNumber(rows, storeNumber);
  const salesOf = byCode(here(sold), (r) => normalizeProductCode(r.product_code));
  const receiptsOf = byCode(
    here(found.receivers).flatMap((r) =>
      (r.lines ?? []).map((l) => toReceiptLineFromSearch(r, l)),
    ),
    (r) => r.productCode,
  );

  const days = Array.from({ length: MOVEMENT_DAYS }, (_, i) => shiftIso(start, i));
  return new Map(
    wanted.map((code): [string, ItemMovement] => {
      const sales = salesOf.get(code) ?? [];
      const receipts = receiptsOf.get(code) ?? [];
      const weighed = sales.some((r) => isWeighted(r.weight));
      const movement = stockMovement(
        start,
        scope.end,
        sales,
        weighed ? receipts.map(inPounds) : receipts,
        countPlaces(weighed),
      );
      const detail = movement ? movementDetail(days, sales, receipts, weighed) : undefined;
      return [code, { movement, weighed, detail }];
    }),
  );
};

/** One item's last 14 days. */
export const fetchItemMovement = async (
  scope: MovementScope,
  code: string,
  storeNumber: string | null,
): Promise<ItemMovement> =>
  (await fetchMovements(scope, [code], storeNumber)).get(normalizeProductCode(code)) ?? {
    movement: null,
    weighed: false,
  };

const amount = (n: number, weighed: boolean) =>
  weighed
    ? `${weight3(n)} lb`
    : n.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** Received, sold and the count between them, received less sold. */
export const movementFigures = ({ movement, weighed }: ItemMovement): MovementFigure[] => {
  const { received, sold, net } = movement ?? { received: 0, sold: 0, net: 0 };
  return [
    { label: "Received", value: amount(received, weighed) },
    { label: "Sold", value: amount(sold, weighed) },
    { label: "Inventory Count", value: `${net > 0 ? "+" : ""}${amount(net, weighed)}` },
  ];
};
