// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import {
  usePairCodes,
  usePeriods,
  usePlace,
  useReport,
  useSideNames,
  useStoreLabels,
  useStoreSums,
  useWeekLoad,
} from "../../hooks/report";

// Utils
import {
  aggregateRows,
  downloadCsv,
  rowsToCsv,
  type AggFn,
} from "../../../../../utils/csvExport";
import { addUp, bothOf } from "../../utils/report";
import { rangeLabel, spanOf } from "../../utils/weeks";
import {
  customRows,
  DIMS,
  fileName,
  itemSheet,
  METRICS,
  storeSheet,
  upcSheet,
} from "../utils";

// Interfaces
import type {
  ExportMode,
  MetricPick,
} from "../../../../../components-dev/export/interfaces";
import type { Preset, Sheet, StoreRows } from "../interfaces";

/** The export window's choices and the files they make. */
export const useCompsExport = (onClose: () => void) => {
  const { store, weekRows, names } = useItemCompsCtx();
  const searchedName = usePlace();
  const [mode, setMode] = useState<ExportMode>("presets");
  const [picked, setPicked] = useState<Set<Preset>>(new Set<Preset>(["items"]));
  const [storeRows, setStoreRows] = useState<StoreRows>("each");
  const [groupBy, setGroupBy] = useState<Set<string>>(
    new Set(["period", "list"]),
  );
  const [picks, setPicks] = useState<Map<string, MetricPick>>(
    new Map(
      METRICS.map((m) => [
        m.key,
        { fn: "sum", enabled: m.key === "sales" || m.key === "units" },
      ]),
    ),
  );
  const codes = usePairCodes();
  const listNames = useSideNames();
  const labels = useStoreLabels();
  const periods = usePeriods();
  const { items } = useReport();
  const stores = useStoreSums();
  const { state } = useWeekLoad();

  const raw = useMemo(
    () =>
      mode === "custom"
        ? customRows(
            weekRows,
            periods,
            state,
            codes,
            listNames,
            names,
            labels,
            store,
          )
        : [],
    [mode, weekRows, periods, state, codes, listNames, names, labels, store],
  );
  const metrics = METRICS.filter((m) => picks.get(m.key)?.enabled).map((m) => ({
    ...m,
    fn: picks.get(m.key)?.fn ?? ("sum" as AggFn),
  }));
  const columns = [
    ...DIMS.filter((d) => groupBy.has(d.key)),
    ...metrics.map((m) => ({
      key: `${m.fn}__${m.key}`,
      label: `${m.fn.toUpperCase()} ${m.label}`,
    })),
  ];
  const rows = columns.length
    ? aggregateRows(
        raw,
        DIMS.filter((d) => groupBy.has(d.key)).map((d) => d.key),
        metrics,
      ).map((r) =>
        Object.fromEntries(
          columns.map((c) => [
            c.key,
            typeof r[c.key] === "number"
              ? Math.round(Number(r[c.key]) * 100) / 100
              : String(r[c.key] ?? ""),
          ]),
        ),
      )
    : [];

  const place = (store && labels[store]) || searchedName;
  const range = rangeLabel(spanOf(periods.now));
  // One that sold only in the weeks before still counts in the prior total.
  const sold = stores
    .filter(
      (s) =>
        bothOf(s.lists.now, "sales") !== 0 ||
        bothOf(s.lists.prior, "sales") !== 0,
    )
    .map((s) => ({ name: labels[s.key] ?? s.key, lists: s.lists }));

  const sheets: Record<Preset, () => { sheet: Sheet; name: string }> = {
    upcsA: () => ({
      sheet: upcSheet(codes.A),
      name: fileName("upcs", listNames.A),
    }),
    upcsB: () => ({
      sheet: upcSheet(codes.B),
      name: fileName("upcs", listNames.B),
    }),
    items: () => ({
      sheet: itemSheet(items, codes, listNames, names, state),
      name: fileName(
        "item-comps",
        listNames.A,
        "vs",
        listNames.B,
        place,
        range,
      ),
    }),
    stores: () => ({
      sheet: storeSheet(
        storeRows === "each"
          ? sold
          : [{ name: searchedName, lists: addUp(stores) }],
        listNames,
        state,
      ),
      name: fileName(
        "item-comps-stores",
        listNames.A,
        "vs",
        listNames.B,
        searchedName,
        range,
      ),
    }),
  };

  const download = () => {
    if (mode === "custom")
      downloadCsv(
        rowsToCsv(
          columns.map((c) => c.label),
          rows.map((r) => columns.map((c) => r[c.key])),
        ),
        fileName("item-comps-custom", place, range),
      );
    else
      for (const p of picked) {
        const { sheet, name } = sheets[p]();
        downloadCsv(rowsToCsv(sheet.headers, sheet.rows), name);
      }
    onClose();
  };

  return {
    subtitle: `${place} | ${listNames.A} vs ${listNames.B} | ${range}`,
    mode,
    setMode,
    picked,
    toggle: (p: Preset) =>
      setPicked(
        (was) =>
          new Set(was.has(p) ? [...was].filter((x) => x !== p) : [...was, p]),
      ),
    pickAll: setPicked,
    storeRows,
    setStoreRows,
    listNames,
    counts: {
      upcsA: codes.A.size,
      upcsB: codes.B.size,
      items: codes.A.size + codes.B.size,
      stores: storeRows === "each" ? sold.length : 1,
    },
    custom: {
      groupBy,
      toggleGroupBy: (key: string) =>
        setGroupBy(
          (was) =>
            new Set(
              was.has(key) ? [...was].filter((x) => x !== key) : [...was, key],
            ),
        ),
      picks,
      change: (key: string, to: Partial<MetricPick>) =>
        setPicks((was) =>
          new Map(was).set(key, {
            ...(was.get(key) ?? { fn: "sum", enabled: false }),
            ...to,
          }),
        ),
      columns,
      rows,
    },
    download,
  };
};
