// Hooks
import { useState } from "react";
import { useItemCompsCtx, useStartComps } from "./hooks";

// Components
import SearchCard from "../../../components-dev/SearchCard";
import SearchPopup from "../../../components-dev/SearchPopup";
import Lists from "./lists/Lists";

/** Item Comps: two lists of items against each other over the last 4 or 6 weeks. */
const ItemComps = () => {
  const { searched } = useItemCompsCtx();
  const start = useStartComps();
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const searchCard = (onBack?: () => void) => (
    <SearchCard
      title="Item Comps"
      description="Select a store/group and week ending date to build your lists."
      buttonLabel="Build the lists"
      singleDate
      onSearch={() => {
        setSearchOpen(false);
        start();
      }}
      loading={false}
      onBack={onBack}
      backLabel="Back to your lists"
    />
  );

  if (!searched) return searchCard();

  return (
    <>
      <Lists onOpenSearch={() => setSearchOpen(true)} />
      {searchOpen && <SearchPopup onClose={() => setSearchOpen(false)}>{searchCard(() => setSearchOpen(false))}</SearchPopup>}
    </>
  );
};

export default ItemComps;
