// API
import { getItemActions, type ItemActionsResp } from "../../../../../api/subMargins";

// Utils
import { shiftIso } from "../../../../../utils/grading";
import { isWeighted } from "../../../../../utils/pricedUnits";
import { normalizeProductCode } from "../../../../../utils/productCode";
import { fetchReceiversByItem, toReceiptLineFromSearch } from "../../../../../utils/receivers";
import { onlyStoreNumber } from "../../../../../utils/storeIdentity";
import { MOVEMENT_DAYS, stockMovement } from "../../../../../utils/stockMovement";

// Interfaces
import type { ReceivedLine } from "../../../../../interfaces";
import type { ItemMovement, MovementFigure } from "../interfaces";

/** The most receivers read for one item's 14 days. */
const MAX_RECEIVERS = 600;

export const MOVEMENT_FAILED = "Could not load the last 14 days";

/** The first of the 14 days that end on `end` (yyyy-mm-dd). */
export const movementStart = (end: string) => shiftIso(end, -(MOVEMENT_DAYS - 1));

/** An item sold by weight is received by weight too: its receiver's qty can be
 *  cases or packs. A line with no weight on it keeps its qty. */
export const inPounds = (line: ReceivedLine): ReceivedLine =>
  line.weight ? { ...line, sellingUnits: line.weight } : line;

/** One item's last 14 days: what its receivers carried against what rang.
 *  `storeNumber` narrows to one of two stores sharing a storeid. Throws when
 *  either read fails, so a failure never reads as nothing received. */
export const fetchItemMovement = async (
  scope: { url: string; token: string; storeid: number; end: string },
  code: string,
  storeNumber: string | null,
): Promise<ItemMovement> => {
  const wanted = normalizeProductCode(code);
  const start = movementStart(scope.end);
  const [found, sold] = await Promise.all([
    fetchReceiversByItem(scope, [wanted], MOVEMENT_DAYS - 1, MAX_RECEIVERS),
    getItemActions(scope.url, scope.token, start, scope.end, 0, scope.storeid, 1, [wanted]),
  ]);
  const body: ItemActionsResp = sold.data;
  if (body.error !== 0) throw new Error(body.msg ?? "Could not load sales");

  const here = <T extends { store_number: string }>(rows: T[]) =>
    storeNumber === null ? rows : onlyStoreNumber(rows, storeNumber);
  const sales = here(body.data).filter(
    (r) => normalizeProductCode(r.product_code) === wanted,
  );
  const receipts = here(found.receivers)
    .flatMap((r) => (r.lines ?? []).map((l) => toReceiptLineFromSearch(r, l)))
    .filter((r) => r.productCode === wanted);

  const weighed = sales.some((r) => isWeighted(r.weight));

  return {
    movement: stockMovement(
      start,
      scope.end,
      sales,
      weighed ? receipts.map(inPounds) : receipts,
    ),
    weighed,
  };
};

const amount = (n: number, weighed: boolean) =>
  weighed
    ? `${n.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} lb`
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
