/** One step in a notebook's tab bar: its name and its conclusion, or null while it waits for data. */
export interface NotebookStep<K extends string> {
  key: K;
  title: string;
  answer: string | null;
}
