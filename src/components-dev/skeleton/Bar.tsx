interface BarProps {
  w?: string;
  /** Pixels, or a share of the parent's height ("40%"). */
  h?: number | string;
  /** On a navy header, where the light grey would glare. */
  onNavy?: boolean;
}

/**
 * One shimmering bar, the house shape for a figure on its way.
 *
 * Widths are passed rather than random: a random width reshuffles on every
 * render and makes a waiting block flicker.
 */
const Bar = ({ w = "100%", h = 12, onNavy = false }: BarProps) => (
  <span
    className={`block rounded animate-pulse ${onNavy ? "bg-custom-white/20" : "bg-fill_track"}`}
    style={{ width: w, height: h }}
    aria-hidden
  />
);

export default Bar;
