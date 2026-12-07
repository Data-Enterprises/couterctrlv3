// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useNameSearch } from "../hooks";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import SkeletonRows from "../../../../../components-dev/skeleton/SkeletonRows";
import AddUpcs from "./AddUpcs";
import EditorFooter from "./EditorFooter";
import EditorHeader from "./EditorHeader";
import NameSearch from "./NameSearch";
import NothingFound from "./NothingFound";
import Results from "./Results";
import SearchChips from "./SearchChips";

interface ListEditorProps {
  list: CompList;
}

/** The open list: its name, the searches that fill it, and the shown search's items to tick. */
const ListEditor = ({ list }: ListEditorProps) => {
  const { weeks } = useItemCompsCtx();
  const { busy, nothing, search, clearNothing } = useNameSearch(list.id);
  const [upcsOpen, setUpcsOpen] = useState<boolean>(false);

  return (
    <div className="flex-1 min-w-0 cc-panel shadow-lg">
      <EditorHeader list={list} />
      <NameSearch busy={busy !== null} onSearch={search} onUpcs={() => setUpcsOpen(true)} />
      <SearchChips list={list} onPick={clearNothing} />
      {busy !== null ? (
        <SkeletonRows
          label={`Searching "${busy}"`}
          progress={`Searching "${busy}" over ${weeks} weeks, the ${weeks} before and last year`}
        />
      ) : nothing !== null ? (
        <NothingFound text={nothing} onTry={search} />
      ) : (
        <Results key={list.shown} list={list} onAgain={search} />
      )}
      <EditorFooter list={list} />
      {upcsOpen && (
        <AddUpcs
          list={list}
          onClose={() => {
            setUpcsOpen(false);
            clearNothing();
          }}
        />
      )}
    </div>
  );
};

export default ListEditor;
