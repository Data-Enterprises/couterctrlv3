// Hooks
import { useState } from "react";
import { useCardSearch, useItemCompsCtx } from "./hooks";
import { useBuildLists } from "./hooks/lookup";

// Redux
import { startComps } from "../../../features/dev/devItemCompsSlice";

// Utils
import { SIDES } from "./utils";
import { MIN_SEARCH } from "./utils/lists";

// Interfaces
import type { Side } from "../../../components-dev/compare/interfaces";

// Components
import SearchCard from "../../../components-dev/SearchCard";
import SearchPopup from "../../../components-dev/SearchPopup";
import ListNames from "./components/ListNames";
import Lists from "./lists/Lists";
import Report from "./report/Report";

/** Item Comps: two lists of items against each other over the last 4 or 6 weeks. */
const ItemComps = () => {
  const { dispatch, searched, view } = useItemCompsCtx();
  const cardSearch = useCardSearch();
  const { building, build } = useBuildLists();
  const [names, setNames] = useState<Record<Side, string>>({ A: "", B: "" });
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const typed = SIDES.filter((s) => names[s].trim());
  const short = typed.filter((s) => names[s].trim().length < MIN_SEARCH);

  if (!searched)
    return (
      <SearchCard
        title="Item Comps"
        description="Select a store/group and week ending date, and name the items to compare."
        buttonLabel={typed.length ? "Find the items" : "Start with empty lists"}
        singleDate
        onSearch={() => build(names)}
        loading={building}
        loadingMessage={typed.length ? `Finding ${typed.map((s) => `"${names[s].trim()}"`).join(" and ")}` : undefined}
        blocked={short.length ? `List ${short.join(" and List ")}: type at least ${MIN_SEARCH} letters` : null}
        extraControls={
          <ListNames
            names={names}
            onChange={setNames}
            onEnter={() => {
              if (typed.length && !short.length && !building) void build(names);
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
            backLabel={view === "report" ? "Back to the report" : "Back to your lists"}
          />
        </SearchPopup>
      )}
    </>
  );
};

export default ItemComps;
