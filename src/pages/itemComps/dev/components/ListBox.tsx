// Hooks
import { useId, useRef, useState } from "react";

// Utils
import { plural } from "../utils/lists";
import { upcsFromCsv } from "../utils/upcs";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { BoxText } from "../interfaces";

// Components
import ListBadge from "../../../../components-dev/compare/ListBadge";

interface ListBoxProps {
  side: Side;
  value: BoxText;
  /** How many UPCs the box holds; 0 when it holds a name. */
  upcs: number;
  onChange: (value: BoxText) => void;
  onEnter: () => void;
}

/** One list's box on the search card: an item name, pasted UPCs, or a CSV picked or dropped on it. */
const ListBox = ({ side, value, upcs, onChange, onEnter }: ListBoxProps) => {
  const id = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const [noUpcs, setNoUpcs] = useState<string | null>(null);

  const readFile = async (picked: File | undefined) => {
    if (!picked) return;
    const codes = upcsFromCsv(await picked.text());
    setNoUpcs(codes.length ? null : picked.name);
    if (codes.length) onChange({ text: codes.join("\n"), file: picked.name });
  };

  return (
    <div
      className="flex flex-col gap-1"
      data-help={`list-${side.toLowerCase()}`}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        void readFile(e.dataTransfer.files[0]);
      }}
    >
      <div className="flex items-center gap-1.5 text-[13px] font-medium text-content">
        <ListBadge side={side} />
        <label htmlFor={id}>List {side}</label>
        <div className="flex-1" />
        {noUpcs ? (
          <span className="truncate text-[12px] text-severity_critical_text">
            No UPCs in {noUpcs}
          </span>
        ) : (
          upcs > 0 && (
            <span className="truncate text-[12px]">
              {plural(upcs, "UPC")}
              {value.file && ` from ${value.file}`}
            </span>
          )
        )}
      </div>
      <div className="flex items-stretch gap-1.5">
        {/* A textarea, because an input drops line breaks and would run pasted UPCs together. */}
        <textarea
          id={id}
          rows={1}
          value={value.text}
          onChange={(e) => {
            setNoUpcs(null);
            onChange({ text: e.target.value, file: null });
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter") return;
            e.preventDefault();
            onEnter();
          }}
          placeholder={
            side === "A"
              ? "Item name (coke) or UPCs"
              : "Item name (pepsi) or UPCs"
          }
          className="flex-1 min-w-0 h-[38px] resize-none overflow-hidden px-3 py-0 leading-9 rounded-md border border-line_strong bg-custom-white text-sm text-content placeholder:text-brand_placeholder"
        />
        <button
          type="button"
          aria-label={`Choose a CSV for List ${side}`}
          onClick={() => fileRef.current?.click()}
          className="cc-btn-outline px-3 py-0 rounded-md text-[12px] text-content bg-custom-white"
        >
          CSV
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,.txt"
          className="hidden"
          aria-label={`CSV file for List ${side}`}
          onChange={(e) => {
            void readFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
};

export default ListBox;
