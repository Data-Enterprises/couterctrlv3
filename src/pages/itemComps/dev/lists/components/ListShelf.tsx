// Hooks
import { useItemCompsCtx } from "../../hooks";

// Components
import PairFooter from "./PairFooter";
import ShelfHeader from "./ShelfHeader";
import ShelfRow from "./ShelfRow";

interface ListShelfProps {
  onOpenSearch: () => void;
}

/** The left panel: every list made this session, each with its A and B buttons and ⋯ menu, and the pair to compare under them. */
const ListShelf = ({ onOpenSearch }: ListShelfProps) => {
  const { lists } = useItemCompsCtx();
  return (
    <div className="cc-panel shadow-lg flex-shrink-0 basis-[33%] min-w-0">
      <ShelfHeader onOpenSearch={onOpenSearch} />
      <div className="cc-scroll" data-help="shelf">
        {lists.map((l) => (
          <ShelfRow key={l.id} list={l} />
        ))}
      </div>
      <PairFooter />
    </div>
  );
};

export default ListShelf;
