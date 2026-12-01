// Hooks
import { useMemo } from "react";
import { useLossPreventionCtx } from "../../hooks";
import { useStoreSignals } from "../../hooks/totals";

// Utils
import { formatPct } from "../../../../../utils/severity";
import { formatMeasure, signedMeasure } from "../../utils";
import { groupDayCards, storeRowsForDay } from "../../utils/days";
import { gradeCounts, gradeRows, measureOf, nameStores, pctChange, shareRows } from "../../utils/signals";

// Interfaces
import type { ShareTile } from "../interfaces";

/**
 * The group view's figures: each store's share of the group's exceptions
 * against its usual share, the five tiles and the day cards. A picked day
 * re-grades every store on that day against the same weekday's usual.
 */
export const useGroupShare = () => {
  const ctx = useLossPreventionCtx();
  const { rows: weekRows, threshold } = useStoreSignals();
  const { pickedDay, groupDays, typeFilter, metric, assignedStores, params } = ctx;

  const graded = useMemo(() => {
    if (!pickedDay || !groupDays) return weekRows;
    const { week, before } = storeRowsForDay(groupDays.byDay, pickedDay, typeFilter);
    return nameStores(gradeRows(week, before, metric, threshold), assignedStores);
  }, [pickedDay, groupDays, typeFilter, metric, threshold, assignedStores, weekRows]);

  const counted = useMemo(() => graded.filter((r) => r.usual && measureOf(r.usual, metric) > 0), [graded, metric]);
  const share = useMemo(
    () =>
      shareRows(
        counted.map((r) => ({ key: r.key, label: r.label, ty: measureOf(r.totals, metric), usual: measureOf(r.usual!, metric) })),
      ),
    [counted, metric],
  );

  const days = useMemo(
    () => (groupDays ? groupDayCards(groupDays.byDay, params.lpStart, typeFilter, metric, (n) => formatMeasure(n, metric)) : null),
    [groupDays, params.lpStart, typeFilter, metric],
  );

  const tiles = useMemo<ShareTile[]>(() => {
    const ty = counted.reduce((s, r) => s + measureOf(r.totals, metric), 0);
    const usual = counted.reduce((s, r) => s + measureOf(r.usual!, metric), 0);
    const vs = pctChange(ty, usual);
    const trans = counted.reduce((s, r) => s + r.totals.trans, 0);
    const usualTrans = counted.reduce((s, r) => s + (r.usual?.trans ?? 0), 0);
    const setAside = graded.length - counted.length;
    const rise = [...counted].sort(
      (a, b) => measureOf(b.totals, metric) - measureOf(b.usual!, metric) - (measureOf(a.totals, metric) - measureOf(a.usual!, metric)),
    )[0];
    const riseBy = rise ? measureOf(rise.totals, metric) - measureOf(rise.usual!, metric) : 0;
    const counts = gradeCounts(graded);
    return [
      { label: "Group exceptions", value: formatMeasure(ty, metric), sub: vs === null ? "no usual week" : `${formatPct(vs)} vs usual week` },
      {
        label: "Stores counted",
        value: String(counted.length),
        sub: setAside ? `${setAside} set aside | no usual week` : "all have a usual week",
        title: setAside ? "A store with nothing in the two weeks before has no usual share to compare with." : undefined,
      },
      { label: "Transactions", value: String(trans), sub: `usual ${Math.round(usualTrans)}` },
      {
        label: "Biggest rise",
        value: riseBy > 0 ? signedMeasure(riseBy, metric) : "none",
        sub: riseBy > 0 ? rise.label : "no store is over its usual",
      },
      { label: "Standing", value: `${counts.critical} critical`, sub: `${counts.watch} watch | ${counts.healthy} ok` },
    ];
  }, [counted, graded, metric]);

  return { graded, share, days, tiles, threshold };
};
