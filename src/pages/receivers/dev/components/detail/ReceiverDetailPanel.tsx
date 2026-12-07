// Hooks
import { useState } from "react";
import { useReceiversState } from "../../hooks";

// Components
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";
import ReceiversExportModal from "../modal/ReceiversExportModal";
import DetailNavyHeader from "./components/DetailNavyHeader";
import DetailTable from "./components/detailTable/DetailTable";
import NoReceiver from "./components/NoReceiver";
import DetailKpiStrip from "./components/DetailKpiStrip";

/** The right-hand receiver detail panel: header, then an empty state, its rows as a skeleton while they load, or the totals strip and line-item table.
 *  Also opens the CSV export modal for the selected receiver. */
const ReceiverDetailPanel = () => {
  const [exportOpen, setExportOpen] = useState(false);
  const state = useReceiversState();

  const selectedReceiver = state.selectedInvoice
    ? (state.list.find(
        (r) => r.invoiceid.toString() === state.selectedInvoice,
      ) ?? null)
    : null;

  const totals = state.totals[0] ?? null;

  return (
    <div className="cc-panel shadow-lg" style={{ flex: 1, minWidth: 0 }}>
      {exportOpen && selectedReceiver && (
        <ReceiversExportModal
          onClose={() => setExportOpen(false)}
          vendorName={selectedReceiver.vendor_name}
          invoiceId={selectedReceiver.invoiceid}
          referenceNumber={selectedReceiver.reference_number}
          details={state.details}
          totals={totals}
        />
      )}
      <DetailNavyHeader setExportOpen={() => setExportOpen(true)} />

      {/* Empty — no receiver selected */}
      {!selectedReceiver ? <NoReceiver /> : null}

      {/* Loading details */}
      {selectedReceiver && state.isFetchingDetails && (
        <SkeletonRows label="Loading details" rows={10} figures={4} />
      )}

      {/* Line items */}
      {selectedReceiver && !state.isFetchingDetails && (
        <>
          <DetailKpiStrip />
          <DetailTable />
        </>
      )}
    </div>
  );
};

export default ReceiverDetailPanel;
