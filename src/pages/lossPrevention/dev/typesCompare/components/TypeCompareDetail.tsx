// Utils
import { COMPARE_NOTE_TONE } from "../../../../../components-dev/compare/utils";
import { CTA_SEVERITY_CLASSES } from "../../../../../utils/severity";
import { kpiMeasure } from "../../utils";
import { formatRate, RATE_LABEL } from "../../utils/rates";
import { typeFindings, typeGates, typeTone } from "../utils";

// Interfaces
import type { TypeCompareRow } from "../interfaces";

// Components
import { CheckCircleIcon, ExclamationCircleIcon, ExclamationTriangleIcon } from "@heroicons/react/20/solid";
import Block from "../../../../../components-dev/compare/Block";
import Measure from "../../../../../components-dev/compare/Measure";
import Tile from "../../../../../components-dev/compare/Tile";
import CtaStrip from "../../../../../components-dev/CtaStrip";

interface TypeCompareDetailProps {
  row: TypeCompareRow;
  hereName: string;
  theirsName: string;
  /** The counterpart's number, for the checks. */
  theirsShort: string;
}

/**
 * The picked type as a report, as Sales' Sub dept compare: the strip with the finding behind it, the three checks
 * with Investigate beside them, and this week against the counterpart.
 */
const TypeCompareDetail = ({ row, hereName, theirsName, theirsShort }: TypeCompareDetailProps) => {
  const sev = typeTone(row);
  const tone = sev === "ungraded" ? COMPARE_NOTE_TONE : CTA_SEVERITY_CLASSES[sev];
  const Icon = sev === "critical" ? ExclamationTriangleIcon : sev === "watch" ? ExclamationCircleIcon : sev === "healthy" ? CheckCircleIcon : null;
  const fmt = (v: number) => kpiMeasure(v, row.metric);
  const whole = (v: number) => kpiMeasure(v, "qty");
  const showRate = row.here.rate !== null && row.theirs.rate !== null;

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
      <CtaStrip
        tone={tone}
        icon={Icon ? <Icon className={`w-4 h-4 flex-shrink-0 ${tone.text}`} /> : null}
        label={<span className="text-[14px]">{row.type}</span>}
        detail={
          <ul className="list-disc pl-4 flex flex-col gap-0.5">
            {typeFindings(row, theirsName).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        }
      />

      <div className="flex-1 min-h-0 overflow-auto thin-scrollbar px-4 py-3 flex flex-col">
        <Block
          title="Where it breaks down"
          action={
            <button
              disabled
              title="LP Investigate is built next"
              className="cc-btn-primary text-[12px] font-bold whitespace-nowrap disabled:cursor-not-allowed"
            >
              Investigate
            </button>
          }
        >
          <div className="grid grid-cols-3 gap-2.5">
            {typeGates(row, theirsShort).map((g) => (
              <Tile key={g.label} gate={g} />
            ))}
          </div>
        </Block>

        <Block title={`This week against ${theirsName}`}>
          <div className="flex flex-col gap-2.5">
            <Measure title={row.metric === "qty" ? "Qty" : "Amount"} mine={row.here.now} theirs={row.theirs.now} us={hereName} them={theirsName} fmt={fmt} better="less" />
            <Measure
              title="Transactions"
              mine={row.here.totals?.trans ?? 0}
              theirs={row.theirs.totals?.trans ?? 0}
              us={hereName}
              them={theirsName}
              fmt={whole}
              better="less"
            />
            {showRate && (
              <Measure
                title={RATE_LABEL[row.metric]}
                mine={row.here.rate ?? 0}
                theirs={row.theirs.rate ?? 0}
                us={hereName}
                them={theirsName}
                fmt={(v) => formatRate(v, row.metric)}
                better="less"
              />
            )}
          </div>
        </Block>
      </div>
    </div>
  );
};

export default TypeCompareDetail;
