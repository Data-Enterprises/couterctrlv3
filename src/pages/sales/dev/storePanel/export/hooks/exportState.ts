// Hooks
import { useEffect, useRef, useState } from "react";
import { useToast } from "../../../../../../components/toasts/hooks/useToast";
import { useSalesCtx } from "../../../hooks";
import { useCustomExport } from ".";
import { useExportFiles } from "./files";
import { useFinancialsPick } from "./financials";

// Utils
import {
  customSummary,
  datasetSummary,
  withAll,
} from "../../../../../../components-dev/export/utils";
import { downloadCsv, rowsToCsv } from "../../../../../../utils/csvExport";
import { exportFileName } from "../../utils/files";
import { FILE_GAP_MS, oneFile } from "../utils/index";
import { exportGroups, listName, PANEL_LISTS } from "../utils/presets";
import { MAX_EXPORT_DAYS, datesBetween } from "../utils/recapRange";

// Interfaces
import type { ExportMode } from "../../../../../../components-dev/export/interfaces";
import type {
  ExportDataset,
  ExportFile,
  ItemSev,
  SalesExportProps,
} from "../interfaces/index";

/**
 * The Sales export window's state: the lists ticked (with Items sold's dates,
 * the sub dept items' grades and Financials' picks), whether they go in one
 * file, the Custom builder, and both downloads.
 */
export const useSalesExport = (props: SalesExportProps) => {
  const { onClose, storeName, storeId, startDate, endDate, group, stores } = props;
  const {
    exportSubDeptItems,
    exportSubDeptName,
    // The day picked in the day cards, if any: Items sold starts on it.
    selectedDate,
    tab,
  } = useSalesCtx();
  const toast = useToast();
  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<ExportDataset>>(new Set());
  const [consolidate, setConsolidate] = useState<boolean>(false);
  const [itemSevs, setItemSevs] = useState<Set<ItemSev>>(new Set());
  const [fetching, setFetching] = useState<boolean>(false);
  const [itemsFrom, setItemsFrom] = useState<string>(selectedDate ?? startDate);
  const [itemsTo, setItemsTo] = useState<string>(selectedDate ?? endDate);
  // Closing the window drops whatever is still being read.
  const open = useRef<boolean>(true);
  useEffect(() => {
    open.current = true;
    return () => {
      open.current = false;
    };
  }, []);

  const financials = useFinancialsPick({
    storeId,
    startDate,
    endDate,
    group,
    stores,
  });
  const itemsDates = datesBetween(itemsFrom, itemsTo);
  const files = useExportFiles(props, {
    itemsDates,
    itemSevs,
    financials: {
      from: financials.finFrom,
      to: financials.finTo,
      read: financials.fetchFinancials,
    },
  });
  // Lives here, not in Custom mode, so its picks survive a switch to Presets
  // and back.
  const custom = useCustomExport(files.subs, files.hours);

  const groups = exportGroups({
    storeName: files.mineName,
    otherName: files.otherName,
    hasGroup: !!stores && stores.length > 1,
    deptName: exportSubDeptItems?.length ? (exportSubDeptName ?? "") : null,
    evoh: files.evohRows,
    evohShown: files.evohShown,
  });
  // With a second store chosen these tabs show the two side by side, and those
  // lists are the first group.
  const sideBySide =
    files.otherName !== null && ["subdept", "hourly", "topitems"].includes(tab);
  const openAt = groups.find((g) => g.tab === (sideBySide ? null : tab))?.title;

  // The grades only filter: they never tick or untick the items.
  const toggleItemSev = (sev: ItemSev) =>
    setItemSevs((prev) => withAll(prev, [sev], !prev.has(sev)));

  // Ticking the items starts on every grade unless some are picked.
  const pickPresets = (ids: ExportDataset[], on: boolean) => {
    if (on && ids.includes("items") && itemSevs.size === 0)
      setItemSevs(new Set(["critical", "watch", "healthy"]));
    setSelected((prev) => withAll(prev, ids, on));
  };

  // What will download: the sub dept's items with no grade left are not.
  const chosen = groups
    .flatMap((g) => g.presets)
    .filter(
      (p) => selected.has(p.id) && (p.id !== "items" || itemSevs.size > 0),
    );

  const handlePresetDownload = async () => {
    setFetching(true);
    const make = files.start();
    const made: ExportFile[] = [];
    const failed: string[] = [];
    // One at a time, so a list can use what the one before it read.
    for (const p of chosen) {
      try {
        made.push(await make(p.id, listName(p)));
      } catch {
        failed.push(listName(p));
      }
      if (!open.current) return;
    }
    if (failed.length)
      toast.error(`Left out, could not be read: ${failed.join(", ")}`);
    if (consolidate && made.length > 1) {
      const spans = new Set(made.map((f) => f.dates));
      downloadCsv(
        oneFile(made),
        exportFileName(
          storeName,
          "Sales",
          spans.size === 1 ? made[0].dates : files.dates,
        ),
      );
    } else {
      for (const [i, f] of made.entries()) {
        // Sent all at once, a browser can keep only the last.
        if (i) await new Promise((next) => setTimeout(next, FILE_GAP_MS));
        downloadCsv(f.csv, exportFileName(storeName, f.what, f.dates));
      }
    }
    setFetching(false);
    if (made.length) onClose();
  };

  const handleCustomDownload = () => {
    const { columns, aggRows } = custom;
    if (!columns.length || !aggRows.length) return;
    downloadCsv(
      rowsToCsv(
        columns.map((c) => c.label),
        aggRows.map((r) => columns.map((c) => r[c.key] ?? "")),
      ),
      exportFileName(storeName, "Custom", files.dates),
    );
    onClose();
  };

  /** What is still needed before this can download, if anything. */
  const missingOf = () => {
    const panel =
      mode === "custom" || chosen.some((p) => PANEL_LISTS.has(p.id));
    if (panel && files.panelRead === "loading")
      return "Still reading this store's sales";
    if (mode === "custom")
      return files.panelRead === "error"
        ? "Could not read this store's sales"
        : null;
    if (selected.has("itemssold") && !itemsDates.length)
      return "Items sold needs its dates";
    if (selected.has("itemssold") && itemsDates.length > MAX_EXPORT_DAYS)
      return `Items sold takes ${MAX_EXPORT_DAYS} days or fewer`;
    // With no store ticked it would fall back to the one store, which is not
    // what an empty list means.
    if (
      selected.has("financials") &&
      financials.canFilterStores &&
      !financials.finTicked.length
    )
      return "Financials needs at least one store";
    return null;
  };
  const missing = missingOf();
  const ready =
    mode === "custom"
      ? custom.columns.length > 0 && custom.aggRows.length > 0
      : chosen.length > 0;

  return {
    mode,
    setMode,
    /** What is being exported: the week, or the picked day. */
    dates: files.dates,
    groups,
    openAt,
    selected,
    pickPresets,
    itemSevs,
    toggleItemSev,
    consolidate,
    setConsolidate,
    canConsolidate: mode === "presets" && !missing && chosen.length > 1,
    fetching,
    itemsFrom,
    setItemsFrom,
    itemsTo,
    setItemsTo,
    financials,
    custom,
    summary:
      missing ??
      (mode === "custom"
        ? customSummary(custom.columns.length, custom.aggRows.length)
        : datasetSummary(
            chosen.map((p) => p.label),
            !consolidate,
          )),
    canDownload: ready && !missing && !fetching,
    download: mode === "custom" ? handleCustomDownload : handlePresetDownload,
  };
};
