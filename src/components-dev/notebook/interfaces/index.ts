/** One step in a notebook's tab bar: its name and its conclusion, or null while it waits for data. */
export interface NotebookStep<K extends string> {
  key: K;
  title: string;
  answer: string | null;
}

/** One file a notebook can export: its name, what is in it, and the download. */
export interface NotebookExport {
  label: string;
  what: string;
  onPick: () => void;
}
