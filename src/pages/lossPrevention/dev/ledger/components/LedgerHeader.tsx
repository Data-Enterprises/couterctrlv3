// Hooks
import { useAppDispatch } from "../../../../../hooks";
import { useLossPreventionCtx } from "../../hooks";

// Redux
import { setMetric, setThreshold } from "../../../../../features/dev/devLossPreventionSlice";

// Utils
import { headerDeltaPill } from "../../../../../utils/severity";
import { formatChange, formatMeasure } from "../../utils";
import { QTY_TYPES } from "../../utils/signals";
import { METRIC_CHOICES, METRIC_LABEL } from "../utils";

// Components
import BackButton from "../../../../../components-dev/BackButton";
import PageInfoButton from "../../../../../components-dev/PageInfoButton";
import ThresholdFilter from "../../../../../components-dev/filters/ThresholdFilter";

interface LedgerHeaderProps {
  weekLabel: string;
  /** This week's dollars for the picked type. */
  total: number;
  /** Percent against the usual week; null with no usual week. */
  vsUsualPct: number | null;
  onOpenSearch: () => void;
}

/** The store list's navy header: the week, its exception total against the usual week, and a row with
 *  the search, the Amount / Qty switch, the threshold and the help button. */
const LedgerHeader = ({ weekLabel, total, vsUsualPct, onOpenSearch }: LedgerHeaderProps) => {
  const dispatch = useAppDispatch();
  const { metric, threshold, typeFilter } = useLossPreventionCtx();
  // A type with no dollars (No Sale) is always counted in qty.
  const qtyOnly = QTY_TYPES.has(typeFilter);
  // Up is the bad direction here, so the pill takes the colour of the opposite move.
  const pill = vsUsualPct === null ? null : headerDeltaPill(-vsUsualPct, 7, 7, "last week", true);

  return (
    <div className="cc-navy-panel-header flex flex-col gap-0">
      <div className="flex items-center gap-2 min-h-[26px]">
        <span className="cc-navy-title text-[13px] flex-shrink-0">{weekLabel}</span>
        <div className="flex-1" />
        <span className="text-[14px] cc-navy-title">{formatMeasure(total, metric)}</span>
        {pill && vsUsualPct !== null && (
          <span
            title="Against the usual week: the average of the two weeks before"
            className={`text-[12px] font-semibold px-2 py-0.5 rounded-full ${pill.cls}`}
          >
            vs usual {formatChange(vsUsualPct)}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 cc-navy-header-row">
        <BackButton onClick={onOpenSearch} helpAnchor="search" />

        <div className="w-px h-4 bg-custom-white/15 flex-shrink-0" />

        <div data-help="metric" className="flex items-center flex-shrink-0 rounded overflow-hidden" style={{ height: 22 }}>
          {METRIC_CHOICES.map((m) => (
            <button
              key={m}
              onClick={() => dispatch(setMetric(m))}
              disabled={qtyOnly && m === "amount"}
              title={qtyOnly && m === "amount" ? "No Sale has no dollars; it is counted in qty" : undefined}
              className="px-2.5 text-[10px] text-custom-white font-medium transition-colors h-full disabled:cursor-not-allowed disabled:opacity-50"
              style={{ background: metric === m ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.07)" }}
            >
              {METRIC_LABEL[m]}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <div data-help="threshold" className="flex items-center gap-1.5 flex-shrink-0">
          <span className="text-[11px] text-custom-white font-medium">Threshold</span>
          <ThresholdFilter
            value={threshold === null ? null : { op: "gt", amount: threshold }}
            onChange={(v) => dispatch(setThreshold(v?.amount ?? null))}
            suffix="%"
            showOp={false}
            inputWidth={40}
            variant="dark"
          />
        </div>

        <div className="w-px h-4 bg-custom-white/15 flex-shrink-0" />

        <div className="relative flex-shrink-0">
          <PageInfoButton page="loss-prevention" />
        </div>
      </div>
    </div>
  );
};

export default LedgerHeader;
