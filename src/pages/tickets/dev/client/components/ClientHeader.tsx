// Utils
import { CLIENT_VIEWS } from "../utils";

// Interfaces
import type { ClientView } from "../interfaces";

// Components
import PageInfoButton from "../../../../../components-dev/PageInfoButton";

interface ClientHeaderProps {
  heading: string;
  /** Which tickets show here, in words, for the ? button. */
  scopeText: string;
  view: ClientView;
  counts: Record<ClientView, number>;
  onView: (view: ClientView) => void;
}

/** The navy bar over a client's ticket list: the heading, Open | Closed with their counts, and help. */
const ClientHeader = ({
  heading,
  scopeText,
  view,
  counts,
  onView,
}: ClientHeaderProps) => (
  <div className="cc-navy-panel-header flex flex-none items-center gap-2.5 py-2">
    <span className="text-[14px] cc-navy-title">{heading}</span>
    <div className="flex-1" />
    <div className="cc-segment-navy">
      {CLIENT_VIEWS.map((v) => (
        <button
          key={v.key}
          type="button"
          onClick={() => onView(v.key)}
          aria-pressed={view === v.key}
          className={`cc-chip-btn flex items-center gap-1.5 text-[12px] ${
            view === v.key
              ? "bg-custom-white text-brand_navy"
              : "text-custom-white/95 hover:text-custom-white"
          }`}
        >
          {v.label}{" "}
          <span className="text-[11.5px] tabular-nums">{counts[v.key]}</span>
        </button>
      ))}
    </div>
    <div className="relative flex-shrink-0">
      <PageInfoButton page="help-desk" title={scopeText} />
    </div>
  </div>
);

export default ClientHeader;
