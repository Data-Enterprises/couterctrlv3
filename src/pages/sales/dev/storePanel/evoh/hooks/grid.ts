// Hooks
import { useCallback, useEffect, useMemo, useState } from "react";
import { useAppDispatch } from "../../../../../../hooks";
import { useSalesCtx } from "../../../hooks";

// Redux
import { setEvohView } from "../../../../../../features/dev/devSalesLedgerSlice";

// Utils
import { nextSort, sortRows, type SortState } from "../../../../../../utils/useTriStateSort";
import { clampPage } from "../../utils/itemPaging";
import {
  colValue,
  evohBands,
  evohTotals,
  filterEvoh,
  isFiltered,
  pickRows,
  slideOf,
  slideOrder,
  SLIDES,
} from "../utils";
import { EMPTY_EVOH_VIEW } from "../utils/view";

// Interfaces
import type { EvohCol, EvohOpen, EvohPick, EvohRow, EvohSlide, EvohView } from "../interfaces";

/**
 * The EVOH grid's filters and what they leave: the five slides' lists, the
 * open one's page, and the KPIs, averages and bands that follow the grid.
 *
 * The column filters narrow every slide; `pick` is the slide showing, or All
 * items narrowed to a band. They are in the slice, so the Export window can
 * offer the same list, and clear when the tab closes. A change of any of them
 * closes the open item and starts again on page 1. `open` is what the
 * slide-out beside them shows.
 */
export const useEvohGrid = (rows: EvohRow[]) => {
  const dispatch = useAppDispatch();
  const { evohView: view } = useSalesCtx();
  const { upc, name, depts, pick } = view;
  const [sort, setSort] = useState<SortState<EvohCol>>(null);
  const [open, setOpen] = useState<EvohOpen | null>(null);
  const [pageSize, setPageSize] = useState<number>(100);
  const listKey = [pick, upc, name, depts.join("|"), sort?.col, sort?.dir, pageSize].join("~");
  const [paged, setPaged] = useState<{ key: string; page: number }>({ key: listKey, page: 0 });

  const at = slideOf(pick);
  const base = useMemo(
    () => filterEvoh(rows, { upc, name, depts }),
    [rows, upc, name, depts],
  );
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
  const deptOptions = useMemo(
    () =>
      [...new Set(rows.map((r) => r.subDept))]
        .sort((a, b) => a.localeCompare(b))
        .map((name) => ({ label: name, value: name })),
    [rows],
  );

  useEffect(
    () => () => {
      dispatch(setEvohView(EMPTY_EVOH_VIEW));
    },
    [dispatch],
  );

  const close = useCallback(() => setOpen(null), []);
  const setPick = useCallback(
    (next: EvohPick) => {
      dispatch(setEvohView({ pick: next }));
      setSort(null);
      close();
    },
    [dispatch, close],
  );
  const setFilter = useCallback(
    (next: Partial<Omit<EvohView, "pick">>) => {
      dispatch(setEvohView(next));
      close();
    },
    [dispatch, close],
  );
  const onSort = useCallback(
    (col: EvohCol) => {
      setSort((prev) => nextSort(prev, col));
      close();
    },
    [close],
  );
  const toggleItem = useCallback(
    (code: string) =>
      setOpen((prev) => (prev?.code === code ? null : { show: "item", code })),
    [],
  );

  return {
    view,
    pick,
    sort,
    open,
    openItem: open?.code ?? null,
    page,
    pageSize,
    at,
    slides,
    shown,
    totals,
    bands,
    deptOptions,
    narrowed: isFiltered(view),
    setFilter,
    setPick,
    onSort,
    toggleItem,
    close,
    setPage: (next: number) => {
      setPaged({ key: listKey, page: next });
      close();
    },
    setPageSize,
    clear: () => {
      setFilter({ upc: "", name: "", depts: [] });
      setPick(SLIDES[at].pick);
    },
  };
};
