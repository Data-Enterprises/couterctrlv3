// Hooks
import { useState } from "react";
import { useItemCompsCtx, useStartComps } from "./hooks";

// Components
import SearchCard from "../../../components-dev/SearchCard";
import SearchPopup from "../../../components-dev/SearchPopup";
import Lists from "./lists/Lists";
import Report from "./report/Report";

/** Item Comps: two lists of items against each other over the last 4 or 6 weeks. */
const ItemComps = () => {
  const { searched, view } = useItemCompsCtx();
  const start = useStartComps();
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const searchCard = (onBack?: () => void) => (
    <SearchCard
      title="Item Comps"
      description={
        onBack
          ? "Change the store/group or week ending date. Your lists stay as they are."
          : "Select a store/group and week ending date to build your lists."
      }
      buttonLabel={onBack ? "Update" : "Build the lists"}
      singleDate
      onSearch={() => {
        setSearchOpen(false);
        start();
      }}
      loading={false}
      onBack={onBack}
      backLabel={view === "report" ? "Back to the report" : "Back to your lists"}
    />
  );

  if (!searched) return searchCard();

  return (
    <>
      {view === "report" ? (
        <Report onOpenSearch={() => setSearchOpen(true)} />
      ) : (
        <Lists onOpenSearch={() => setSearchOpen(true)} />
      )}
      {searchOpen && <SearchPopup onClose={() => setSearchOpen(false)}>{searchCard(() => setSearchOpen(false))}</SearchPopup>}
    </>
  );
};

export default ItemComps;
