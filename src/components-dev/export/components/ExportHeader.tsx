// Components
import { XMarkIcon } from "@heroicons/react/20/solid";

interface ExportHeaderProps {
  title: string;
  /** What is being exported, in a line; the whole of it shows on hover. */
  subtitle: string;
  onClose: () => void;
}

/** An export window's navy title bar: its title, what is being exported, and close. */
const ExportHeader = ({ title, subtitle, onClose }: ExportHeaderProps) => (
  <div className="flex items-center gap-3 bg-brand_navy pl-5 pr-4 py-3.5 flex-shrink-0">
    <div className="flex-1 min-w-0">
      <p className="cc-navy-title text-[16px] leading-tight">{title}</p>
      <p
        title={subtitle}
        className="font-mono uppercase tracking-[0.06em] font-medium text-[10.5px] text-brand_line_2 truncate mt-1"
      >
        {subtitle}
      </p>
    </div>
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className="w-8 h-8 flex items-center justify-center rounded-full bg-custom-white/[0.12] hover:bg-custom-white/20 text-custom-white transition-colors flex-shrink-0"
    >
      <XMarkIcon className="w-4 h-4" />
    </button>
  </div>
);

export default ExportHeader;
