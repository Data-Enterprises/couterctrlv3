// Hooks
import { useState, type ReactNode } from "react";

// Interfaces
import type { CtaTone } from "./interfaces";

// Components
import { ChevronDownIcon, ChevronUpIcon } from "@heroicons/react/16/solid";

interface CtaStripProps {
  tone: CtaTone;
  /** Sits at the head of the strip. Null for a strip with no icon. */
  icon?: ReactNode;
  /** The finding, in a few words. Truncates — the detail is where the room
   *  is. */
  label: ReactNode;
  /** The word for what it is, pinned to the right of the label and never
   *  truncated: Falling, Critical, Outpaced. */
  trailing?: ReactNode;
  /** The working behind the label. */
  detail: ReactNode;
  /** Open on mount. Off, and a caller wanting it on should be able to say
   *  why — see the rules above. */
  defaultOpen?: boolean;
  className?: string;
  /** A control at the strip's right, outside its Show / Hide button (Investigate). */
  action?: ReactNode;
}

/**
 * The house CTA strip: a one-line verdict you can open for the working
 * behind it.
 *
 * Three rules, and all three are the point of it:
 *
 * **Closed by default.** The label already carries the finding. The sentence
 * underneath is why, and nobody needs why until they disagree with what.
 *
 * **The detail lays OVER what is below it**, never pushes it down. A strip
 * that reflows the panel moves the thing the reader was about to click out
 * from under their cursor, so opening it costs them their place.
 *
 * **The strip owns its own colour.** Callers hand it the four classes —
 * `CTA_SEVERITY_CLASSES[sev]` where there is a grade, delta tokens where the
 * question is direction rather than grade.
 *
 * The chevron is labelled Show / Hide. A chevron alone says there is more
 * without saying it can be opened, and on a strip whose whole value is what
 * is behind it that is the one thing it has to say.
 *
 * Written as one component because it had been written four times: the Sub
 * dept tab, Hourly, Top 200 and the share rail each carried their own copy,
 * and they had already drifted on which chevron, which z-index and whether
 * the thing started open.
 */
const CtaStrip = ({
  tone,
  icon,
  label,
  trailing,
  detail,
  defaultOpen = false,
  className = "",
  action,
}: CtaStripProps) => {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      className={`relative flex-shrink-0 border-b ${tone.border} ${action ? `flex items-center ${tone.bg}` : ""} ${className}`}
    >
      <button
        onClick={() => setOpen((v) => !v)}
        className={`${action ? "flex-1 min-w-0" : "w-full"} flex items-center gap-1.5 px-3 py-1.5 ${tone.bg} ${tone.hoverBg} transition-colors`}
      >
        {icon}
        <span className={`text-[12px] font-semibold truncate ${tone.text}`}>
          {label}
        </span>
        {trailing && (
          <span
            className={`text-[12px] font-semibold flex-shrink-0 ${tone.text}`}
          >
            {trailing}
          </span>
        )}
        <span className="flex-1" />
        <span
          className={`text-[11.5px] font-semibold flex-shrink-0 ${tone.text}`}
        >
          {open ? "Hide" : "Show"}
        </span>
        {open ? (
          <ChevronUpIcon className={`w-3 h-3 flex-shrink-0 ${tone.text}`} />
        ) : (
          <ChevronDownIcon className={`w-3 h-3 flex-shrink-0 ${tone.text}`} />
        )}
      </button>
      {action && <span className={`flex-shrink-0 self-stretch flex items-center pl-2 pr-2 border-l ${tone.border}`}>{action}</span>}
      {/* Stays mounted and grows open from under the strip, as the rails slide,
          instead of popping in and out. */}
      <div
        aria-hidden={!open}
        className={`absolute top-full left-0 right-0 z-20 grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${
          open ? "grid-rows-[1fr] shadow-lg" : "grid-rows-[0fr] pointer-events-none"
        }`}
      >
        <div className="overflow-hidden min-h-0">
          <div className={`px-3 py-2 border-b ${tone.bg} ${tone.border}`}>
            <span className={`text-[12.5px] leading-relaxed ${tone.text}`}>
              {detail}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CtaStrip;
