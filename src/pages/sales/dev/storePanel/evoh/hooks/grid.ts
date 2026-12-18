// Hooks
import { useCallback, useMemo, useState } from "react";

// Utils
import { nextSort, sortRows, type SortState } from "../../../../../../utils/useTriStateSort";
import { clampPage } from "../../utils/itemPaging";
import {
  colValue,
  evohBands,
  evohTotals,
  filterEvoh,
  pickRows,
  scopeLabel,
  slideOf,
  slideOrder,
  SLIDES,
} from "../utils";

// Interfaces
import type { EvohCol, EvohPick, EvohRow, EvohSlide } from "../interfaces";

/**
 * The EVOH grid's filters and what they leave: the five slides' lists, the
 * open one's page, and the KPIs, averages and bands that follow the grid.
 *
 * The search and sub depts narrow every slide; `pick` is the slide showing, or
 * All items narrowed to a band or to what is flagged. A change of any of them
 * closes the open item and starts again on page 1.
 */
export const useEvohGrid = (rows: EvohRow[]) => {
  const [search, setSearchText] = useState<string>("");
  const [depts, setDeptList] = useState<string[]>([]);
  const [pick, setPickOnly] = useState<EvohPick>("all");
  const [sort, setSort] = useState<SortState<EvohCol>>(null);
  const [openItem, setOpenItem] = useState<string | null>(null);
  const [pageSize, setPageSize] = useState<number>(100);
  const listKey = [pick, search, depts.join("|"), sort?.col, sort?.dir, pageSize].join("~");
  const [paged, setPaged] = useState<{ key: string; page: number }>({ key: listKey, page: 0 });

  const at = slideOf(pick);
  const base = useMemo(() => filterEvoh(rows, search, depts), [rows, search, depts]);
  const lists = useMemo(
    () =>
      SLIDES.map((s, i) => {
        const showing = i === at;
        const of = showing ? pick : s.pick;
        const ordered = slideOrder(pickRows(base, of), of);
        return showing ? sortRows(ordered, sort, colValue) : ordered;
      }),
    [base, pick, at, sort],
  );
  const shown = lists[at];
  const page = clampPage(paged.key === listKey ? paged.page : 0, shown.length, pageSize);
  const slides = useMemo(
    (): EvohSlide[] =>
      SLIDES.map((s, i) => {
        const from = i === at ? page * pageSize : 0;
        return { ...s, rows: lists[i], page: lists[i].slice(from, from + pageSize) };
      }),
    [lists, at, page, pageSize],
  );
  const totals = useMemo(() => evohTotals(shown), [shown]);
  const bands = useMemo(() => evohBands(base), [base]);
  const flagged = useMemo(() => pickRows(base, "flag").length, [base]);
  const deptOptions = useMemo(
    () =>
      [...new Set(rows.map((r) => r.subDept))]
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ label: name, value: name })),
    [rows],
  );

  const setPick = useCallback((next: EvohPick) => {
    setPickOnly(next);
    setSort(null);
    setOpenItem(null);
  }, []);
  const onSort = useCallback((col: EvohCol) => {
    setSort((prev) => nextSort(prev, col));
    setOpenItem(null);
  }, []);
  const toggleItem = useCallback(
    (code: string) => setOpenItem((prev) => (prev === code ? null : code)),
    [],
  );

  return {
    search,
    depts,
    pick,
    sort,
    openItem,
    page,
    pageSize,
    at,
    slides,
    shown,
    totals,
    bands,
    flagged,
    deptOptions,
    narrowed: search.trim() !== "" || depts.length > 0 || SLIDES[at].pick !== pick,
    scope: scopeLabel(pick, depts, search),
    setSearch: (text: string) => {
      setSearchText(text);
      setOpenItem(null);
    },
    setDepts: (next: string[]) => {
      setDeptList(next);
      setOpenItem(null);
    },
    setPick,
    onSort,
    toggleItem,
    setPage: (next: number) => {
      setPaged({ key: listKey, page: next });
      setOpenItem(null);
    },
    setPageSize,
    clear: () => {
      setSearchText("");
      setDeptList([]);
      setPick(SLIDES[at].pick);
    },
  };
};
