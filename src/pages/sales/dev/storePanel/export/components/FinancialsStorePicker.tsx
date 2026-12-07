// Interfaces
import type { Dispatch, SetStateAction } from "react";

// Components
import OptionChips from "../../../../../../components-dev/export/OptionChips";
import PickList from "../../../../../../components-dev/export/PickList";

interface FinancialsStorePickerProps {
  /** Every store the ledger returned. */
  stores: { storeid: number; store_number: string; store_name: string }[];
  /** The store this popup is about: "Just this store". */
  storeId: number;
  ticked: Set<number>;
  setTicked: Dispatch<SetStateAction<Set<number>>>;
}

/** The stores Financials covers on a group search: this one, all of them, or the ones ticked. */
const FinancialsStorePicker = ({ stores, storeId, ticked, setTicked }: FinancialsStorePickerProps) => {
  const all = stores.every((s) => ticked.has(s.storeid));
  const justThis = ticked.size === 1 && ticked.has(storeId);

  return (
    <>
      <OptionChips
        label="Stores"
        chips={[
          { id: "this", label: "Just this store" },
          { id: "all", label: `All ${stores.length} stores` },
        ]}
        on={(id) => (id === "this" ? justThis : all)}
        onPick={(id) => setTicked(new Set(id === "this" ? [storeId] : stores.map((s) => s.storeid)))}
      />
      <PickList
        title={`${ticked.size} of ${stores.length} stores`}
        scroll
        options={stores.map((s) => ({ key: String(s.storeid), label: s.store_name }))}
        on={(id) => ticked.has(Number(id))}
        onPick={(id) =>
          setTicked((prev) => {
            const n = new Set(prev);
            n.has(Number(id)) ? n.delete(Number(id)) : n.add(Number(id));
            return n;
          })
        }
      />
    </>
  );
};

export default FinancialsStorePicker;
