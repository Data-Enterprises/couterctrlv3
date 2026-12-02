interface StoreKeysProps {
  mineName: string;
  theirsName: string;
}

/** The two stores' colour keys in the head: this store navy, the other slate, as every bar under it draws them. */
const StoreKeys = ({ mineName, theirsName }: StoreKeysProps) => (
  <span className="flex items-center gap-3 flex-shrink-0 min-w-0 text-[12px] text-content">
    {[
      { name: mineName, fill: "bg-brand_navy" },
      { name: theirsName, fill: "bg-store_compare" },
    ].map((k) => (
      <span key={k.fill} className="flex items-center gap-1.5 min-w-0">
        <span className={`w-2.5 h-2.5 rounded-sm flex-shrink-0 ${k.fill}`} />
        <span className="truncate max-w-[200px]">{k.name}</span>
      </span>
    ))}
  </span>
);

export default StoreKeys;
