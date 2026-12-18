interface SentFromProps {
  /** The page, the store or group, the dates: already without ids. */
  items: string[];
}

/** Where a ticket was sent from, as chips under its facts. Nothing when it says nothing. */
const SentFrom = ({ items }: SentFromProps) => {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-none items-center gap-2 border-b border-line_hair px-4 py-2">
      <span className="cc-caps flex-shrink-0 text-[10px]">Sent from</span>
      <span className="flex flex-wrap gap-1">
        {items.map((item) => (
          <span
            key={item}
            className="rounded border border-line_field bg-fill_muted px-1.5 py-0.5 text-[11.5px]"
          >
            {item}
          </span>
        ))}
      </span>
    </div>
  );
};

export default SentFrom;
