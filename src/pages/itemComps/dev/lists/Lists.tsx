// Hooks
import { useItemCompsCtx } from "../hooks";

// Components
import ListEditor from "./components/ListEditor";
import ListShelf from "./components/ListShelf";
import NoList from "./components/NoList";

interface ListsProps {
  onOpenSearch: () => void;
}

/** Your lists: the session's lists and the two to compare on the left, the open list's items on the right. */
const Lists = ({ onOpenSearch }: ListsProps) => {
  const { lists, editing } = useItemCompsCtx();
  const open = lists.find((l) => l.id === editing);

  return (
    <div className="w-full p-4 select-none min-h-[calc(100vh-3rem)] max-h-[calc(100vh-3rem)] overflow-hidden">
      <div className="flex gap-4 h-[calc(100vh-5rem)]">
        <ListShelf onOpenSearch={onOpenSearch} />
        {open ? <ListEditor key={open.id} list={open} /> : <NoList />}
      </div>
    </div>
  );
};

export default Lists;
