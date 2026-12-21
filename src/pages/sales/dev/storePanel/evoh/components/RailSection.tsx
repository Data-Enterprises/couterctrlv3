// Interfaces
import type { ReactNode } from "react";

interface RailSectionProps {
  title: string;
  /** A few words at the right of the title. */
  aside?: string;
  children: ReactNode;
}

/** One headed part of the slide-out. */
const RailSection = ({ title, aside, children }: RailSectionProps) => (
  <section aria-label={title} className="mt-4 first:mt-0">
    <div className="flex items-baseline justify-between gap-2 pb-1 border-b border-brand_line">
      <h4 className="min-w-0 truncate text-[10px] cc-caps-strong">{title}</h4>
      {aside && (
        <span className="flex-shrink-0 text-[12px] leading-[14px] tabular-nums">{aside}</span>
      )}
    </div>
    {children}
  </section>
);

export default RailSection;
