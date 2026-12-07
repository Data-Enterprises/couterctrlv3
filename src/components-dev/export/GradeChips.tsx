// Utils
import { GRADE_CHIPS, NO_GRADES_HINT } from "./utils";

// Interfaces
import type { Severity } from "../../utils/severity";

// Components
import OptionChips from "./OptionChips";

interface GradeChipsProps {
  grades: Set<Severity>;
  onToggle: (grade: Severity) => void;
}

/** The grades a dataset keeps. They only filter: clearing the last one leaves the dataset ticked and says nothing will export. */
const GradeChips = ({ grades, onToggle }: GradeChipsProps) => (
  <OptionChips
    label="Grades"
    chips={GRADE_CHIPS}
    on={(g) => grades.has(g)}
    onPick={onToggle}
    hint={grades.size ? undefined : NO_GRADES_HINT}
  />
);

export default GradeChips;
