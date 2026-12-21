// Hooks
import { useToast } from "../../../../../../components/toasts/hooks/useToast";
import { useSalesCtx, useSalesState } from "../../../hooks";
import { useStoreReadOf, useWeekWindow } from "../../hooks";
import { useWeekItems } from "../../hooks/useWeekItems";
import { useEvohReader } from "../../evoh/hooks";
import { useExportReads } from "./reads";

// Utils
import { applyStoreNumberToName } from "../../../utils/ledgerUtils";
import { compareForView } from "../../../utils/storeComparison";
import {
  filterEvoh,
  isFiltered,
  pickRows,
  scopeLabel,
  slideOrder,
  SLIDES,
} from "../../evoh/utils";
import { evohCsv } from "../../evoh/utils/csv";
import { buildRecapDays, sellsByWeight } from "../../summary/utils/recapDays";
import { dayLabel } from "../../summary/utils/recapFormat";
import { mergeItems } from "../../summary/utils/recapItemRows";
import { ALL_PARTS, THRESHOLD } from "../../utils";
import { matchWeeks } from "../../utils/counterpart";
import { fileDateLabel } from "../../utils/files";
import { movementStart } from "../../utils/movement";
import { hoursCsv, subDeptsCsv } from "../utils/gradedCsv";
import {
  buildDeptDayGridCsv,
  buildFinancialsCsv,
  buildHourlyCsv,
  buildItemsCsv,
  buildSubDeptCsv,
  FINANCIALS_SHORT,
} from "../utils/index";
import { evohPickOf, PANEL_LISTS } from "../utils/presets";
import { recapCsv } from "../utils/recapCsv";
import {
  hoursVsCsv,
  storesCsv,
  subDeptsVsCsv,
  topItemsVsCsv,
} from "../utils/storesCsv";
import { dayByDayCsv, exceptionsCsv } from "../utils/summaryCsv";
import { topItemsCsv, topShareCsv } from "../utils/topItemsCsv";

// Interfaces
import type { EvohPick, EvohRow } from "../../evoh/interfaces";
import type {
  ExportDataset,
  ExportFile,
  ExportPicks,
  SalesExportProps,
} from "../interfaces/index";

/**
 * Makes each list the window can save, from the same rows and rules its tab
 * draws it with: the picked day or the week, and last week and last year cut to
 * the days that match.
 *
 * `start` opens one export. What it hands back makes a list at a time, and lists
 * that share a read (the EVOH slides, the two Top 200 lists) read it once.
 */
export const useExportFiles = (
  { storeName, days, storeId, storeNumber, stores }: SalesExportProps,
  { itemsDates, itemSevs, financials }: ExportPicks,
) => {
  const toast = useToast();
  const {
    selectedDate,
    gradingMetric,
    subDeptThreshold,
    itemThreshold,
    hourlyThreshold,
    counterpart,
    selection,
    rawSubs,
    rawHourly,
    exportSubDeptItems,
    evohView,
  } = useSalesCtx();
  const {
    subSales,
    subSalesWk2,
    subSalesWk3,
    hourlySales,
    hourlySalesLastWeek,
    hourlySalesLastYear,
  } = useSalesState();
  const week = useWeekWindow();
  const { twStart, twEnd, twRealDates } = week;
  const panelRead = useStoreReadOf(storeId, storeNumber, ALL_PARTS);
  const readItemDays = useWeekItems(storeId, storeNumber);
  const evoh = useEvohReader();
  const reads = useExportReads(storeId, storeNumber);

  /** What the tabs are showing: the picked day, or the week. */
  const shown = selectedDate ? [selectedDate] : twRealDates;
  const weekDates = fileDateLabel(twStart, twEnd);
  const dates = selectedDate
    ? fileDateLabel(selectedDate, selectedDate)
    : weekDates;
  const subs = { tw: subSales, lw: subSalesWk2, ly: subSalesWk3 };
  const hours = {
    tw: hourlySales,
    lw: hourlySalesLastWeek,
    ly: hourlySalesLastYear,
  };
  const other = counterpart && {
    storeid: counterpart.storeid,
    storeNumber: counterpart.storeNumber,
  };
  const pair = {
    mine: applyStoreNumberToName(
      storeName,
      storeNumber,
      selection?.storeNumbersForId ?? [storeNumber],
    ),
    theirs: counterpart?.storeName ?? "",
  };

  /** The EVOH grid's items, as its filters leave them. */
  const inGrid = (rows: EvohRow[]) =>
    pickRows(filterEvoh(rows, evohView), evohView.pick);
  const evohFile = (rows: EvohRow[], pick: EvohPick, scope: string) =>
    evohCsv(slideOrder(rows, pick), {
      store: storeName,
      week: { from: twStart, to: twEnd },
      days: { from: movementStart(twEnd), to: twEnd },
      scope,
    });

  const start = () => {
    let evohRows: ReturnType<typeof evoh.read> | undefined;
    let topRows: ReturnType<typeof reads.topItems> | undefined;
    const readEvoh = () => (evohRows ??= evoh.read());
    const readTop = () => (topRows ??= reads.topItems());

    const csvOf = async (id: ExportDataset): Promise<string> => {
      const pick = evohPickOf(id);
      if (pick)
        return evohFile(
          pickRows(await readEvoh(), pick),
          pick,
          SLIDES.find((s) => s.pick === pick)?.label ?? "",
        );
      switch (id) {
        case "evoh-shown":
          return evohFile(inGrid(await readEvoh()), evohView.pick, scopeLabel(evohView));
        case "days":
          return dayByDayCsv(
            buildRecapDays(shown, days, rawSubs, rawHourly),
            days,
            rawSubs,
            rawHourly,
            await reads.dayMixes(shown),
          );
        case "exceptions":
          return exceptionsCsv(await reads.weekExceptions(), shown);
        case "itemssold": {
          // A day that can't be read is left out and named, not the whole file.
          const read = await readItemDays(itemsDates);
          const missing = read.filter((d) => d.failed);
          if (missing.length === read.length)
            throw new Error("No day could be read");
          if (missing.length)
            toast.warn(
              `Items sold is missing ${missing.map((d) => dayLabel(d.date)).join(", ")}: those days could not be read`,
            );
          const rows = mergeItems(
            read.map((d) => d.items),
            [],
          );
          return recapCsv(
            rows,
            sellsByWeight(rawSubs) || rows.some((r) => r.pounds > 0),
          );
        }
        case "subdept":
          return subDeptsCsv(subs, {
            threshold: subDeptThreshold ?? THRESHOLD,
            metric: gradingMetric,
          });
        case "subdeptdays":
          return buildSubDeptCsv(subs.tw, subs.lw, subs.ly);
        case "deptgrid":
          return buildDeptDayGridCsv(
            subs.tw,
            days.filter((d) => shown.includes(d.sale_date.split("T")[0])),
          );
        case "items":
          return buildItemsCsv(exportSubDeptItems ?? [], itemSevs);
        case "stores":
          return storesCsv(
            compareForView(
              stores ?? [],
              gradingMetric,
              itemThreshold ?? THRESHOLD,
              selectedDate,
            ).rows,
            { storeid: storeId, storeNumber },
            gradingMetric === "qty",
          );
        case "hours":
          return hoursCsv(hours, {
            threshold: hourlyThreshold ?? THRESHOLD,
            metric: gradingMetric,
          });
        case "hoursdays":
          return buildHourlyCsv(hours.tw, hours.lw, hours.ly);
        case "top200":
          return topItemsCsv(await readTop());
        case "topshare":
          return topShareCsv(await readTop());
        case "financials": {
          const fin = await financials.read();
          if (!fin) throw new Error("Could not read the financials");
          if (!fin.truncated) return buildFinancialsCsv(fin.data);
          // Said in the file too: a short one looks like a whole one.
          toast.warn("Financials hit the row cap, so the file is incomplete");
          return `${FINANCIALS_SHORT}\n${buildFinancialsCsv(fin.data)}`;
        }
      }
      if (!other) throw new Error("No store to compare with");
      if (id === "vs-subdept") {
        const theirs = matchWeeks(await reads.otherSubs(other), selectedDate, week);
        return subDeptsVsCsv(
          {
            mineTw: subs.tw,
            mineLw: subs.lw,
            mineLy: subs.ly,
            theirsTw: theirs.tw,
            theirsLw: theirs.lw,
            theirsLy: theirs.ly,
          },
          pair,
        );
      }
      if (id === "vs-hours")
        return hoursVsCsv(
          hours,
          matchWeeks(await reads.otherHours(other), selectedDate, week),
          pair,
        );
      const [mine, theirs] = await Promise.all([
        reads.weekTopItems(storeId),
        reads.weekTopItems(other.storeid),
      ]);
      return topItemsVsCsv(mine, theirs, pair);
    };

    /** One list, or a rejection when something it needs could not be read. */
    return async (id: ExportDataset, what: string): Promise<ExportFile> => {
      if (PANEL_LISTS.has(id) && panelRead !== "ready")
        throw new Error("This store's sales could not be read");
      const csv = await csvOf(id);
      if (id === "itemssold")
        return {
          what,
          dates: fileDateLabel(itemsDates[0], itemsDates[itemsDates.length - 1]),
          csv,
        };
      if (id === "financials")
        return { what, dates: fileDateLabel(financials.from, financials.to), csv };
      // EVOH and the two stores' Top 200 are always the week.
      const weekOnly = id.startsWith("evoh-") || id === "vs-top200";
      return { what, dates: weekOnly ? weekDates : dates, csv };
    };
  };

  return {
    start,
    dates,
    subs,
    hours,
    panelRead,
    evohRows: evoh.rows,
    evohShown:
      evoh.rows && isFiltered(evohView)
        ? { scope: scopeLabel(evohView), items: inGrid(evoh.rows).length }
        : null,
    mineName: pair.mine,
    otherName: counterpart ? counterpart.storeName : null,
  };
};
