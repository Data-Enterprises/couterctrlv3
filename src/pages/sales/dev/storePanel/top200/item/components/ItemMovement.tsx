// Hooks
import { useItemMovement } from "../../../hooks/movement";

// Utils
import { MOVEMENT_FAILED } from "../../../utils/movement";

// Components
import Bar from "../../../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../../../components-dev/skeleton/SkeletonStatus";

interface ItemMovementProps {
  code: string;
}

/** Unit movement: what was received and sold over the last 14 days, and the
 *  count between them. */
const ItemMovement = ({ code }: ItemMovementProps) => {
  const { status, dates, figures } = useItemMovement(code, true);

  return (
    <div data-help="item-movement" className="px-4 py-2.5 border-b border-line_hair">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-bold uppercase tracking-wide text-content/95">
          Unit movement
        </span>
        <span className="text-[11.5px] text-content/95">
          14 days &middot; {dates}
        </span>
      </div>

      {status === "loading" && (
        <div aria-busy="true" className="grid grid-cols-3 gap-2 mt-2">
          <SkeletonStatus label="Loading unit movement" />
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex flex-col gap-1.5 rounded-md bg-bkg px-2.5 py-2">
              <Bar w="70%" h={10} />
              <Bar w="50%" h={16} />
            </div>
          ))}
        </div>
      )}

      {status === "error" && (
        <p className="text-[13px] text-content/95 leading-snug mt-1.5">
          {MOVEMENT_FAILED}
        </p>
      )}

      {status === "ready" && (
        <div className="grid grid-cols-3 gap-2 mt-2">
          {figures.map((f) => (
            <div key={f.label} className="rounded-md bg-bkg px-2.5 py-2">
              <div className="text-[11px] text-content/95">{f.label}</div>
              <div className="text-[14.5px] font-semibold text-content tabular-nums">
                {f.value}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ItemMovement;
