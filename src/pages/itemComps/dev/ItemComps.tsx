// Hooks
import { useStartComps } from "./hooks";

// Components
import SearchCard from "../../../components-dev/SearchCard";

/** Item Comps: two lists of items against each other over the last 4 or 6 weeks. */
const ItemComps = () => {
  const start = useStartComps();
  return (
    <SearchCard
      title="Item Comps"
      description="Select a store/group and week ending date to build your lists."
      buttonLabel="Build the lists"
      singleDate
      onSearch={start}
      loading={false}
    />
  );
};

export default ItemComps;
