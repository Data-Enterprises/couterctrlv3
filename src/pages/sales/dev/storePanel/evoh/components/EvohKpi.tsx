// Components
import Bar from "../../../../../../components-dev/skeleton/Bar";

interface EvohKpiProps {
  label: string;
  /** Null while it is on its way. */
  value: string | null;
  sub: string | null;
  hero?: boolean;
  negative?: boolean;
}

/** One figure of the KPI band, or bars where it will land. */
const EvohKpi = ({ label, value, sub, hero = false, negative = false }: EvohKpiProps) => (
  <div className="min-w-0 px-3 py-2 text-center">
    <div className="truncate text-[10px] cc-caps-strong">{label}</div>
    {value === null ? (
      <div className="flex flex-col items-center justify-center gap-2 h-[42px]">
        <Bar w="50%" h={14} />
        <Bar w="70%" h={9} />
      </div>
    ) : (
      <div className="animate-windowIn motion-reduce:animate-none">
        <div
          className={`h-[26px] leading-[26px] truncate font-bold tabular-nums ${
            hero ? "text-[18px]" : "text-[15px]"
          } ${negative ? "text-severity_critical_text" : "text-content"}`}
        >
          {value}
        </div>
        <div className="h-4 leading-4 truncate text-[11px] tabular-nums" title={sub ?? undefined}>
          {sub}
        </div>
      </div>
    )}
  </div>
);

export default EvohKpi;
