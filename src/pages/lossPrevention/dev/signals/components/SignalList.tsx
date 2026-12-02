// Hooks
import { useState } from "react";

// Utils
import { PERF_SORT_HEADER } from "../../../../../components-dev/utils";
import { gradeCounts, metricFor } from "../../utils/signals";
import { SUBJECT_TITLE } from "../utils";

// Interfaces
import type { LpMetric, LpSubject } from "../../../../../features/dev/devLossPreventionSlice";
import type { SevFilter } from "../../../../../utils/severity";
import type { Signal } from "../../interfaces";

// Components
import SeverityChips from "../../../../../components-dev/SeverityChips";
import SignalRow from "./SignalRow";

interface SignalListProps {
  subject: LpSubject;
  rows: Signal[];
  metric: LpMetric;
  pickedKey: string | null;
  onPick: (key: string) => void;
}

/** A tab's list: every type, cashier, lane or hour graded against its own usual week, worst first, with its chips. A type with no dollars reads in qty. */
const SignalList = ({ subject, rows, metric, pickedKey, onPick }: SignalListProps) => {
  const [sev, setSev] = useState<SevFilter>("all");
  const counts = gradeCounts(rows);
  const visible = rows.filter((r) => sev === "all" || r.grade === sev);

  return (
    <div className="w-[345px] flex-shrink-0 border-r border-line_hair flex flex-col min-h-0">
      <div className="flex items-center gap-1.5 p-2 bg-fill_muted border-b border-line_hair flex-shrink-0">
        <SeverityChips value={sev} onChange={setSev} counts={{ critical: counts.critical, watch: counts.watch, healthy: counts.healthy }} />
        {counts.ungraded > 0 && <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-fill_track text-content">New ({counts.ungraded})</span>}
      </div>
      <div className="flex items-center gap-3 px-2.5 py-1.5 border-b border-line_hair flex-shrink-0">
        <span className="w-2 flex-shrink-0" />
        <span className={`${PERF_SORT_HEADER} flex-1`}>{SUBJECT_TITLE[subject]}</span>
        <span className={`${PERF_SORT_HEADER} w-9 text-right`}>Trans</span>
        <span className={`${PERF_SORT_HEADER} w-14 text-right`}>Total</span>
        <span className={`${PERF_SORT_HEADER} w-[84px] text-center`}>vs Usual</span>
      </div>
      <div className="cc-scroll">
        {visible.map((r) => (
          <SignalRow key={r.key} row={r} metric={subject === "type" ? metricFor(r.key, metric) : metric} selected={r.key === pickedKey} onPick={onPick} />
        ))}
      </div>
    </div>
  );
};

export default SignalList;
