import { useRef, useState } from "react";
import {
  CheckCircleIcon,
  DocumentArrowUpIcon,
} from "@heroicons/react/20/solid";
import SingleSelect from "../../../components-dev/SingleSelect";
import { readInvoiceFile } from "./readInvoiceFile";
import type { Store } from "../../../interfaces";

/**
 * The drop card.
 *
 * Just the card — the page supplies the frame around it. The same shape every
 * other page's entry card takes, with a drop zone where they have a store
 * picker and a date. Nothing is fetched: the file is read and decoded in the
 * browser, so the "search" here is local work and finishes in milliseconds.
 *
 * **Only the first read.** This used to double as a re-read overlay, which
 * meant the one place you could drop a file was behind a button you had to
 * click first — backwards for drag and drop. Once a file is open the page
 * itself takes the drop and the toolbar button opens the picker, so there is
 * no overlay and nothing to close.
 *
 * The store comes first. Every line exports and sends as the store chosen
 * here, so the drop zone takes nothing until one is.
 */
interface Props {
  onFile: (text: string, fileName: string, storeid: number) => void;
  /** The stores a file can be read for. */
  stores: Store[];
  error: string | null;
}

const InvoicesEntry = ({ onFile, stores, error }: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  // Chosen rather than carried in from another page, since every line goes
  // out under it; a user with one store has nothing to choose.
  const [storeid, setStoreid] = useState(
    stores.length === 1 ? stores[0].storeid : 0,
  );
  const storeName =
    stores.find((store) => store.storeid === storeid)?.store_name ?? "";

  const read = (file: File) => {
    if (!storeid) return;
    readInvoiceFile(file, (text, name) => onFile(text, name, storeid));
  };

  return (
    <div className="bg-custom-white rounded-xl shadow-sm w-full max-w-[560px] overflow-hidden">
      <div className="bg-brand_navy px-4 py-2.5 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="cc-navy-title text-[13px]">
            AWG Invoices
          </p>
          <p className="text-custom-white/95 text-[12px]">
            Choose the store the file is for, then drop the file to read it.
            Every line is checked against the invoice&rsquo;s own printed
            totals before anything is shown.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4">
        <SingleSelect
          label={
            storeid === 0 ? (
              <>
                Select Store{" "}
                <span className="font-semibold text-brand_danger">
                  — not selected
                </span>
              </>
            ) : (
              "Select Store"
            )
          }
          data={stores}
          displayKey="store_name"
          valueKey="storeid"
          onSelect={(id) => setStoreid(Number(id))}
          defaultQuery={storeName}
          resetQuery
          innerClass="text-[13px] py-1"
          listClass="text-[13px]"
        />

        {storeid > 0 && (
          <div className="flex items-center gap-1.5 rounded-lg bg-row_selected px-2.5 py-2 text-[11.5px] leading-snug text-content">
            <CheckCircleIcon className="h-4 w-4 flex-none text-brand_navy" />
            <span className="min-w-0 truncate">
              Reading for <span className="font-semibold">{storeName}</span>
            </span>
          </div>
        )}

        {/* Click and drop both land on the same reader — a drop zone that
            can't be clicked is a trap for anyone on a locked-down machine
            where dragging from the file explorer is awkward. aria-disabled,
            not disabled: a disabled button gets no drop, and the browser
            would open the file instead. */}
        <button
          aria-disabled={storeid === 0}
          onClick={() => {
            if (storeid) inputRef.current?.click();
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (storeid) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) read(file);
          }}
          className={`w-full flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed py-10 transition-colors ${
            storeid === 0
              ? "cursor-not-allowed border-line_field bg-fill_soft"
              : dragging
                ? "border-brand_navy bg-filter_active"
                : "border-line_field hover:border-brand_navy/40 hover:bg-fill_soft"
          }`}
        >
          <DocumentArrowUpIcon className="w-6 h-6 text-brand_navy" />
          <span className="text-[13px] font-medium text-content">
            {storeid === 0
              ? "Select a store first"
              : "Drop a file here, or click to choose one"}
          </span>
          <span className="text-[11.5px] text-content/95">
            Nothing is uploaded — the file is read in this browser.
          </span>
        </button>

        <input
          ref={inputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) read(file);
            // Cleared so re-picking the same file still fires.
            e.target.value = "";
          }}
        />

        {error && (
          <div className="px-3 py-2 rounded bg-severity_critical_bg text-[12px] text-severity_critical_text">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default InvoicesEntry;
