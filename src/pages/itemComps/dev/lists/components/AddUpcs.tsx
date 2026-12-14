// Hooks
import { useRef, useState } from "react";
import { useAddUpcs } from "../hooks";

// Utils
import { listName, plural } from "../../utils/lists";
import { pastedUpcs, readUpcFile } from "../../utils/upcs";
import { EDIT_BTN, pasteLabel } from "../utils";

// Interfaces
import type { CompList } from "../../../../../interfaces/itemComps";

// Components
import { XMarkIcon } from "@heroicons/react/16/solid";

interface AddUpcsProps {
  list: CompList;
  onClose: () => void;
}

/** The pop-up that adds UPCs to a list: pasted in the box, or read from a CSV's UPC column. */
const AddUpcs = ({ list, onClose }: AddUpcsProps) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const { adding, add } = useAddUpcs(list.id);
  const [text, setText] = useState<string>("");
  const [file, setFile] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const upcs = pastedUpcs(text);

  const readFile = async (picked: File | undefined) => {
    if (!picked) return;
    const read = await readUpcFile(picked);
    setError(read.error);
    setText(read.error ? "" : read.upcs.join("\n"));
    setFile(read.error ? null : read.name);
  };

  return (
    <div
      className="cc-modal-backdrop z-50 p-4"
      onClick={adding ? undefined : onClose}
    >
      <div
        role="dialog"
        aria-label={`Add UPCs to ${listName(list)}`}
        className="cc-panel shadow-xl w-[520px] max-w-full"
        onClick={(e) => e.stopPropagation()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void readFile(e.dataTransfer.files[0]);
        }}
      >
        <div className="flex items-center gap-2.5 h-11 px-4 bg-brand_navy text-custom-white">
          <span className="flex-1 text-[14px] font-bold truncate">
            Add UPCs to {listName(list)}
          </span>
          <button
            type="button"
            aria-label="Close"
            disabled={adding}
            onClick={onClose}
            className="cc-navy-link disabled:opacity-40"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="flex flex-col gap-2 px-4 pt-3 pb-3.5">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setFile(null);
              setError(null);
            }}
            placeholder="Paste UPCs, or drop a CSV with a UPC column"
            aria-label="UPCs, one per line"
            className="h-[150px] resize-none px-2.5 py-2 rounded-lg border border-line_strong bg-custom-white outline-none text-[12.5px] text-content placeholder:text-brand_placeholder select-text"
          />
          <div className="flex items-center gap-2 text-[12px] text-content">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={EDIT_BTN}
            >
              Choose a CSV
            </button>
            <span className="font-bold">{plural(upcs.length, "UPC")}</span>
            {file && <span className="truncate">from {file}</span>}
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt"
              className="hidden"
              aria-label="CSV file"
              onChange={(e) => {
                void readFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
          {error && (
            <p
              role="alert"
              className="px-2.5 py-1.5 rounded-md border border-brand_danger_line bg-brand_danger_bg text-[12px] leading-snug text-content"
            >
              {error}
            </p>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 h-[52px] px-4 border-t border-line_field bg-fill_soft">
          <button
            type="button"
            disabled={adding}
            onClick={onClose}
            className={EDIT_BTN}
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!upcs.length || adding}
            onClick={async () => {
              if (await add(upcs, file ?? pasteLabel(list))) onClose();
            }}
            className="cc-btn-primary text-[12px] h-[30px] px-3.5 py-0"
          >
            {adding ? "Checking sales…" : `Add ${plural(upcs.length, "UPC")}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddUpcs;
