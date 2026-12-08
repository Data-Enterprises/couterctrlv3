// Hooks
import { useState } from "react";
import { useCardSearch, useItemCompsCtx } from "./hooks";
import { useBuildLists } from "./hooks/lookup";

// Redux
import { startComps } from "../../../features/dev/devItemCompsSlice";

// Utils
import { SIDES } from "./utils";
import { boxSearch, MIN_SEARCH, plural } from "./utils/lists";

// Interfaces
import type { Side } from "../../../components-dev/compare/interfaces";
import type { BoxText } from "./interfaces";

// Components
import SearchCard from "../../../components-dev/SearchCard";
import SearchPopup from "../../../components-dev/SearchPopup";
import ListBox from "./components/ListBox";
import Lists from "./lists/Lists";
import Report from "./report/Report";

/** Item Comps: two lists of items against each other over the last 4 weeks. */
const ItemComps = () => {
  const { dispatch, searched, view } = useItemCompsCtx();
  const cardSearch = useCardSearch();
  const { building, build } = useBuildLists();
  const [boxes, setBoxes] = useState<Record<Side, BoxText>>({
    A: { text: "", file: null },
    B: { text: "", file: null },
  });
  const [searchOpen, setSearchOpen] = useState<boolean>(false);

  const searches = { A: boxSearch(boxes.A, 1), B: boxSearch(boxes.B, 2) };
  const asked = SIDES.flatMap((s) => searches[s] ?? []);
  const short = SIDES.filter(
    (s) =>
      searches[s]?.kind === "name" && searches[s].label.length < MIN_SEARCH,
  );
  const blocked = !asked.length
    ? "Type an item name or add UPCs for at least one list"
    : short.length
      ? `List ${short.join(" and List ")}: type at least ${MIN_SEARCH} letters`
      : null;

  if (!searched)
    return (
      <SearchCard
        title="Item Comps"
        description="Select a store/group and week ending date, and the items to compare: a name, or UPCs."
        buttonLabel="Find the items"
        singleDate
        onSearch={() => build(searches)}
        loading={building}
        loadingMessage={`Finding ${asked.map((s) => (s.kind === "upcs" ? plural(s.upcs.length, "UPC") : `"${s.label}"`)).join(" and ")}`}
        blocked={blocked}
        extraControls={SIDES.map((side) => {
          const search = searches[side];
          return (
            <ListBox
              key={side}
              side={side}
              value={boxes[side]}
              upcs={search?.kind === "upcs" ? search.upcs.length : 0}
              onChange={(value) => setBoxes((b) => ({ ...b, [side]: value }))}
              onEnter={() => {
                if (!blocked && !building) void build(searches);
              }}
            />
          );
        })}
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
