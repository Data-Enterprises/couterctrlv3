interface NotebookPairProps {
  mine: string;
  theirs: string;
}

/** The two stores a notebook reads, each with its colour dot, for the middle of the navy bar. */
const NotebookPair = ({ mine, theirs }: NotebookPairProps) => (
  <span className="flex items-center gap-2 min-w-0 justify-self-center text-[13px]">
    <span className="w-2.5 h-2.5 rounded-full bg-store_open flex-shrink-0" />
    <span className="font-bold text-custom-white truncate">{mine}</span>
    <span className="flex-shrink-0 font-semibold text-custom-white/95">vs</span>
    <span className="w-2.5 h-2.5 rounded-full bg-store_compare flex-shrink-0" />
    <span className="font-bold text-custom-white truncate">{theirs}</span>
  </span>
);

export default NotebookPair;
