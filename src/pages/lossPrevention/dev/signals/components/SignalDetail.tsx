// Hooks
import { useCallback, useMemo, useState } from "react";

// Utils
import { formatCurrency2 } from "../../../../../utils";
import { CTA_SEVERITY_CLASSES } from "../../../../../utils/severity";
import { formatMeasure, kpiCell } from "../../utils";
import { totalsOf, usualOf } from "../../utils/lines";
import { breakdownTiles, measureOf, USUAL_WEEKS } from "../../utils/signals";
import { itemRows, NEUTRAL_TONE } from "../utils";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpMetric, LpSubject } from "../../../../../features/dev/devLossPreventionSlice";
import type { Signal } from "../../interfaces";

// Components
import CtaStrip from "../../../../../components-dev/CtaStrip";
import KpiStrip from "../../components/KpiStrip";
import DetailCarousel from "../carousel/DetailCarousel";
import ItemsRail from "../items/ItemsRail";
import FindingCard from "./FindingCard";

interface SignalDetailProps {
  subject: LpSubject;
  signal: Signal;
  week: ExceptionLine[];
  usual: ExceptionLine[];
  metric: LpMetric;
  threshold: number;
  onSeeTransactions?: () => void;
}

/** One cashier, lane or hour: its reason line, its KPIs against its usual week, the finding and its tiles, and the carousel. */
const SignalDetail = ({ subject, signal, week, usual, metric, threshold, onSeeTransactions }: SignalDetailProps) => {
  const [itemsOpen, setItemsOpen] = useState<boolean>(false);
  const showItems = useCallback(() => setItemsOpen(true), []);
  const tiles = useMemo(() => breakdownTiles(signal, week, subject, threshold), [signal, week, subject, threshold]);
  const cells = useMemo(() => {
    const now = totalsOf(week);
    const was = usual.length ? usualOf(totalsOf(usual), USUAL_WEEKS) : null;
    const whole = (n: number) => String(Math.round(n));
    return [
      kpiCell("Transactions", now.trans, was?.trans ?? null, whole, threshold),
      kpiCell("Lines", now.lineCount, was?.lineCount ?? null, whole, threshold),
      kpiCell("Total", measureOf(now, metric), was ? measureOf(was, metric) : null, (n) => formatMeasure(n, metric), threshold),
      kpiCell("Avg ticket", now.avgTicket, was?.avgTicket ?? null, formatCurrency2, threshold),
    ];
  }, [week, usual, metric, threshold]);
  const tone = signal.grade === "ungraded" ? NEUTRAL_TONE : CTA_SEVERITY_CLASSES[signal.grade];
  const usualText = signal.usual ? `against its usual ${formatMeasure(measureOf(signal.usual, metric), metric)}` : "with no usual week yet";

  return (
    <div className="flex-1 min-w-0 flex flex-col relative">
      <CtaStrip
        tone={tone}
        label={signal.label}
        detail={
          <>
            {formatMeasure(measureOf(signal.totals, metric), metric)} {usualText}.
          </>
        }
      />
      <KpiStrip cells={cells} />
      <div className="flex-1 min-h-0 p-3 flex flex-col gap-3 bg-bkg">
        <FindingCard tiles={tiles} />
        <div className="flex-1 min-h-0 flex flex-col">
          <DetailCarousel subject={subject} week={week} usual={usual} metric={metric} onShowItems={showItems} />
        </div>
      </div>
      {onSeeTransactions && (
        <div className="flex justify-end px-3.5 py-2 border-t border-line_hair flex-shrink-0">
          <button onClick={onSeeTransactions} className="cc-btn-outline text-[12px] px-3 py-1.5">
            See these transactions
          </button>
        </div>
      )}
      {itemsOpen && <ItemsRail title={signal.label} items={itemRows(week, usual)} onClose={() => setItemsOpen(false)} />}
    </div>
  );
};

export default SignalDetail;
