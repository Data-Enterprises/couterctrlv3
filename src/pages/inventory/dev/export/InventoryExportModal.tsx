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
import ExportModalShell from "../../../../components-dev/modals/ExportModalShell";
import ExportModalHeader from "../../../../components-dev/modals/ExportModalHeader";
import PresetsPane from "./components/PresetsPane";
import CustomConfig from "./components/CustomConfig";
import PreviewPane from "./components/PreviewPane";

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
    <ExportModalShell
      onClose={onClose}
      storageKey={`export-modal:price-opt-${pageSlug}:v1`}
      mode={ex.mode}
    >
      <ExportModalHeader
        subtitle={`${storeName} · ${dateLabel}`}
        mode={ex.mode}
        onMode={ex.setMode}
        onClose={onClose}
      />

      {ex.mode === "presets" ? (
        <PresetsPane
          presets={ex.presets}
          available={ex.available}
          source={ex.source}
          onSource={ex.setSource}
          canDownload={ex.canDownload}
          onDownload={ex.handleDownload}
        />
      ) : (
        <div className="grid grid-cols-[220px_minmax(0,1fr)] overflow-y-auto thin-scrollbar">
          <CustomConfig
            presets={ex.presets}
            available={ex.available}
            source={ex.source}
            onSource={ex.setSource}
            picked={ex.picked[ex.source]}
            onToggleCol={ex.toggleCol}
            groupNoun={groupNoun}
          />
          <PreviewPane
            columns={ex.activeCols}
            rows={ex.rows}
            groupNoun={groupNoun}
            canDownload={ex.canDownload}
            onCancel={onClose}
            onDownload={ex.handleDownload}
          />
        </div>
      )}
    </ExportModalShell>
  );
};

export default InventoryExportModal;
