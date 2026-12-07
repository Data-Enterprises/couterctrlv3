// Hooks
import { useCallback, useMemo, useState } from "react";

// Utils
import { formatCurrency2 } from "../../../../../utils";
import { CTA_SEVERITY_CLASSES } from "../../../../../utils/severity";
import { formatMeasure, kpiCell, kpiMeasure } from "../../utils";
import { totalsOf, usualOf } from "../../utils/lines";
import { rateKpiCell, rateOf } from "../../utils/rates";
import { breakdownTiles, measureOf, USUAL_WEEKS } from "../../utils/signals";
import { itemRows } from "../../utils/rows";
import { NEUTRAL_TONE } from "../utils";

// Interfaces
import type { ExceptionLine } from "../../../../../api/exceptionLines";
import type { LpMetric, LpSubject } from "../../../../../features/dev/devLossPreventionSlice";
import type { SalesTotals, Signal } from "../../interfaces";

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
  /** The store's sales for the same days, given for a type: its fourth KPI is then the exception rate, not the average ticket. */
  rateSales?: { week: SalesTotals; usual: SalesTotals };
  onSeeTransactions?: () => void;
  /** Opens this one's investigation: a cashier's, from the Cashiers tab. */
  onInvestigate?: () => void;
}

/** One type, cashier, lane or hour: its reason line, its KPIs against its usual week, the finding and its tiles, and the carousel. */
const SignalDetail = ({ subject, signal, week, usual, metric, threshold, rateSales, onSeeTransactions, onInvestigate }: SignalDetailProps) => {
  const [itemsOpen, setItemsOpen] = useState<boolean>(false);
  const showItems = useCallback(() => setItemsOpen(true), []);
  const tiles = useMemo(() => breakdownTiles(signal, week, subject, threshold), [signal, week, subject, threshold]);
  const cells = useMemo(() => {
    const now = totalsOf(week);
    const was = usual.length ? usualOf(totalsOf(usual), USUAL_WEEKS) : null;
    const whole = (n: number) => String(Math.round(n));
    return [
      kpiCell("Transactions", now.trans, was?.trans ?? null, whole, threshold),
      kpiCell("Qty", now.qty, was?.qty ?? null, whole, threshold),
      kpiCell("Total", measureOf(now, metric), was ? measureOf(was, metric) : null, (n) => kpiMeasure(n, metric), threshold),
      rateSales
        ? rateKpiCell(rateOf(now, rateSales.week, metric), was ? rateOf(was, rateSales.usual, metric) : null, metric, threshold)
        : kpiCell("Avg ticket", now.avgTicket, was?.avgTicket ?? null, formatCurrency2, threshold),
    ];
  }, [week, usual, metric, threshold, rateSales]);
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
      <div className="flex-1 min-h-0 flex flex-col bg-custom-white">
        <FindingCard tiles={tiles} onSeeTransactions={onSeeTransactions} onInvestigate={onInvestigate} />
        <div className="flex-1 min-h-0 flex flex-col">
          <DetailCarousel subject={subject} week={week} usual={usual} metric={metric} threshold={threshold} onShowItems={showItems} />
        </div>
      </div>
      {itemsOpen && <ItemsRail title={signal.label} items={itemRows(week, usual)} onClose={() => setItemsOpen(false)} />}
    </div>
  );
};

export default SignalDetail;
