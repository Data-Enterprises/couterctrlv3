// Hooks
import { useMemo, useState } from "react";

// Utils
import { amount, tenth } from "../../utils/format";
import { movementWeeks, pace, WEEK_COLS, WEEK_HEADS } from "../utils";

// Interfaces
import type { MovementDetail } from "../../../interfaces";
import type { EvohRow } from "../../interfaces";

// Components
import RailSection from "../../components/RailSection";
import WeekLine from "./WeekLine";

interface ItemWeeksProps {
  row: EvohRow;
  detail: MovementDetail;
}

/** The 14 days as two weeks, one of them open to its days at a time. Both start
 *  closed. */
const ItemWeeks = ({ row: r, detail }: ItemWeeksProps) => {
  const [open, setOpen] = useState<string | null>(null);
  const weeks = useMemo(() => movementWeeks(detail, r.weighed), [detail, r.weighed]);
  const aDay = r.weighed ? amount(pace(r), true) : tenth(pace(r));
  return (
    <RailSection title="By week" aside={`${aDay} a day`}>
      <div className="tabular-nums">
        <div className={`${WEEK_COLS} h-[27px] border-b border-line_hair text-[10.5px] cc-caps`}>
          <span>Week</span>
          {WEEK_HEADS.map((h) => (
            <span key={h} className="text-right">
              {h}
            </span>
          ))}
        </div>
        {weeks.map((w) => (
          <WeekLine
            key={w.label}
            week={w}
            weighed={r.weighed}
            open={open === w.label}
            onToggle={() => setOpen(open === w.label ? null : w.label)}
          />
        ))}
      </div>
    </RailSection>
  );
};

export default ItemWeeks;
