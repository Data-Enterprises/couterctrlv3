interface SplitBarRowProps {
  label: string;
  /** The open store's part of the bar, 0 to 1; the counterpart takes the rest. */
  share: number;
  hereText: string;
  theirsText: string;
}

/** One measure as one full-width bar split between the two stores by their share of the pair: even is the middle. */
const SplitBarRow = ({ label, share, hereText, theirsText }: SplitBarRowProps) => (
  <div className="grid grid-cols-[112px_minmax(0,1fr)] gap-2.5 items-center">
    <span className="text-[11px] cc-caps-strong">{label}</span>
    <span className="flex h-[22px] rounded overflow-hidden text-[11.5px] font-bold tabular-nums">
      <span className="flex items-center px-2 bg-brand_navy text-custom-white whitespace-nowrap overflow-hidden" style={{ width: `${share * 100}%` }}>
        <span className="truncate">{hereText}</span>
      </span>
      <span className="flex-1 flex items-center justify-end px-2 bg-store_compare_tint text-content whitespace-nowrap overflow-hidden">
        <span className="truncate">{theirsText}</span>
      </span>
    </span>
  </div>
);

export default SplitBarRow;
