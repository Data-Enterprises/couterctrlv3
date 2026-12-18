// Hooks
import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { useAppDispatch } from "../../../../../../hooks";
import { useSalesCtx } from "../../../hooks";

// Redux
import {
  setExportSubDeptName,
  setExportSubDeptItems,
} from "../../../../../../features/dev/devSalesLedgerSlice";

// Utils
import { itemSeverity } from "../../../../../../utils/itemGrading";
import { getCta, isNarrowed, listItems, listLabel, nextItemSort, pickItems, sameFilter, sortItems, upcsOf } from "../utils";
import { LIST_SKELETONS } from "../../utils";

// Interfaces
import type { SevFilter } from "../../../utils/index";
import type { Coverage } from "../../../utils/ledgerUtils";
import type { DeptRow, ItemMenu, ItemSortColumn, ItemSortState, ListFilter } from "../interfaces";

// Components
import UpcContextMenu from "../../../../../../components-dev/UpcContextMenu";
import SkeletonRows from "../../../../../../components-dev/skeleton/SkeletonRows";
import InsightToggle from "../../../components/InsightToggle";
import PeriodKpis from "../../../components/PeriodKpis";
import ItemsToolbar from "./ItemsToolbar";
import ItemsTable from "./ItemsTable";
import ListActions from "./ListActions";
import CompareSlideOver from "../compare/CompareSlideOver";

interface SubDeptDetailPanelProps {
  /** The open sub department, or null when none is picked. */
  selected: DeptRow | null;
  coverage: Coverage;
  threshold: number;
  itemsLoading: boolean;
  twDateLabel: string;
  lwDateLabel: string;
  lyDateLabel: string;
  ctaOpen: boolean;
  setCtaOpen: Dispatch<SetStateAction<boolean>>;
  itemSevFilter: SevFilter;
  setItemSevFilter: (v: SevFilter) => void;
  itemTextFilter: string;
  setItemTextFilter: (v: string) => void;
  itemActiveFilter: string;
  setItemActiveFilter: (v: string) => void;
  itemSort: ItemSortState;
  setItemSort: Dispatch<SetStateAction<ItemSortState>>;
}

/**
 * The right panel: the open sub department's insight, its three figures and
 * its items. Stays mounted while the tab is open, so the item filters and sort
 * survive picking another sub department.
 */
const SubDeptDetailPanel = ({
  selected,
  coverage,
  threshold,
  itemsLoading,
  twDateLabel,
  lwDateLabel,
  lyDateLabel,
  ctaOpen,
  setCtaOpen,
  itemSevFilter,
  setItemSevFilter,
  itemTextFilter,
  setItemTextFilter,
  itemActiveFilter,
  setItemActiveFilter,
  itemSort,
  setItemSort,
}: SubDeptDetailPanelProps) => {
  const dispatch = useAppDispatch();
  const {
    gradingMetric,
    itemThreshold: rawItemThreshold,
    selectedSubDeptKey: selectedKey,
    selectedSubDeptItems: items,
    inactiveSubDeptItems: inactiveItems,
  } = useSalesCtx();

  // A cleared threshold box keeps grading on the last valid amount, so rows do
  // not move until a new number is typed.
  const itemThresholdRef = useRef<number>(rawItemThreshold ?? 9);
  if (rawItemThreshold != null) itemThresholdRef.current = rawItemThreshold;
  const itemThreshold = itemThresholdRef.current;

  const [ctxMenu, setCtxMenu] = useState<ItemMenu>(null);
  // The list kept as A to compare against, and the compare panel's open flag.
  // Both go with the department: another one starts clean.
  const [pinned, setPinned] = useState<ListFilter | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  // The item open under its row, which goes with the department too.
  const [openItem, setOpenItem] = useState<string | null>(null);

  useEffect(() => {
    setPinned(null);
    setCompareOpen(false);
    setOpenItem(null);
  }, [selectedKey]);

  // Active and inactive graded once each, so A and the list can pick their own.
  const gradedActive = useMemo(
    () => items.map((item) => ({ ...item, sev: itemSeverity(item, itemThreshold, gradingMetric, coverage) })),
    [items, itemThreshold, gradingMetric, coverage],
  );
  const gradedInactive = useMemo(
    () => inactiveItems.map((item) => ({ ...item, sev: itemSeverity(item, itemThreshold, gradingMetric, coverage) })),
    [inactiveItems, itemThreshold, gradingMetric, coverage],
  );

  const itemsWithSev = useMemo(
    () => pickItems(gradedActive, gradedInactive, itemActiveFilter),
    [gradedActive, gradedInactive, itemActiveFilter],
  );

  useEffect(() => {
    dispatch(setExportSubDeptName(selected?.desc ?? ""));
    dispatch(setExportSubDeptItems(selected ? itemsWithSev : []));
  }, [itemsWithSev, selectedKey]);

  const counts = {
    critical: itemsWithSev.filter((i) => i.sev === "critical").length,
    watch: itemsWithSev.filter((i) => i.sev === "watch").length,
    healthy: itemsWithSev.filter((i) => i.sev === "healthy").length,
  };

  // Independent of the active chip, so the menu's "copy critical/watch/healthy"
  // always means the same thing.
  const allUpcs = useMemo(() => upcsOf(itemsWithSev), [itemsWithSev]);
  const severityUpcs = useMemo(
    () => ({
      critical: upcsOf(itemsWithSev.filter((i) => i.sev === "critical")),
      watch: upcsOf(itemsWithSev.filter((i) => i.sev === "watch")),
      healthy: upcsOf(itemsWithSev.filter((i) => i.sev === "healthy")),
    }),
    [itemsWithSev],
  );

  const current: ListFilter = { sev: itemSevFilter, text: itemTextFilter, active: itemActiveFilter };
  const textFilteredItems = listItems(gradedActive, gradedInactive, current);
  const sortedItems = sortItems(textFilteredItems, itemSort);
  const narrowed = isNarrowed(itemSevFilter, itemTextFilter, itemActiveFilter);
  const shownUpcs = upcsOf(sortedItems);
  const pinnedItems = pinned ? listItems(gradedActive, gradedInactive, pinned) : [];

  const cta = selected ? getCta(selected, coverage, threshold, gradingMetric) : null;

  return (
    <div className="flex flex-col flex-1 min-w-0">
      {selected && cta && (
        <InsightToggle
          name={selected.desc}
          cta={cta}
          open={ctaOpen}
          onToggle={() => setCtaOpen((v) => !v)}
        />
      )}

      {selected ? (
        <div className="flex flex-col flex-1 overflow-hidden">
          <PeriodKpis
            row={selected}
            coverage={coverage}
            threshold={threshold}
            twDateLabel={twDateLabel}
            lwDateLabel={lwDateLabel}
            lyDateLabel={lyDateLabel}
          />

          <div
            className="flex flex-col flex-1 overflow-hidden border-b border-line_hair leading-snug"
            onContextMenu={(e) => {
              e.preventDefault();
              setCtxMenu({ x: e.clientX, y: e.clientY, upc: "" });
            }}
          >
            <ItemsToolbar
              sevFilter={itemSevFilter}
              onSevFilter={setItemSevFilter}
              counts={counts}
              text={itemTextFilter}
              onText={setItemTextFilter}
              activeFilter={itemActiveFilter}
              onActiveFilter={setItemActiveFilter}
            />
            {(narrowed || pinned) && (
              <ListActions
                shownUpcs={shownUpcs}
                pinned={pinned && { label: listLabel(pinned), count: pinnedItems.length }}
                canCompare={!!pinned && !sameFilter(pinned, current)}
                onPin={() => setPinned(current)}
                onUnpin={() => {
                  setPinned(null);
                  setCompareOpen(false);
                }}
                onCompare={() => setCompareOpen(true)}
              />
            )}

            {itemsLoading ? (
              <SkeletonRows label="Loading items" rows={10} {...LIST_SKELETONS.items} />
            ) : textFilteredItems.length === 0 ? (
              <div className="px-4 py-3 text-[11px] text-content">No data</div>
            ) : (
              <ItemsTable
                items={sortedItems}
                sort={itemSort}
                onSort={(column: ItemSortColumn) =>
                  setItemSort((prev) => nextItemSort(prev, column))
                }
                onItemMenu={(e, upc) => setCtxMenu({ x: e.clientX, y: e.clientY, upc })}
                openItem={openItem}
                onToggleItem={(code) => setOpenItem((prev) => (prev === code ? null : code))}
              />
            )}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center h-full text-[12px] text-content">
          Select a sub department
        </div>
      )}

      {/* Nothing between here and StoreDetailPopup's tab area is positioned, so
          the drawer covers the report tabs and their content. */}
      {selected && pinned && (
        <CompareSlideOver
          open={compareOpen}
          onClose={() => setCompareOpen(false)}
          deptName={selected.desc}
          a={{ filter: pinned, items: pinnedItems }}
          b={{ filter: current, items: textFilteredItems }}
          twDateLabel={twDateLabel}
        />
      )}

      {ctxMenu && (
        <UpcContextMenu
          x={ctxMenu.x}
          y={ctxMenu.y}
          upc={ctxMenu.upc}
          allUpcs={allUpcs}
          shownUpcs={narrowed ? shownUpcs : undefined}
          severityUpcs={severityUpcs}
          onClose={() => setCtxMenu(null)}
        />
      )}
    </div>
  );
};

export default SubDeptDetailPanel;
