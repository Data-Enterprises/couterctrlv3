// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useListSubs } from "../hooks";

// Redux
import { tickListItems } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { searchScope } from "../../utils/weeks";
import { chosenCodes, listName } from "../../utils/lists";
import {
  allItems,
  discountItems,
  foundTags,
  RESULT_COLS,
  RESULT_COLS_SEARCH,
  ROWS_SHOWN,
  searchNames,
  shownSearch,
} from "../utils";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import Checkbox from "../../../../../components-dev/Checkbox";
import EmptyPrompt from "../../../../../components-dev/EmptyPrompt";
import NothingFound from "./NothingFound";
import ResultRow from "./ResultRow";
import SearchNotes from "./SearchNotes";
import TagRow from "./TagRow";

interface ResultsProps {
  list: CompList;
  onAgain: (text: string) => void;
}

/** The shown search's items, or every item in the list, best sellers first, each ticked into the list or out of it. */
const Results = ({ list, onAgain }: ResultsProps) => {
  const { dispatch, lists, pair, searched, subs } = useItemCompsCtx();
  const { tags, loading, failed } = useListSubs(list);
  const [all, setAll] = useState<boolean>(false);
  const discounts = useMemo(() => discountItems(list), [list]);
  // Which search found each item, once a list has more than one.
  const names = useMemo(
    () => (list.searches.length > 1 ? searchNames(list) : null),
    [list],
  );
  const one = shownSearch(list);
  if (!list.searches.length)
    return (
      <EmptyPrompt
        title="No items yet"
        description="Search by name, or paste or upload UPCs"
      />
    );
  if (one && !one.items.length)
    return <NothingFound text={one.label} onTry={onAgain} />;

  const items = one ? one.items : allItems(list);
  const scope = searched ? searchScope(searched) : null;
  // What to say about the shown search, or about any search when every item shows.
  const noted = (one ? [one] : list.searches).filter(
    (s) => (scope !== null && s.scope !== scope) || s.missing.length > 0,
  );
  const elsewhere = noted.find((s) => scope !== null && s.scope !== scope);
  const again = noted.filter((s) => s.kind === "name");
  const cols = names ? RESULT_COLS_SEARCH : RESULT_COLS;

  const other = lists.find(
    (l) =>
      l.id ===
      (pair.A === list.id ? pair.B : pair.B === list.id ? pair.A : null),
  );
  const theirs = chosenCodes(other);
  const off = new Set(list.off);
  const ticked = items.filter((i) => !off.has(i.code)).length;
  const rows = all ? items : items.slice(0, ROWS_SHOWN);

  return (
    <>
      <SearchNotes
        elsewhere={elsewhere?.scope ?? null}
        missing={[...new Set(noted.flatMap((s) => s.missing))]}
        onAgain={
          again.length
            ? () => again.forEach((s) => onAgain(s.label))
            : undefined
        }
      />
      <TagRow
        listId={list.id}
        subTags={tags}
        foundTags={foundTags(list, discounts)}
        loading={loading}
        failed={failed}
      />
      <div
        className={`${cols} h-[26px] mx-4 rounded-md bg-fill_soft cc-caps text-[10px] flex-shrink-0`}
      >
        <Checkbox
          ariaLabel={
            one ? "Every item in this search" : "Every item in this list"
          }
          checked={ticked === items.length}
          mixed={ticked > 0 && ticked < items.length}
          onChange={(on) =>
            dispatch(
              tickListItems({
                id: list.id,
                codes: items.map((i) => i.code),
                on,
              }),
            )
          }
        />
        <span>
          {!one
            ? "All items"
            : one.kind === "name"
              ? `Results for "${one.label}"`
              : one.label}
        </span>
        {names && <span>Search</span>}
        <span>Sub department</span>
        <span>UPC</span>
        <span className="text-right">Units</span>
        <span className="text-right">Baskets</span>
      </div>
      <div className="cc-scroll px-4 pt-0.5 pb-2" data-help="results">
        {rows.map((item) => (
          <ResultRow
            key={item.code}
            item={item}
            on={!off.has(item.code)}
            sub={subs[item.code]}
            loading={loading}
            discount={discounts.get(item.code)}
            alsoIn={theirs.has(item.code) ? listName(other) : null}
            searches={names ? (names.get(item.code) ?? "") : undefined}
            onTick={(on) =>
              dispatch(tickListItems({ id: list.id, codes: [item.code], on }))
            }
          />
        ))}
        {rows.length < items.length && (
          <button
            type="button"
            onClick={() => setAll(true)}
            className="mt-1.5 px-2 py-1 text-[12px] font-semibold text-brand_navy underline underline-offset-2"
          >
            Show all {items.length.toLocaleString("en-US")} results
          </button>
        )}
      </div>
    </>
  );
};

export default Results;
