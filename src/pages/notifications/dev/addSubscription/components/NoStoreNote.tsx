// Utils
import { noStoreNote } from "../utils";

// Interfaces
import type { TopicScope } from "../../../../../interfaces/notifications";

interface NoStoreNoteProps {
  scope: TopicScope;
}

/** In place of the store list, for a tile that gets mail only on an every-store row. */
const NoStoreNote = ({ scope }: NoStoreNoteProps) => (
  <div>
    <div className="flex items-center gap-2 mb-1 min-h-[20px]">
      <span className="cc-caps text-[10.5px]">Store</span>
    </div>
    <div className="rounded-md border border-line_field bg-brand_paper px-2.5 py-2 text-[11.5px] text-content">
      {noStoreNote(scope)}
    </div>
  </div>
);

export default NoStoreNote;
