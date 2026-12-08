// Hooks
import { useState } from "react";

// Utils
import { MIN_SEARCH } from "../../utils/lists";
import { EDIT_BTN } from "../utils";

// Components
import { MagnifyingGlassIcon } from "@heroicons/react/16/solid";

interface NameSearchProps {
  busy: boolean;
  onSearch: (text: string) => void;
  onUpcs: () => void;
}

/** The ways items get into a list: a name search, or UPCs pasted or uploaded. */
const NameSearch = ({ busy, onSearch, onUpcs }: NameSearchProps) => {
  const [text, setText] = useState<string>("");
  const ready = !busy && text.trim().length >= MIN_SEARCH;
  return (
    <form
      className="flex items-center gap-2 h-12 px-4 border-b border-line_field flex-shrink-0"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        onSearch(text);
        setText("");
      }}
    >
      <label
        data-help="name-search"
        className="flex-1 flex items-center gap-2 h-[30px] px-2.5 rounded-md border border-line_field bg-custom-white text-content"
      >
        <MagnifyingGlassIcon className="w-3.5 h-3.5 flex-shrink-0" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search item names"
          aria-label="Search item names"
          className="flex-1 min-w-0 p-0 border-0 bg-transparent outline-none focus:ring-0 text-[13px] text-content placeholder:text-brand_placeholder"
        />
      </label>
      <button
        type="submit"
        disabled={!ready}
        className="cc-btn-primary text-[12px] h-[30px] px-3.5 py-0"
      >
        Search
      </button>
      <span className="w-px h-[18px] mx-1 bg-line_field" />
      <button
        type="button"
        data-help="add-upcs"
        disabled={busy}
        onClick={onUpcs}
        className={EDIT_BTN}
      >
        Paste or upload UPCs
      </button>
    </form>
  );
};

export default NameSearch;
