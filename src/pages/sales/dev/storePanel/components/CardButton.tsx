// Hooks
import { useCursorTip } from "../../../../../components-dev/tooltip/useCursorTip";

// Components
import CursorTip from "../../../../../components-dev/tooltip/CursorTip";

interface CardButtonProps {
  label: string;
  /** What its tip says, where the label needs one. */
  tip?: string;
  onClick: () => void;
}

/**
 * A stat card's own button, top right of its title: Summary's View items, and
 * EVOH's View breakdown. Its tip follows the mouse like the hour chart's.
 */
const CardButton = ({ label, tip: text, onClick }: CardButtonProps) => {
  const { tip, track, clear } = useCursorTip<true>();
  return (
    <>
      <button
        type="button"
        onClick={onClick}
        onMouseMove={track(true)}
        onMouseLeave={clear}
        className="flex-none px-2.5 py-1 rounded-md bg-brand_navy hover:bg-brand_navy_hover text-custom-white text-[12px] font-semibold transition-colors"
      >
        {label}
      </button>
      {tip && text && <CursorTip lines={[text]} x={tip.x} y={tip.y} />}
    </>
  );
};

export default CardButton;
