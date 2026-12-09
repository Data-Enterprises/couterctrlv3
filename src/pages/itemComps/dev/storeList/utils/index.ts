// Utils
import { bothOf, shareOfA } from "../../utils/report";

// Interfaces
import type {
  CompMetric,
  CompStoreSort,
} from "../../../../../interfaces/itemComps";
import type { StoreSums } from "../../interfaces";

/** A store row: its name and lists, the A | B bar, A's share, the total. */
export const STORE_COLS =
  "grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_92px_72px] gap-3 items-center";

/** Stores named like the filter, highest first. One that sold only one of the lists has no share, so by share those go last. */
export const sortedStores = (
  stores: StoreSums[],
  labels: Record<string, string>,
  filter: string,
  sort: CompStoreSort,
  metric: CompMetric,
): StoreSums[] => {
  const text = filter.trim().toLowerCase();
  return stores
    .filter(
      (s) =>
        bothOf(s.lists.now, metric) !== 0 &&
        (labels[s.key] ?? "").toLowerCase().includes(text),
    )
    .map((s) => ({
      s,
      share: shareOfA(s.lists.now, metric),
      total: bothOf(s.lists.now, metric),
    }))
    .sort(
      (a, b) =>
        (sort === "share" ? (b.share ?? -1) - (a.share ?? -1) : 0) ||
        b.total - a.total,
    )
    .map(({ s }) => s);
};

/** Stores named like the filter that sold the lists in the weeks before and not in these, the biggest then first. */
export const stoppedStores = (
  stores: StoreSums[],
  labels: Record<string, string>,
  filter: string,
  metric: CompMetric,
): StoreSums[] => {
  const text = filter.trim().toLowerCase();
  return stores
    .filter(
      (s) =>
        bothOf(s.lists.now, metric) === 0 &&
        bothOf(s.lists.prior, metric) !== 0 &&
        (labels[s.key] ?? "").toLowerCase().includes(text),
    )
    .sort(
      (a, b) => bothOf(b.lists.prior, metric) - bothOf(a.lists.prior, metric),
    );
};
