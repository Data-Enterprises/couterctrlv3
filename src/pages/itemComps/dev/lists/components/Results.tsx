// Hooks
import { useMemo, useState } from "react";
import { useItemCompsCtx } from "../../hooks";
import { useListSubs } from "../hooks";

// Redux
import { tickListItems } from "../../../../../features/dev/devItemCompsSlice";

// Utils
import { searchScope } from "../../utils/weeks";
import { chosenCodes, listName } from "../../utils/lists";
import { discountItems, foundTags, RESULT_COLS, ROWS_SHOWN } from "../utils";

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

/** The shown search's items, best sellers first, each ticked into the list or out of it. */
const Results = ({ list, onAgain }: ResultsProps) => {
  const { dispatch, lists, pair, searched, subs } = useItemCompsCtx();
  const { tags, loading, failed } = useListSubs(list);
  const [all, setAll] = useState<boolean>(false);
  const discounts = useMemo(() => discountItems(list), [list]);
  const search = list.searches.find((s) => s.label === list.shown);
  if (!search)
    return (
      <EmptyPrompt
        title="No items yet"
        description="Search by name, or paste or upload UPCs"
      />
    );
  if (!search.items.length)
    return <NothingFound text={search.label} onTry={onAgain} />;

  const other = lists.find(
    (l) =>
      l.id ===
      (pair.A === list.id ? pair.B : pair.B === list.id ? pair.A : null),
  );
  const theirs = chosenCodes(other);
  const off = new Set(list.off);
  const ticked = search.items.filter((i) => !off.has(i.code)).length;
  const rows = all ? search.items : search.items.slice(0, ROWS_SHOWN);

  return (
    <>
      <SearchNotes
        elsewhere={
          searched && search.scope !== searchScope(searched)
            ? search.scope
            : null
        }
        missing={search.missing}
        onAgain={
          search.kind === "name" ? () => onAgain(search.label) : undefined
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
        className={`${RESULT_COLS} h-[26px] mx-4 rounded-md bg-fill_soft cc-caps text-[10px] flex-shrink-0`}
      >
        <Checkbox
          ariaLabel="Every item in this search"
          checked={ticked === search.items.length}
          mixed={ticked > 0 && ticked < search.items.length}
          onChange={(on) =>
            dispatch(
              tickListItems({
                id: list.id,
                codes: search.items.map((i) => i.code),
                on,
              }),
            )
          }
        />
        <span>
          {search.kind === "name"
            ? `Results for "${search.label}"`
            : search.label}
        </span>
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
            onTick={(on) =>
              dispatch(tickListItems({ id: list.id, codes: [item.code], on }))
            }
          />
        ))}
        {rows.length < search.items.length && (
          <button
            type="button"
            onClick={() => setAll(true)}
            className="mt-1.5 px-2 py-1 text-[12px] font-semibold text-brand_navy underline underline-offset-2"
          >
            Show all {search.items.length.toLocaleString("en-US")} results
          </button>
        )}
      </div>
    </>
  );
};

export default Results;
