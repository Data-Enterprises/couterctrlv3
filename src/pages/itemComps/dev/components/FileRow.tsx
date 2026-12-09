// Hooks
import { useRef } from "react";

// Utils
import { plural } from "../utils/lists";

// Interfaces
import type { UpcFile } from "../../../../interfaces/itemComps";

// Components
import { XMarkIcon } from "@heroicons/react/16/solid";

interface FileRowProps {
  file: UpcFile | null;
  onPick: (file: File | undefined) => void;
  onRemove: () => void;
}

/** The search card's CSV: a button to choose one, then its name and how many UPCs it has, until it is removed. */
const FileRow = ({ file, onPick, onRemove }: FileRowProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="text-[12px] text-content" data-help="card-file">
      {file ? (
        <div
          className={`flex items-center gap-2 h-[34px] pl-3 pr-2 rounded-md border bg-fill_soft ${
            file.error ? "border-brand_danger" : "border-line_field"
          }`}
        >
          <span className="truncate font-semibold" title={file.name}>
            {file.name}
          </span>
          <span className="flex-1 whitespace-nowrap">
            {!file.error && plural(file.upcs.length, "UPC")}
          </span>
          <button
            type="button"
            aria-label={`Remove ${file.name}`}
            onClick={onRemove}
            className="cc-muted-link"
          >
            <XMarkIcon className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="cc-btn-outline w-full h-[34px] py-0 rounded-md text-[12px] text-content bg-custom-white"
        >
          Only use UPCs from a CSV (optional)
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.txt"
        className="hidden"
        aria-label="CSV of UPCs"
        onChange={(e) => {
          onPick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
};

export default FileRow;
