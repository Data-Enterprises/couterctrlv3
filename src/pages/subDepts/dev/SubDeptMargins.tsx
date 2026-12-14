// Hooks
import { useEffect, useRef, useState } from "react";
import { useAppDispatch } from "../../../hooks";
import { useToast } from "../../../components/toasts/hooks/useToast";
import {
  useSubMarginCtx,
  useSubMarginActions,
  useSubMarginState,
  useParams,
} from "./hooks";

// Redux
import {
  setSubDeptGrade,
  setLoadingGrades,
  setStoreSalesTotals,
  setWeekTrendMargins,
  setWeekTrendMarginsLY,
  setAvailableStoreNumbers,
  setSelectedStoreNumber,
  resetSubDeptGrades,
} from "../../../features/dev/devSubMarginSlice";

// API
import { type RollupRow } from "../../../api/rollup";

// Utils
import { PERF_LIST_COLS } from "../../../components-dev/skeleton/utils";
import { setDates, getLYDate } from "../../../utils/dates";
import { onlyStoreNumber, storeNumbersIn } from "../../../utils/storeIdentity";
import {
  ALL_SUB_DEPTS,
  computeStoreDayMatched,
  computeSubDeptGrade,
  computeTotalsGrade,
  deriveSubDepts,
  emptyRaw,
  fetchAllPages,
  fetchSafe,
  fetchTotals,
  groupBySubDept,
  groupTotalsBySubDept,
  inRange,
  storeCoverage,
} from "./utils";
import { costCols, itemCols } from "./utils/gridColumns";

// Interfaces
import type { JsonError } from "../../../interfaces";
import type { RawSearch, SubDeptEntry } from "./interfaces";

// Components
import ExportModal from "../../../components-dev/modals/ExportModal";
import PageSkeleton from "../../../components-dev/skeleton/PageSkeleton";
import ItemPerfMobile from "../../../components-dev/itemPerf/ItemPerfMobile";
import MarginPerfLeftPanel from "./components/MarginPerfLeftPanel";
import MarginPerfRightPanel from "./components/MarginPerfRightPanel";
import SmDevSearchOverlay from "./components/SmDevSearchOverlay";
import SmDevEntryCard from "./components/SmDevEntryCard";
import ItemFilterModal from "./itemFilter/ItemFilterModal";

/** The Sub Dept Margins page: the store and week search card, a loading state, then the sub dept list on the
 *  left and the selected sub dept's margin panel on the right, with the export and item filter pop-ups. */
const SubDeptMargins = () => {
  const ctx = useSubMarginCtx();
  const dispatch = useAppDispatch();
  const actions = useSubMarginActions();
  const sm = useSubMarginState();
  const toast = useToast();
  const paramsFor = useParams();
  const [searchOpen, setSearchOpen] = useState(false);
  const [notice, setNotice] = useState<string | undefined>(undefined);

  // Raw responses for the current search, plus the location they're being
  // presented as. Refs, not state: the async fetch callbacks below need the
  // live values, and nothing renders off them directly.
  const rawRef = useRef<RawSearch>(emptyRaw());
  /** The latest search; answers for an older one are dropped. */
  const searchRef = useRef(0);
  const { selectedStoreNumber, subDeptGrades } = useSubMarginState();
  const scopeRef = useRef<string | null>(selectedStoreNumber);
  scopeRef.current = selectedStoreNumber;

  // null = show every location combined ("Both").
  //
  // Strict once a location is chosen. This used scopeToStoreNumber, which
  // leaves an array alone when it holds fewer than two numbers -- so a period
  // only one location traded in (a last year 370 has no history for and 369
  // does) came back as the OTHER location's rows rather than as no
  // comparison. Found while giving Vendors the same split.
  const scoped = <T extends { store_number: string }>(rows: T[]): T[] =>
    scopeRef.current ? onlyStoreNumber(rows, scopeRef.current) : rows;

  // The weekly and sub_sales chains run in parallel and both carry
  // store_number, so either can be first back. Whichever it is establishes the
  // locations; the other then scopes against the same answer instead of
  // racing it and deriving half the page combined and half scoped.
  const discoveredRef = useRef(false);
  const discoverLocations = (
    rows: { store_number: string }[],
    preferredNumber?: string | null,
  ) => {
    if (discoveredRef.current || rows.length === 0) return;
    discoveredRef.current = true;
    const numbers = storeNumbersIn(rows);
    dispatch(setAvailableStoreNumbers(numbers));
    // Default to the first location rather than the combined view — that's
    // what lines this page up with Sales, which has no combined row at all.
    if (numbers.length > 1) {
      const wanted =
        preferredNumber === null
          ? null
          : preferredNumber !== undefined && numbers.includes(preferredNumber)
            ? preferredNumber
            : numbers[0];
      scopeRef.current = wanted;
      dispatch(setSelectedStoreNumber(wanted));
    }
  };

  // The ungraded rebuild, shared with Vendors — same fetch and screen, a
  // different list open first. mobile/devMobile is still on disk to compare.
  if (ctx.isMobile)
    return (
      <ItemPerfMobile
        dimension="subdept"
        title="Sub Dept Margins"
        listLabel="Sub depts"
      />
    );

  // Re-present the cached search as a different location. No network — every
  // raw response is already in rawRef, including sub depts that only exist at
  // the other location.
  const handleStoreNumberChange = (storeNumber: string | null) => {
    scopeRef.current = storeNumber;
    dispatch(setSelectedStoreNumber(storeNumber));
    // rawRef is component-local, so a remount (route change, hot reload) empties
    // it while Redux still holds the results. Deriving from an empty cache would
    // overwrite Redux with an empty list and strand the user on the entry card,
    // so refetch instead — keeping the location just picked.
    if (rawRef.current.totals.ty.length === 0) {
      handleSearch(storeNumber);
      return;
    }
    // The previously selected sub dept may not trade at this location.
    dispatch(actions.setSelectedSubDeptKey(null));
    dispatch(resetSubDeptGrades());
    if (rawRef.current.itemsReady) deriveFromItems();
    else deriveFromTotals();
  };

  /**
   * The list from the department totals, before the item rows land.
   *
   * The same steps as `deriveFromItems`, on the rollup: the store header, the
   * coverage, the department list and every grade. The figures agree with the
   * item rows' by construction; only the items themselves are missing, and
   * `deriveFromItems` fills them in when they arrive.
   */
  const deriveFromTotals = () => {
    const raw = rawRef.current;
    const ty = scoped(raw.totals.ty);
    const lw = scoped(raw.totals.lw);
    const ly = scoped(raw.totals.ly);

    dispatch(setStoreSalesTotals(computeStoreDayMatched(ty, lw, ly)));
    const coverage = storeCoverage(ty, lw, ly);

    const tyBy = groupTotalsBySubDept(ty);
    const lwBy = groupTotalsBySubDept(lw);
    const lyBy = groupTotalsBySubDept(ly);

    const subDepts: SubDeptEntry[] = [...tyBy.entries()]
      .map(([key, rows]) => ({
        id: Number(rows[0].key),
        key,
        desc: rows.find((r) => r.name)?.name ?? "",
      }))
      .sort((a, b) => a.id - b.id || a.desc.localeCompare(b.desc));
    dispatch(actions.setSubDepts(subDepts));

    for (const sd of subDepts) {
      dispatch(
        setSubDeptGrade({
          key: sd.key,
          grade: computeTotalsGrade(
            tyBy.get(sd.key) ?? [],
            lyBy.get(sd.key) ?? [],
            lwBy.get(sd.key) ?? [],
            coverage,
          ),
        }),
      );
    }
  };

  /**
   * Everything the page shows, derived from the three item reads.
   *
   * Shared by the search and the location switch so the two cannot drift —
   * they used to hold two copies of this arithmetic, and a location switch
   * quietly recomputing something differently is the kind of fault nobody
   * reports because both numbers look plausible.
   */
  const deriveFromItems = () => {
    const raw = rawRef.current;
    const ty = scoped(raw.items.ty);
    const lw = scoped(raw.items.lw);
    const ly = scoped(raw.items.ly);

    // Store header, day-matched, summed from the same rows the departments are
    // built from — so the header and the list below it cannot disagree.
    dispatch(setStoreSalesTotals(computeStoreDayMatched(ty, lw, ly)));

    // Once for the store; every department grades against the same coverage.
    const coverage = storeCoverage(ty, lw, ly);

    const tyBy = groupBySubDept(ty);
    const lwBy = groupBySubDept(lw);
    const lyBy = groupBySubDept(ly);

    const subDepts = deriveSubDepts(ty);
    dispatch(actions.setSubDepts(subDepts));
    // The totals phase keyed a merged department-0 row (the rollup groups by
    // number only); clear it so it isn't counted beside the split rows.
    dispatch(resetSubDeptGrades());

    for (const sd of subDepts) {
      dispatch(
        setSubDeptGrade({
          key: sd.key,
          grade: computeSubDeptGrade(
            tyBy.get(sd.key) ?? [],
            lyBy.get(sd.key) ?? [],
            lwBy.get(sd.key) ?? [],
            coverage,
          ),
        }),
      );
    }
  };

  // preferredNumber keeps the user's chosen location across a forced refetch;
  // omitted on a fresh search, which defaults to the first location.
  const handleSearch = (preferredNumber?: string | null) => {
    dispatch(actions.requerySubDeptMargins());
    dispatch(actions.setLoadingSubDepts(true));
    setNotice(undefined);
    rawRef.current = emptyRaw();
    scopeRef.current = null;
    discoveredRef.current = false;
    // A search started after this one makes every answer below stale.
    const search = ++searchRef.current;
    // A new search takes the picker's date and records it; a location refetch
    // stays on the searched week.
    const fresh = preferredNumber === undefined;
    if (fresh) dispatch(actions.setSearchedDate(ctx.singleDate));
    const params = paramsFor(fresh ? ctx.singleDate : ctx.weekDate);
    // Shift the whole selected window back 7 days. The old end-13 → end-7 form
    // ignored params.start, so any range that wasn't exactly 7 days fetched a
    // mismatched LW span.
    const lwStart = setDates(new Date(`${params.start}T12:00:00`), 7);
    const lwEnd = setDates(new Date(`${params.end}T12:00:00`), 7);

    /**
     * Two paginated `subs/subs` reads: the this-year/last-week span, and last
     * year.
     *
     * This is now the page's only source. It previously ran three
     * `sales/weekly` for the store header, three `subs/sub_sales` for the
     * department list and Sales-metric totals, and three-per-department
     * `subs/subs` for margin — nine calls plus a fan-out that put hundreds of
     * requests in flight from one search.
     *
     * Collapsing to one source is possible because the three endpoints were
     * reconciled on the backend: `subs/subs` now carries the `SUBD` ring type
     * alongside `ITEM`, so summing item rows gives the same store and
     * department totals the other two reported. Every field the page needs —
     * store number, date, department, sales, tax, quantity, cost — is on these
     * rows already.
     */
    dispatch(setLoadingGrades(true));

    /**
     * The list first, from `subs/rollup`.
     *
     * The same two spans, summed per department per location per day on the
     * server: ~40 KB rather than every item row, so the list, the grades and
     * the store header draw at once. The item reads below are unchanged and
     * run alongside; when they land they replace these grades with the full
     * ones (same figures, plus the items and the no-cost counts), and
     * `loadingGrades` stays on until then so the right panel and the export
     * say so.
     */
    let itemsDone = false;
    Promise.all([
      fetchTotals(
        ctx.url,
        ctx.token,
        lwStart,
        params.end,
        params.useGroups,
        params.searchValue,
        params.singleStore,
      ),
      fetchTotals(
        ctx.url,
        ctx.token,
        getLYDate(params.start),
        getLYDate(params.end),
        params.useGroups,
        params.searchValue,
        params.singleStore,
      ),
    ])
      .then(([span, ly]) => {
        // The items won the race; they already drew everything.
        if (itemsDone || search !== searchRef.current) return;
        const within = (rows: RollupRow[], start: string, end: string) =>
          rows.filter((r) => r.sale_date >= start && r.sale_date <= end);
        const ty = within(span, params.start, params.end);
        rawRef.current.totals = {
          ty,
          lw: within(span, lwStart, lwEnd),
          ly,
        };
        if (ty.length === 0) return;
        discoverLocations(ty, preferredNumber);
        deriveFromTotals();
        dispatch(actions.setLoadingSubDepts(false));
      })
      .catch(() => {
        // Not fatal: the item reads still draw the page, as they always did.
      });

    Promise.all([
      // This year and last week in one read. Last week is the same window
      // shifted back seven days, so the two spans touch — and overlap once the
      // window runs longer than a week — which makes `[lwStart, end]` a single
      // continuous range covering both. Splitting it by date afterwards costs
      // nothing and gives exactly what two reads gave.
      //
      // On a 28-day window that is 35 days of rows instead of 56: fewer calls
      // and a smaller download, not a trade between them.
      fetchAllPages(
        ctx.url,
        ctx.token,
        ALL_SUB_DEPTS,
        lwStart,
        params.end,
        params.useGroups,
        params.searchValue,
        params.singleStore,
      ),
      // Last year cannot join them — it is a year away, not adjacent.
      fetchSafe(
        ctx.url,
        ctx.token,
        ALL_SUB_DEPTS,
        getLYDate(params.start),
        getLYDate(params.end),
        params.useGroups,
        params.searchValue,
        params.singleStore,
      ),
    ])
      .then(([span, ly]) => {
        if (search !== searchRef.current) return;
        itemsDone = true;
        // A row in the overlap belongs to both sets, which is what two separate
        // reads produced — the filters are independent, not a partition.
        const ty = inRange(span, params.start, params.end);
        const lw = inRange(span, lwStart, lwEnd);
        rawRef.current.items = { ty, lw, ly };
        rawRef.current.itemsReady = true;

        if (ty.length === 0) {
          setNotice("No sub departments came back for this search.");
          return;
        }

        // Locations come off the same rows as everything else now, so the
        // page can no longer establish them from one endpoint and then
        // scope a second against a different answer.
        discoverLocations(ty, preferredNumber);
        deriveFromItems();
      })
      .catch((err: JsonError) => {
        if (search !== searchRef.current) return;
        // With the totals on screen the list stands; only the items failed.
        if (rawRef.current.totals.ty.length > 0) {
          toast.error("Couldn't load the item rows. Search again to retry.");
          return;
        }
        dispatch(setStoreSalesTotals(null));
        toast.error(err.message ?? "Could not load sub department margins");
      })
      .finally(() => {
        if (search !== searchRef.current) return;
        dispatch(actions.setLoadingSubDepts(false));
        dispatch(setLoadingGrades(false));
      });
  };

  // Seed week 1 from pre-fetched grade when sub dept is selected, then lazy-fetch weeks 2-4
  /**
   * Seed the selected sub dept's weeks from the grade the search already built.
   *
   * This used to fire seven `subs/subs` calls. Six of them filled weeks 3 and 4
   * of TY and LY, read only by the `SmDev*` display components the `MarginPerf*`
   * refactor replaced — plus an LW week 4 that had no reader anywhere in the
   * codebase. The seventh fetched TY week 2, which is simply last week, and the
   * search had already put those rows in the grade as `lwWeekOneMargins`,
   * `scoped()` exactly the way the fetch was.
   *
   * So selecting a department now costs nothing: every figure on screen comes
   * out of state the search populated. Vendors has always worked this way, which
   * is why it never made this call.
   *
   * The `lastFetchedTrendKey` cache went with them. It existed only to stop
   * those fetches refiring on remount, and there is nothing left to refire.
   */
  useEffect(() => {
    if (ctx.selectedSubDeptKey == null) return;
    const grade = subDeptGrades[ctx.selectedSubDeptKey];
    if (!grade) return;

    dispatch(setWeekTrendMargins({ data: grade.tyWeekOneMargins, week: 1 }));
    dispatch(setWeekTrendMarginsLY({ data: grade.lyWeekOneMargins, week: 1 }));
    // Week 2 is last week — the day sidebar's LW column, and the only one of
    // the old weeks 2-4 anything still reads.
    dispatch(setWeekTrendMargins({ data: grade.lwWeekOneMargins, week: 2 }));
    dispatch(actions.setSelectedWeek(1));
    dispatch(actions.setSelectedWeekDay(""));
    // The grade object changes once, when the item rows replace the totals
    // grade, and the open department's items have to follow.
  }, [
    ctx.selectedSubDeptKey,
    subDeptGrades[ctx.selectedSubDeptKey ?? ""]?.tyWeekOneMargins,
  ]);

  useEffect(() => {
    dispatch(actions.resetFilters());
  }, [sm.subDeptGridView]);

  const handleClose = () => {
    dispatch(actions.setOpenExportModal(false));
    dispatch(actions.setOpenCostExportModal(false));
  };

  if (ctx.subDepts.length === 0 && !ctx.loadingSubDepts) {
    return (
      <div className="w-full select-none min-h-[calc(100vh-3rem)]">
        <SmDevEntryCard onSearch={handleSearch} notice={notice} />
      </div>
    );
  }

  if (ctx.loadingSubDepts) {
    return (
      <PageSkeleton
        label="Loading sub departments"
        listWidth="35%"
        listCols={PERF_LIST_COLS}
        dot
        detailFigures={4}
      />
    );
  }

  return (
    <div className="w-full p-4 select-none min-h-[calc(100vh-3rem)] max-h-[calc(100vh-3rem)] overflow-hidden">
      <ExportModal
        resizable
        isOpen={sm.openExportModal}
        columns={itemCols}
        data={sm.filteredItemGridData}
        onClose={handleClose}
      />
      <ExportModal
        resizable
        isOpen={sm.openCostExportModal}
        columns={costCols}
        data={sm.filteredCostGridData}
        onClose={handleClose}
      />
      <ItemFilterModal />

      {searchOpen && (
        <SmDevSearchOverlay
          onSearch={() => {
            setSearchOpen(false);
            handleSearch();
          }}
          onClose={() => setSearchOpen(false)}
        />
      )}

      <div className="flex gap-4 h-[calc(100vh-5rem)]">
        <MarginPerfLeftPanel
          onSearchOpen={() => setSearchOpen(true)}
          onStoreNumberChange={handleStoreNumberChange}
        />
        <MarginPerfRightPanel />
      </div>
    </div>
  );
};

export default SubDeptMargins;
