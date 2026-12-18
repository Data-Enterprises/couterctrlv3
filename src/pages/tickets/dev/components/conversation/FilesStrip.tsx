// Utils
import { fileSize } from "../../utils/ticketsUtils";

// Interfaces
import type { TicketAttachment } from "../../../../../api/tickets";
import type { Dispatch, SetStateAction } from "react";

// Components
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { ChevronUpIcon } from "@heroicons/react/20/solid";

interface FilesStripProps {
  attachments: TicketAttachment[];
  openAttachment: (attachmentId: number) => void;
  filesOpen: boolean;
  setFilesOpen: Dispatch<SetStateAction<boolean>>;
}

/** The Files bar along the foot of the thread: the count, and the files themselves when opened. */
const FilesStrip = ({
  attachments,
  openAttachment,
  filesOpen,
  setFilesOpen,
}: FilesStripProps) => {
  return (
    <div className="absolute inset-x-0 bottom-0 border-t border-brand_line bg-custom-white shadow-[0_-4px_12px_rgb(var(--color-brand-navy)/0.08)]">
      <button
        type="button"
        onClick={() => setFilesOpen((v) => !v)}
        aria-expanded={filesOpen}
        className="flex w-full items-center gap-2 px-4 py-2 text-left transition-colors hover:bg-bkg"
      >
        <PaperClipIcon className="h-3.5 w-3.5 flex-shrink-0 text-content/95" />
        <span className="flex-1 text-[10.5px] cc-caps">
          Files · {attachments.length}
        </span>
        <ChevronUpIcon
          className={`h-4 w-4 flex-shrink-0 text-content/95 transition-transform duration-300 motion-reduce:transition-none ${
            filesOpen ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
        style={{ gridTemplateRows: filesOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <div className="flex max-h-[45vh] flex-col gap-1.5 overflow-y-auto thin-scrollbar px-4 pb-3">
            {attachments.map((file) => (
              <div key={file.id} className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => openAttachment(file.id)}
                  className="truncate font-mono text-[12px] text-brand_navy_hover underline underline-offset-2"
                >
                  {file.original_filename}
                </button>
                <span className="flex-shrink-0 text-[11.5px] text-content/95">
                  {fileSize(file.file_size)} · {file.uploaded_by_name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FilesStrip;
