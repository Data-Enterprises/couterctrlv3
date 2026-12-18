// Interfaces
import type { ReactNode } from "react";

// Components
import { XMarkIcon } from "@heroicons/react/20/solid";

interface SlideRailProps {
  open: boolean;
  title: string;
  sub: string;
  /** A breakdown takes more room than an item. */
  wide?: boolean;
  onClose: () => void;
  children: ReactNode;
}

/** The slide-out over the right of the tab, as the app's other ones are. Shut,
 *  it is hidden once it has slid away, so nothing in it can be tabbed to. */
const SlideRail = ({ open, title, sub, wide, onClose, children }: SlideRailProps) => (
  <aside
    aria-label={title}
    aria-hidden={!open}
    className={`${wide ? "w-[520px]" : "w-[440px]"} absolute top-0 right-0 bottom-0 z-30 max-w-full flex flex-col bg-custom-white border-l-2 border-brand_navy/25 shadow-rail text-content transition-[transform,visibility,width] duration-200 ease-out motion-reduce:transition-none ${
      open ? "translate-x-0 visible" : "translate-x-full invisible"
    }`}
  >
    <div className="flex-shrink-0 flex items-start gap-2 px-3.5 py-2.5 border-b border-brand_navy/15">
      <div className="flex-1 min-w-0">
        <h3 className="text-[14px] leading-[19px] font-bold truncate" title={title}>
          {title}
        </h3>
        <p className="text-[12px] truncate tabular-nums">{sub}</p>
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="cc-btn-outline flex-shrink-0 w-7 h-7 p-0 flex items-center justify-center"
      >
        <XMarkIcon className="w-4 h-4" />
      </button>
    </div>
    <div className="cc-scroll px-3.5 pt-3 pb-4">{children}</div>
  </aside>
);

export default SlideRail;
