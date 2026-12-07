/** A change beside a figure: "Prior +3.2%", green up and red down. */
export interface FigureTag {
  text: string;
  up: boolean;
}

/** One of the five figures across the report. */
export interface Figure {
  key: string;
  label: string;
  /** What it was before, or why that isn't there. */
  sub: string;
  value: string;
  tags: FigureTag[];
}
