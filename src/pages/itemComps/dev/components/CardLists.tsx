// Hooks
import { useCardSearch } from "../hooks";

// Utils
import { SIDES } from "../utils";
import { askedFor, swapName } from "../utils/card";
import { plural } from "../utils/lists";
import { readUpcFile } from "../utils/upcs";
import { searchScope } from "../utils/weeks";

// Interfaces
import type { Side } from "../../../../components-dev/compare/interfaces";
import type { UpcFile } from "../../../../interfaces/itemComps";
import type { BoxProblem, BoxSearch } from "../interfaces";

// Components
import FileRow from "./FileRow";
import ListBox from "./ListBox";

interface CardListsProps {
  boxes: Record<Side, string>;
  /** The boxes as they were read. */
  searches: Record<Side, BoxSearch | null>;
  file: UpcFile | null;
  problems: Partial<Record<Side, BoxProblem>>;
  onBoxes: (boxes: Record<Side, string>) => void;
  onFile: (file: UpcFile | null) => void;
  onEnter: () => void;
}

/** The search card's two lists, and the CSV their names pick items from. A CSV can be dropped anywhere on them. */
const CardLists = ({
  boxes,
  searches,
  file,
  problems,
  onBoxes,
  onFile,
  onEnter,
}: CardListsProps) => {
  const scope = searchScope(useCardSearch()());

  const pick = async (picked: File | undefined) => {
    if (!picked) return;
    const read = await readUpcFile(picked);
    onFile(read);
    const [A, B, ...more] = Object.keys(read.lists);
    if (A && B && !more.length && !boxes.A.trim() && !boxes.B.trim())
      onBoxes({ A, B });
  };

  /** A problem stands until the box, the file, the store or the date changes. */
  const problemOf = (side: Side) => {
    const problem = problems[side];
    const asked = [side, undefined].map((s) => askedFor(scope, file, boxes, s));
    return problem && asked.includes(problem.asked) ? problem : null;
  };
  const noteOf = (search: BoxSearch | null) =>
    search?.kind === "upcs"
      ? plural(search.upcs.length, "UPC")
      : search?.kind === "names" && search.names.length > 1
        ? plural(search.names.length, "name")
        : "";

  return (
    <div
      className="flex flex-col gap-3"
      data-help="card-lists"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        if (!e.dataTransfer.files.length) return;
        e.preventDefault();
        void pick(e.dataTransfer.files[0]);
      }}
    >
      {SIDES.map((side) => {
        const problem = problemOf(side);
        const example = side === "A" ? "coke" : "pepsi";
        return (
          <ListBox
            key={side}
            side={side}
            value={boxes[side]}
            note={noteOf(searches[side])}
            placeholder={
              file
                ? `Item name in the CSV (${example})`
                : `Item name (${example}) or UPCs`
            }
            problem={problem}
            onChange={(value) => onBoxes({ ...boxes, [side]: value })}
            onEnter={onEnter}
            onTry={(form) =>
              onBoxes({
                ...boxes,
                [side]: swapName(boxes[side], problem?.name ?? "", form),
              })
            }
          />
        );
      })}
      <FileRow
        file={file}
        onPick={(picked) => void pick(picked)}
        onRemove={() => onFile(null)}
      />
    </div>
  );
};

export default CardLists;
