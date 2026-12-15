// Utils
import { DESK_SECTIONS } from "../utils";

// Interfaces
import type { DeskSection } from "../../../../../features/dev/devTicketsSlice";

// Components
import HeaderIconButton from "../../../../../components-dev/HeaderIconButton";
import PageInfoButton from "../../../../../components-dev/PageInfoButton";
import { ArrowPathIcon, PlusIcon } from "@heroicons/react/20/solid";

interface DeskHeaderProps {
  section: DeskSection;
  onSection: (section: DeskSection) => void;
  /** A newer list is held: Refresh shows it. */
  pending: boolean;
  onRefresh: () => void;
  /** Techs, for someone who can add one. */
  onAdd?: () => void;
}

/** The navy header over the desk's list: the heading, then Queue | Closed | Techs, Add a tech (Techs), Refresh and help. */
const DeskHeader = ({ section, onSection, pending, onRefresh, onAdd }: DeskHeaderProps) => (
  <div className="cc-navy-panel-header flex flex-none flex-col gap-0">
    <div className="flex min-h-[26px] items-center gap-2">
      <span className="flex-shrink-0 text-[13px] cc-navy-title">Help desk</span>
    </div>
    <div className="flex items-center gap-2 cc-navy-header-row">
      <div data-help="desk-sections" className="cc-segment-navy">
        {DESK_SECTIONS.map((s) => (
          <button
            key={s.key}
            type="button"
            onClick={() => onSection(s.key)}
            aria-pressed={section === s.key}
            className={`cc-chip-btn text-[11px] ${
              section === s.key
                ? "bg-custom-white text-brand_navy"
                : "text-custom-white/95 hover:text-custom-white"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="flex-1" />
      {onAdd && (
        <HeaderIconButton onClick={onAdd} title="Add a tech">
          <PlusIcon className="h-3.5 w-3.5" />
        </HeaderIconButton>
      )}
      <HeaderIconButton
        onClick={onRefresh}
        title={pending ? "The queue has moved: refresh to see it" : "Refresh"}
        className={pending ? "bg-filter_active text-brand_navy_hover" : ""}
      >
        <ArrowPathIcon className="h-3.5 w-3.5" />
      </HeaderIconButton>
      <div className="h-4 w-px flex-shrink-0 bg-custom-white/15" />
      <div className="relative flex-shrink-0">
        <PageInfoButton page="help-desk" />
      </div>
    </div>
  </div>
);

export default DeskHeader;
