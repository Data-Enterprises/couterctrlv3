/** One hour's bar on the hourly card: this week's figure and its usual. */
export interface HourBar {
  hour: number;
  label: string;
  now: number;
  usual: number;
}

/** A fact beside the hourly chart: its label and value. */
export interface HourFact {
  label: string;
  value: string;
}
