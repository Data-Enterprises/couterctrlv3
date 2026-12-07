interface SkeletonStatusProps {
  /** What is loading, read out by screen readers. */
  label: string;
  /** Progress worth showing ("Building tracker · 3 of 12 weeks"). */
  progress?: string;
}

/**
 * What a skeleton is waiting for: always read out, and shown only when it
 * carries progress, since the bars already say something is coming.
 */
const SkeletonStatus = ({ label, progress }: SkeletonStatusProps) =>
  progress ? (
    <p
      role="status"
      className="flex items-center gap-2 px-3 py-2 text-[12px] text-content/95"
    >
      <span
        className="w-2 h-2 rounded-full bg-brand_navy_hover animate-pulse flex-shrink-0"
        aria-hidden
      />
      {progress}
    </p>
  ) : (
    <p role="status" className="sr-only">
      {label}
    </p>
  );

export default SkeletonStatus;
