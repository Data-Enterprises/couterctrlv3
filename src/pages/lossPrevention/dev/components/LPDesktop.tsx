// Hooks
import { useState } from "react";
import { useLossPreventionCtx } from "../hooks";
import { useLPDesktop } from "../hooks/desktop";
import { useStoreSignals, useTypeTotals } from "../hooks/totals";

// Components
import EmptyPrompt from "../../../../components-dev/EmptyPrompt";
import LoadingIndicator from "../../../../components-dev/loading/LoadingIndicator";
import SearchCard from "../../../../components-dev/SearchCard";
import SearchPopup from "../../../../components-dev/SearchPopup";
import GroupSharePanel from "../group/GroupSharePanel";
import StoreLedger from "../ledger/StoreLedger";
import LPTransactionPanel from "../transactions/LPTransactionPanel";

interface LPDesktopProps {
  getSaleTypes: () => void;
}

/** The desktop Loss Prevention page: the search card until exception types load, then the
 *  graded store list on the left, and on the right the group's share of exceptions or the
 *  picked store's cashiers and transactions. */
const LPDesktop = ({ getSaleTypes }: LPDesktopProps) => {
  const cashier = useLossPreventionCtx();
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const { handleSaleTypeSelect, handleLedgerSelect, handleTransactionClick, handleShowAll } = useLPDesktop();
  useTypeTotals();
  const { rows } = useStoreSignals();

  // Checked before the entry card, matching Sales / Sub Dept Margins / Coupon
  // Sales: the Performance pages drop the card entirely for a full-page
  // indicator while their first fetch runs. On failure loadingSaleTypes goes
  // false with saleTypes still empty, so this falls straight back to the card.
  if (cashier.loadingSaleTypes) {
    return (
      <div className="w-full h-[calc(100vh-3rem)] relative">
        <LoadingIndicator message="Loading exception types..." />
      </div>
    );
  }

  if (!cashier.saleTypes.length) {
    return (
      <div className="h-[calc(100vh-3rem)] overflow-hidden flex items-center justify-center bg-bkg">
        <div className="w-full max-w-sm mx-4">
          <SearchCard
            title="Loss Prevention"
            description="Select a store and date to find exception activity."
            buttonLabel="Load exceptions"
            singleDate={true}
            onSearch={getSaleTypes}
            loading={cashier.loadingSaleTypes}
            loadingMessage="Finding exception types..."
            notice={
              cashier.noSaleTypesFound
                ? "No sale types came back for this search."
                : undefined
            }
          />
        </div>
      </div>
    );
  }

  if (cashier.loadingTypeTotals && !cashier.typeTotals) {
    return (
      <div className="w-full h-[calc(100vh-3rem)] relative">
        <LoadingIndicator message="Loading exception totals..." />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3rem)] overflow-hidden p-4 flex gap-4">
      <StoreLedger
        onStoreSelect={handleLedgerSelect}
        onOpenSearch={() => setSearchModalOpen(true)}
        onPickType={handleSaleTypeSelect}
      />
      {cashier.selectedStoreId ? (
        <LPTransactionPanel onTransactionClick={handleTransactionClick} onShowAll={handleShowAll} />
      ) : (
        <div className="flex-1 min-w-0 shadow-lg" style={{ flexBasis: "52%" }}>
          {rows.length > 1 ? (
            <GroupSharePanel onOpenStore={handleLedgerSelect} />
          ) : (
            <EmptyPrompt title="No store selected" description="Select a store from the list to view its weekly report" />
          )}
        </div>
      )}
      {searchModalOpen && (
        <SearchPopup onClose={() => setSearchModalOpen(false)}>
          <SearchCard
            title="Loss Prevention"
            description="Select a store and date to find exception activity."
            buttonLabel="Load exceptions"
            singleDate={true}
            onSearch={() => {
              setSearchModalOpen(false);
              getSaleTypes();
            }}
            loading={false}
          />
        </SearchPopup>
      )}
    </div>
  );
};

export default LPDesktop;
