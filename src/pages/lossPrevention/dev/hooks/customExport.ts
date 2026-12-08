// Hooks
import { useMemo, useState } from "react";

// Utils
import { flipped } from "../utils/csv";
import { customTable } from "../utils/customExport";

// Interfaces
import type { ExceptionLine } from "../../../../api/exceptionLines";

/** An export's Custom side: what is ticked to group by and to show, and the table they make of the lines. */
export const useCustomExport = (lines: ExceptionLine[]) => {
  const [dims, setDims] = useState<Set<string>>(new Set());
  const [figures, setFigures] = useState<Set<string>>(new Set());
  const table = useMemo(() => customTable(lines, dims, figures), [lines, dims, figures]);
  return {
    dims,
    toggleDim: (key: string) => setDims(flipped(dims, key)),
    figures,
    toggleFigure: (key: string) => setFigures(flipped(figures, key)),
    table,
  };
};
