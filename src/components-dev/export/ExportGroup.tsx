// Interfaces
import type { ReactNode } from "react";

interface ExportGroupProps {
  title: string;
  /** Everything that can be picked in the group is. */
  allOn?: boolean;
  /** Picks everything in the group, or clears it. Left out where only one can be picked. */
  onAll?: (on: boolean) => void;
  /** A filter that covers everything in the group, above its card. */
  scope?: ReactNode;
  children: ReactNode;
}

/** A titled card of choices in an export window, with Select all / Clear at its right. */
const ExportGroup = ({ title, allOn = false, onAll, scope, children }: ExportGroupProps) => (
  <section aria-label={title}>
    <div className="flex items-center justify-between gap-3 min-h-[20px] mb-1.5">
      <p className="font-mono uppercase tracking-[0.08em] font-bold text-[9.5px] text-brand_slate">{title}</p>
      {onAll && (
        <button
          type="button"
          onClick={() => onAll(!allOn)}
          className="text-[12.5px] font-semibold text-brand_navy underline underline-offset-2 hover:text-brand_navy_hover"
        >
          {allOn ? "Clear" : "Select all"}
        </button>
      )}
    </div>
    {scope && <div className="mb-2">{scope}</div>}
    <div className="rounded-lg border border-brand_line bg-brand_paper divide-y divide-line_hair overflow-hidden">{children}</div>
  </section>
);

export default ExportGroup;
