// Utils
import { rosterSummary, techGroups } from "../utils";

// Interfaces
import type { TicketTech } from "../../../../../../api/tickets";

// Components
import TextFilter from "../../../../../../components-dev/filters/TextFilter";
import SkeletonRows from "../../../../../../components-dev/skeleton/SkeletonRows";
import TechListRow from "./TechListRow";

interface TechListProps {
  /** Every tech this reader sees, for the summary. */
  roster: TicketTech[] | null;
  /** The ones that match the search. */
  shown: TicketTech[];
  query: string;
  setQuery: (query: string) => void;
  pick: number | null;
  onPick: (techId: number) => void;
  problem: string | null;
}

/** The roster under the desk header: a search, the summary, and the techs in Active and Inactive. */
const TechList = ({ roster, shown, query, setQuery, pick, onPick, problem }: TechListProps) => (
  <>
    <div data-help="techs-list" className="flex flex-none flex-col gap-1.5 border-b border-line_hair px-3 py-2">
      <TextFilter value={query} onChange={setQuery} placeholder="Find a tech by name, username or code" />
      {roster && <span className="text-[12px]">{rosterSummary(roster)}</span>}
    </div>
    <div className="cc-scroll">
      {problem && <div className="cc-notice m-2.5 text-[12px]">{problem}</div>}
      {roster === null && !problem && (
        <SkeletonRows label="Reading the roster" rows={6} cols={["40px"]} subline />
      )}
      {roster !== null && shown.length === 0 && (
        <p className="p-4 text-center text-[12px]">
          {query.trim() ? "Nobody on the desk matches that search." : "Nobody is on the desk."}
        </p>
      )}
      {techGroups(shown).map((g) => (
        <div key={g.name}>
          <div className="flex items-center gap-2 border-b border-line_hair bg-fill_soft px-3 py-1.5 text-[12.5px] font-semibold">
            {g.name}
            <span className="text-[11px] font-normal tabular-nums">{g.techs.length}</span>
          </div>
          {g.techs.map((t) => (
            <TechListRow key={t.tech_id} tech={t} selected={t.tech_id === pick} onPick={onPick} />
          ))}
        </div>
      ))}
    </div>
  </>
);

export default TechList;
