// Hooks
import { useState } from "react";
import { useItemCompsCtx } from "./hooks";
import { useBuildLists, useFollowSearch } from "./hooks/lookup";
import { useLoadWeeks } from "./hooks/weeks";

// Redux
import {
  setCompBoxes,
  setCompFile,
} from "../../../features/dev/devItemCompsSlice";

// Utils
import { SIDES } from "./utils";
import { blockedBy, boxSearch, searchWords } from "./utils/card";

// Components
import SearchCard from "../../../components-dev/SearchCard";
import SearchPopup from "../../../components-dev/SearchPopup";
import CardLists from "./components/CardLists";
import Lists from "./lists/Lists";
import Report from "./report/Report";

/** Item Comps: two lists of items against each other over the last 4 weeks. */
const ItemComps = () => {
  const { card, dispatch, searched, view } = useItemCompsCtx();
  const { building, problems, build } = useBuildLists();
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const { boxes, file } = card;

  useLoadWeeks();
  useFollowSearch();

  const searches = {
    A: boxSearch(boxes.A, 1, file),
    B: boxSearch(boxes.B, 2, file),
  };
  const blocked = blockedBy(searches, file);
  const find = () =>
    void build(boxes, searches, file).then((done) => {
      if (done) setSearchOpen(false);
    });

  // The first search, and the same card filled in as it was when Back opens it.
  const searchCard = (back?: () => void) => (
    <SearchCard
      title="Item Comps"
      description="Select a store/group and week ending date, and the items to compare: a name, or UPCs."
      buttonLabel="Find the items"
      singleDate
      onSearch={find}
      loading={building}
      loadingMessage={`Finding ${SIDES.map((s) => searchWords(searches[s])).join(" and ")}`}
      blocked={blocked}
      extraControls={
        <CardLists
          boxes={boxes}
          searches={searches}
          file={file}
          problems={problems}
          onBoxes={(b) => dispatch(setCompBoxes(b))}
          onFile={(f) => dispatch(setCompFile(f))}
          onEnter={() => {
            if (!blocked && !building) find();
          }}
        />
      }
      onBack={back}
      backLabel={
        view === "report" ? "Back to the report" : "Back to your lists"
      }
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
      {searchOpen && (
        <SearchPopup onClose={() => setSearchOpen(false)}>
          {searchCard(() => setSearchOpen(false))}
        </SearchPopup>
      )}
    </>
  );
};

export default ItemComps;
