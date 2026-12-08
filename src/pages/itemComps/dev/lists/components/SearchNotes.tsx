interface SearchNotesProps {
  /** Where the search ran, when that is not what the page is on now. */
  elsewhere: string | null;
  /** Weeks of the search that didn't load. */
  missing: string[];
  /** Runs the search again; left out for UPCs, which have to be added again. */
  onAgain?: () => void;
}

/** What to know about a search's figures: that they are from another store or weeks, or that part of it didn't load. */
const SearchNotes = ({ elsewhere, missing, onAgain }: SearchNotesProps) => {
  if (!elsewhere && !missing.length) return null;
  return (
    <div className="mx-4 my-2 cc-notice border border-severity_watch_text/20 flex items-center gap-3 text-[12px] font-medium flex-shrink-0">
      <span className="flex-1">
        {elsewhere
          ? `Units and baskets are from ${elsewhere}.`
          : `${missing.join(" and ")} didn't search, so an item that only sold then may be missing.`}
      </span>
      {onAgain && (
        <button
          type="button"
          onClick={onAgain}
          className="font-semibold underline underline-offset-2"
        >
          Search again
        </button>
      )}
    </div>
  );
};

export default SearchNotes;
