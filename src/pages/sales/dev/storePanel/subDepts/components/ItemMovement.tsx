// Hooks
import { useItemMovement } from "../../hooks/movement";

// Utils
import { MOVEMENT_FAILED } from "../../utils/movement";

// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";
import SkeletonStatus from "../../../../../../components-dev/skeleton/SkeletonStatus";

interface ItemMovementProps {
  code: string;
}

/** The open item's unit movement, under its row: received, sold and the count
 *  between them over the last 14 days. */
const ItemMovement = ({ code }: ItemMovementProps) => {
  const { status, dates, figures } = useItemMovement(code);

  return (
    <div data-help="sub-item-movement" className="pl-[38px] pr-3 pb-2.5">
      <div className="flex items-baseline justify-between gap-2 mb-[5px]">
        <span className="cc-caps-strong text-[10px]">Unit movement (14 days)</span>
        <span className="text-[11px] text-content">{dates}</span>
      </div>

      {status === "loading" && <SkeletonStatus label="Loading unit movement" />}
      {status === "error" ? (
        <p className="text-[12px] text-content">{MOVEMENT_FAILED}</p>
      ) : (
        <div
          aria-busy={status === "loading"}
          className="grid grid-cols-3 divide-x divide-brand_navy/15 rounded-md border border-brand_navy/15 bg-custom-white text-center"
        >
          {status === "loading"
            ? Array.from({ length: 3 }, (_, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5 px-2 py-1.5">
                  <Bar w="60%" h={10} />
                  <Bar w="40%" h={14} />
                </div>
              ))
            : figures.map((f) => (
                <div key={f.label} className="min-w-0 px-2 py-1.5">
                  <div className="cc-caps-strong text-[10px]">{f.label}</div>
                  <div className="text-[13px] font-semibold text-content tabular-nums">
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
