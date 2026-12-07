// Hooks
import { useInventoryExport } from "./hooks";

// Interfaces
import type { ItemGroup } from "./interfaces";
import type {
  TreeGroup,
  InvoiceCostState,
  ProductSummary,
} from "../interfaces";
import type { ServerPricePoint } from "../../../../api/pricePoints";
import type { TransactionListItem } from "../../../../interfaces";

// Components
import CustomPanes from "../../../../components-dev/export/CustomPanes";
import ExportGroup from "../../../../components-dev/export/ExportGroup";
import ExportWindow from "../../../../components-dev/export/ExportWindow";
import PickList from "../../../../components-dev/export/PickList";
import PresetOption from "../../../../components-dev/export/PresetOption";

interface InventoryExportModalProps {
  onClose: () => void;
  /** "Department" or "Vendor" — the noun this page groups by. */
  groupNoun: string;
  /** Filename fragment: "sub-department" or "vendor". */
  pageSlug: string;
  storeName: string;
  dateLabel: string;
  groups: TreeGroup[];
  itemGroups: ItemGroup[];
  /** The item on screen, whose registers have been read. */
  selected: ProductSummary | null;
  /** The server's price table for `selected`. Empty while loading, or when
   *  the fetch belongs to a previously-clicked item. */
  prices: ServerPricePoint[];
  /** Register lines for `selected`, read once a price has been opened on the
   *  page; empty until then. */
  lines: TransactionListItem[];
  /** The invoice cost lookup for `selected`, so the file holds its prices
   *  against the same cost as the screen. */
  invoice: InvoiceCostState;
}

/**
 * CSV export for both Price Opt pages. The four sources stay separate sheets
 * (a group, an item, a price, a receipt): joined, an item's totals would repeat
 * down its transactions. Price points and transactions cover the selected item
 * only, and the captions say so.
 */
const InventoryExportModal = ({
  onClose,
  groupNoun,
  pageSlug,
  storeName,
  dateLabel,
  groups,
  itemGroups,
  selected,
  prices,
  lines,
  invoice,
}: InventoryExportModalProps) => {
  const ex = useInventoryExport({
    onClose,
    groupNoun,
    pageSlug,
    groups,
    itemGroups,
    selected,
    prices,
    lines,
    invoice,
  });

  return (
    <ExportWindow
      subtitle={`${storeName} | ${dateLabel}`}
      onClose={onClose}
      mode={ex.mode}
      onMode={ex.setMode}
      summary={ex.summary}
      disabled={!ex.canDownload}
      onDownload={ex.handleDownload}
    >
      {ex.mode === "presets" ? (
        <ExportGroup title="Pick one">
          {ex.presets.map((p) => (
            <PresetOption
              key={p.source}
              radio
              label={p.title}
              description={p.caption}
              note={p.note}
              disabled={!ex.available[p.source]}
              checked={ex.source === p.source}
              onToggle={() => ex.setSource(p.source)}
            />
          ))}
        </ExportGroup>
      ) : (
        <CustomPanes columns={ex.columns} rows={ex.rows} empty="Pick at least one column to see a preview.">
          <PickList
            title="Data source"
            radio
            options={ex.presets.map((p) => ({ key: p.source, label: p.title, disabled: !ex.available[p.source] }))}
            on={(s) => ex.source === s}
            onPick={ex.setSource}
          />
          <PickList
            title="Columns"
            options={ex.columnOptions}
            on={(k) => ex.picked[ex.source].has(k)}
            onPick={ex.toggleCol}
            onAll={ex.toggleAllCols}
          />
        </CustomPanes>
      )}
    </ExportWindow>
  );
};

export default InventoryExportModal;
