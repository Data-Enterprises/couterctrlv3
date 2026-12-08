// Hooks
import { useMemo, useState } from "react";
import { useForecastCtx } from "../../hooks";

// Utils
import {
  customSummary,
  datasetSummary,
  withAll,
} from "../../../../../components-dev/export/utils";
import { exportData } from "../../../../../utils/export";
import { rankRows, TIER_LABEL } from "../../utils/forecastRanking";
import { cell, COLS, NOT_FOUND_HEADERS, withRank } from "../utils";

// Interfaces
import type {
  ExportMode,
  OptionChip,
  PickOption,
} from "../../../../../components-dev/export/interfaces";
import type { ColKey, PresetId } from "../interfaces";
import type { Tier } from "../../interfaces";
import type { ForecastOutlierRow } from "../../../../../features/dev/devForecastDevSlice";

/**
 * The export's choices and what they make: the mode, the tiers in scope, the
 * presets ticked, the Custom rows and columns, and the downloads.
 */
export const useForecastExport = (onClose: () => void) => {
  const { rowData, checkedUpcs, notFoundUpcs, adListRows, tierFilter, search } =
    useForecastCtx();
  const singleDate = search.singleDate;

  const [mode, setMode] = useState<ExportMode>("presets");
  const [selected, setSelected] = useState<Set<PresetId>>(
    () => new Set<PresetId>(["selected"]),
  );
  const [cols, setCols] = useState<Set<ColKey>>(
    () => new Set(COLS.map((c) => c.key)),
  );
  const [customScope, setCustomScope] = useState<"selected" | "all">(
    "selected",
  );
  /** Seeded from the grid, then editable here — the download should match what
   *  you were looking at, without being locked to it. */
  const [tiers, setTiers] = useState<Tier[]>(tierFilter);

  const toggleTier = (tier: Tier) =>
    setTiers((prev) =>
      prev.includes(tier) ? prev.filter((x) => x !== tier) : [...prev, tier],
    );

  const ticked = useMemo(
    () => rowData.filter((r) => checkedUpcs.includes(r.upc)),
    [rowData, checkedUpcs],
  );

  /** Ranked over the ticked set, exactly as the grid does, so a tier means the
   *  same thing in both places. */
  const ranks = useMemo(() => rankRows(ticked), [ticked]);

  const inTier = useMemo(
    () => (row: ForecastOutlierRow) => {
      if (tiers.length === 0) return true;
      const tier = ranks.get(row.upc)?.tier;
      return tier ? tiers.includes(tier) : false;
    },
    [ranks, tiers],
  );

  const selectedRows = useMemo(
    () => withRank(ticked.filter(inTier), ranks),
    [ticked, inTier, ranks],
  );

  const allRows = useMemo(() => {
    // Ranked over everything, not over the ticked subset — "All items" is a
    // different population, so a row's band can legitimately differ here.
    const allRanks = rankRows(rowData);
    const inScope =
      tiers.length === 0
        ? rowData
        : rowData.filter((r) => {
            const tier = allRanks.get(r.upc)?.tier;
            return tier ? tiers.includes(tier) : false;
          });
    return withRank(inScope, allRanks);
  }, [rowData, tiers]);

  const tierChips = useMemo<OptionChip<Tier>[]>(() => {
    const counts: Record<Tier, number> = { A: 0, B: 0, C: 0 };
    for (const entry of ranks.values()) counts[entry.tier] += 1;
    return (["A", "B", "C"] as const).map((t) => ({
      id: t,
      label: TIER_LABEL[t],
      count: counts[t],
    }));
  }, [ranks]);

  const togglePreset = (id: PresetId) =>
    setSelected((prev) => withAll(prev, [id], !prev.has(id)));

  const toggleCol = (key: ColKey) =>
    setCols((prev) => withAll(prev, [key], !prev.has(key)));

  const toggleAllCols = (on: boolean) =>
    setCols(new Set(on ? COLS.map((c) => c.key) : []));

  const activeCols = COLS.filter((c) => cols.has(c.key));
  const customRows = customScope === "selected" ? selectedRows : allRows;
  // The preview prints each cell as the item panel does.
  const previewRows = customRows.map((r) =>
    Object.fromEntries(activeCols.map((c) => [c.key, cell(r, c.key)])),
  );
  const scopes: PickOption<"selected" | "all">[] = [
    {
      key: "selected",
      label: "Ticked in the item panel",
      note: selectedRows.length.toLocaleString(),
    },
    { key: "all", label: "All items", note: allRows.length.toLocaleString() },
  ];
  const stamp = singleDate.replace(/\//g, "-");
  const allHeaders = COLS.map((c) => ({ headerName: c.label, field: c.key }));

  const presetDatasets: {
    id: PresetId;
    label: string;
    description: string;
    note?: string;
    disabled: boolean;
  }[] = [
    {
      id: "selected",
      label: "Selected items",
      description: "One row per item ticked in the panel",
      note: `${selectedRows.length.toLocaleString()} rows`,
      disabled: selectedRows.length === 0,
    },
    {
      id: "all",
      label: "All items",
      description: "Everything the search returned",
      note: `${allRows.length.toLocaleString()} rows`,
      disabled: allRows.length === 0,
    },
    {
      id: "notFound",
      label: "No sales history",
      description:
        notFoundUpcs.length > 0
          ? "UPCs the stores returned nothing for"
          : "Every UPC came back with history",
      note: notFoundUpcs.length
        ? `${notFoundUpcs.length.toLocaleString()} rows`
        : undefined,
      disabled: notFoundUpcs.length === 0,
    },
  ];
  // What will download: a ticked preset the tiers have emptied is left out.
  const chosen = presetDatasets.filter((p) => !p.disabled && selected.has(p.id));

  const handlePresetDownload = () => {
    const saving = new Set(chosen.map((p) => p.id));
    if (saving.has("selected"))
      exportData(selectedRows, allHeaders, `forecast_selected_${stamp}.csv`);
    if (saving.has("all"))
      exportData(allRows, allHeaders, `forecast_all_${stamp}.csv`);
    if (saving.has("notFound"))
      exportData(
        notFoundUpcs.map((upc) => ({
          upc,
          pageName: adListRows[upc]?.pageName ?? "",
          featureDescription: adListRows[upc]?.featureDescription ?? "",
          featureNotes: adListRows[upc]?.featureNotes ?? "",
        })),
        NOT_FOUND_HEADERS,
        `forecast_no_history_${stamp}.csv`,
      );
    onClose();
  };

  const handleCustomDownload = () => {
    exportData(
      customRows,
      activeCols.map((c) => ({ headerName: c.label, field: c.key })),
      `forecast_custom_${stamp}.csv`,
    );
    onClose();
  };

  return {
    mode,
    setMode,
    selected,
    togglePreset,
    cols,
    toggleCol,
    toggleAllCols,
    scopes,
    customScope,
    setCustomScope,
    tiers,
    toggleTier,
    tierChips,
    presetDatasets,
    activeCols,
    customRows,
    previewRows,
    summary:
      mode === "custom"
        ? customSummary(activeCols.length, customRows.length)
        : datasetSummary(
            chosen.map((p) => p.label),
            true,
          ),
    canDownload:
      mode === "custom"
        ? activeCols.length > 0 && customRows.length > 0
        : chosen.length > 0,
    download: mode === "custom" ? handleCustomDownload : handlePresetDownload,
  };
};
