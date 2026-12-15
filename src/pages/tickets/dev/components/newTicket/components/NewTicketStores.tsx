// Interfaces
import type { TicketStoreOption } from "../../../../../../api/tickets";

// Components
import StoreChecklist from "../../StoreChecklist";

interface NewTicketStoresProps {
  /** Their one store, named instead of asked. */
  onlyStore: TicketStoreOption | null;
  /** The stores offered; null while they load. */
  listed: TicketStoreOption[] | null;
  /** How many stores are theirs in all. */
  total: number;
  picked: number[];
  setPicked: (next: number[]) => void;
  notAbout: boolean;
  setNotAbout: (next: boolean) => void;
  loadError: string | null;
  onShowAll: () => void;
  /** Filed from an access page: say which store to tick. */
  accessPage: boolean;
}

/** Which stores a new ticket is about: their one store named, or the checklist. */
const NewTicketStores = ({
  onlyStore,
  listed,
  total,
  picked,
  setPicked,
  notAbout,
  setNotAbout,
  loadError,
  onShowAll,
  accessPage,
}: NewTicketStoresProps) =>
  onlyStore ? (
    <p className="m-0 text-[12.5px] text-content/95">
      About{" "}
      <span className="font-medium text-content">{onlyStore.store_name}</span>,
      your store.
    </p>
  ) : (
    <StoreChecklist
      options={listed}
      picked={picked}
      onPicked={setPicked}
      notAbout={notAbout}
      onNotAbout={setNotAbout}
      searchable={total > 12}
      loadError={loadError}
      extra={
        <>
          {listed && listed.length < total && (
            <button
              type="button"
              onClick={onShowAll}
              className="self-start text-[11.5px] font-medium text-brand_navy_hover underline underline-offset-2"
            >
              Showing the stores in this group. Show all {total} of yours
            </button>
          )}
          {accessPage && (
            <span className="text-[11.5px] text-content/95">
              About someone&apos;s access? Tick the store they work at, so its
              manager sees this too.
            </span>
          )}
        </>
      }
    />
  );

export default NewTicketStores;
