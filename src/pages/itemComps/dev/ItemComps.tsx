// Hooks
import { useState } from "react";
import { useCardSearch, useItemCompsCtx } from "./hooks";
import { useBuildLists, useFollowSearch } from "./hooks/lookup";
import { useLoadWeeks } from "./hooks/weeks";

// Redux
import { startComps } from "../../../features/dev/devItemCompsSlice";

// Utils
import { SIDES } from "./utils";
import { blockedBy, boxSearch, searchWords } from "./utils/card";

// Interfaces
import type { Side } from "../../../components-dev/compare/interfaces";
import type { UpcFile } from "../../../interfaces/itemComps";

// Components
import SearchCard from "../../../components-dev/SearchCard";
import SearchPopup from "../../../components-dev/SearchPopup";
import CardLists from "./components/CardLists";
import Lists from "./lists/Lists";
import Report from "./report/Report";

/** Item Comps: two lists of items against each other over the last 4 weeks. */
const ItemComps = () => {
  const { dispatch, searched, view } = useItemCompsCtx();
  const cardSearch = useCardSearch();
  const { building, problems, build } = useBuildLists();
  const [boxes, setBoxes] = useState<Record<Side, string>>({ A: "", B: "" });
  const [file, setFile] = useState<UpcFile | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  useLoadWeeks();
  useFollowSearch();

  const searches = {
    A: boxSearch(boxes.A, 1, file),
    B: boxSearch(boxes.B, 2, file),
  };
  const blocked = blockedBy(searches, file);
  const find = () => void build(boxes, searches, file);

  if (!searched)
    return (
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
            onBoxes={setBoxes}
            onFile={setFile}
            onEnter={() => {
              if (!blocked && !building) find();
            }}
          />
        }
      />
    );

  return (
    <>
      {view === "report" ? (
        <Report onOpenSearch={() => setSearchOpen(true)} />
      ) : (
        <Lists onOpenSearch={() => setSearchOpen(true)} />
      )}
      {searchOpen && (
        <SearchPopup onClose={() => setSearchOpen(false)}>
          <SearchCard
            title="Item Comps"
            description="Change the store/group or week ending date. Your lists stay as they are."
            buttonLabel="Update"
            singleDate
            onSearch={() => {
              setSearchOpen(false);
              dispatch(startComps(cardSearch()));
            }}
            loading={false}
            onBack={() => setSearchOpen(false)}
            backLabel={
              view === "report" ? "Back to the report" : "Back to your lists"
            }
          />
        </SearchPopup>
      )}
    </>
  );
};

export default ItemComps;
