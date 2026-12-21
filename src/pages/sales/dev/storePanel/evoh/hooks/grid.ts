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
import type {
  EvohBreakdown,
  EvohCol,
  EvohOpen,
  EvohPick,
  EvohRow,
  EvohSlide,
  EvohView,
} from "../interfaces";

/**
 * The EVOH grid's filters and what they leave: the five slides' lists, the
 * open one's page, and the KPIs and averages that follow the grid.
 *
 * The column filters narrow every slide; `pick` is the slide showing, or All
 * items narrowed to a band. They are in the slice, so the Export window can
 * offer the same list, and clear when the tab closes. A change of any of them
 * closes the open item and starts again on page 1. `open` is what the
 * slide-out shows: a breakdown stays there as the grid changes, following it.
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
  // Whatever sub dept is picked, so a breakdown can offer the others.
  const everyDept = useMemo(() => filterEvoh(rows, { upc, name, depts: [] }), [rows, upc, name]);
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

  const closeItem = useCallback(
    () => setOpen((prev) => (prev?.show === "item" ? null : prev)),
    [],
  );
  const setFilter = useCallback(
    (next: Partial<EvohView>) => {
      dispatch(setEvohView(next));
      if (next.pick) setSort(null);
      closeItem();
    },
    [dispatch, closeItem],
  );
  const setPick = useCallback((next: EvohPick) => setFilter({ pick: next }), [setFilter]);
  const onSort = useCallback(
    (col: EvohCol) => {
      setSort((prev) => nextSort(prev, col));
      closeItem();
    },
    [closeItem],
  );
  const toggleItem = useCallback(
    (code: string) =>
      setOpen((prev) =>
        prev?.show === "item" && prev.code === code ? null : { show: "item", code },
      ),
    [],
  );

  return {
    view,
    pick,
    sort,
    open,
    openItem: open?.show === "item" ? open.code : null,
    page,
    pageSize,
    at,
    slides,
    shown,
    totals,
    base,
    everyDept,
    deptOptions,
    narrowed: isFiltered(view),
    setFilter,
    setPick,
    onSort,
    toggleItem,
    openBreakdown: (show: EvohBreakdown) => setOpen({ show }),
    close: () => setOpen(null),
    setPage: (next: number) => {
      setPaged({ key: listKey, page: next });
      closeItem();
    },
    setPageSize,
    clear: () => setFilter({ upc: "", name: "", depts: [], pick: SLIDES[at].pick }),
  };
};
