// Utils
import { CLIENT_VIEWS } from "../utils";

// Interfaces
import type { ClientView } from "../interfaces";

// Components
import HeaderIconButton from "../../../../../components-dev/HeaderIconButton";
import PageInfoButton from "../../../../../components-dev/PageInfoButton";
import { ArrowPathIcon } from "@heroicons/react/20/solid";

interface ClientHeaderProps {
  heading: string;
  /** Which tickets show here, in words, for the ? button. */
  scopeText: string;
  view: ClientView;
  counts: Record<ClientView, number>;
  onView: (view: ClientView) => void;
  /** A newer list is held: Refresh shows it. */
  pending: boolean;
  onRefresh: () => void;
}

/** The navy header over a client's ticket list: the heading, then Open | Closed with their counts, Refresh and help. */
const ClientHeader = ({
  heading,
  scopeText,
  view,
  counts,
  onView,
  pending,
  onRefresh,
}: ClientHeaderProps) => (
  <div className="cc-navy-panel-header flex flex-none flex-col gap-0">
    <div className="flex min-h-[26px] items-center gap-2">
      <span className="flex-shrink-0 text-[13px] cc-navy-title">{heading}</span>
    </div>
    <div className="flex items-center gap-2 cc-navy-header-row">
      <div data-help="client-views" className="cc-segment-navy">
        {CLIENT_VIEWS.map((v) => (
          <button
            key={v.key}
            type="button"
            onClick={() => onView(v.key)}
            aria-pressed={view === v.key}
            className={`cc-chip-btn text-[11px] ${
              view === v.key
                ? "bg-custom-white text-brand_navy"
                : "text-custom-white/95 hover:text-custom-white"
            }`}
          >
            {v.label}{" "}
            <span className="tabular-nums">{counts[v.key]}</span>
          </button>
        ))}
      </div>
      <div className="flex-1" />
      <HeaderIconButton
        onClick={onRefresh}
        title={pending ? "Your tickets have changed: refresh to see them" : "Refresh"}
        className={pending ? "bg-filter_active text-brand_navy_hover" : ""}
      >
        <ArrowPathIcon className="h-3.5 w-3.5" />
      </HeaderIconButton>
      <div className="h-4 w-px flex-shrink-0 bg-custom-white/15" />
      <div className="relative flex-shrink-0">
        <PageInfoButton page="help-desk" title={scopeText} />
      </div>
    </div>
  </div>
);

export default ClientHeader;
