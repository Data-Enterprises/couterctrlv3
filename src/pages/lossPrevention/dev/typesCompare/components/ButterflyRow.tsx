// Interfaces
import type { ButterflySide } from "../interfaces";

interface ButterflyRowProps {
  label: string;
  here: ButterflySide;
  theirs: ButterflySide;
}

/**
 * One measure as a mirrored pair: the open store's bar grows left, the counterpart's right, the label between them,
 * each on a light track that shows the full length either side could reach.
 */
const ButterflyRow = ({ label, here, theirs }: ButterflyRowProps) => (
  <div className="grid grid-cols-[minmax(0,1fr)_112px_minmax(0,1fr)] gap-2.5 items-center">
    <span className="flex items-center gap-1.5 min-w-0 text-[13px] font-bold text-content tabular-nums">
      <span className="whitespace-nowrap">{here.text}</span>
      <span className="flex-1 min-w-[48px] h-[18px] rounded-l bg-bkg flex justify-end">
        <span className={`h-full rounded-l ${here.tone}`} style={{ width: `${here.share * 100}%` }} />
      </span>
    </span>
    <span className="text-center text-[11px] cc-caps-strong">{label}</span>
    <span className="flex items-center gap-1.5 min-w-0 text-[13px] font-bold text-content tabular-nums">
      <span className="flex-1 min-w-[48px] h-[18px] rounded-r bg-bkg flex">
        <span className={`h-full rounded-r ${theirs.tone}`} style={{ width: `${theirs.share * 100}%` }} />
      </span>
      <span className="whitespace-nowrap">{theirs.text}</span>
    </span>
  </div>
);

export default ButterflyRow;
