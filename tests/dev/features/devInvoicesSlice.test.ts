import { describe, expect, it } from "vitest";
import reducer, {
  clearInvoiceEdits,
  editInvoiceField,
  revertInvoiceField,
  setInvoicesFile,
  setInvoicesSent,
  setInvoicesStore,
  toggleSuggestedCorrections,
  undoHandCorrection,
  type InvoicesState,
} from "@/features/dev/devInvoicesSlice";
import type { InvoiceEdit } from "@/pages/invoices/dev/vendors/awg/applyEdit";

type Action = Parameters<typeof reducer>[1];

const run = (state: InvoicesState, ...actions: Action[]): InvoicesState =>
  actions.reduce(reducer, state);

const fresh = () =>
  reducer(
    undefined,
    setInvoicesFile({ fileName: "ELVC9100.txt", fileText: "x", storeid: 1008 }),
  );

const cost = (value: string, rowIndex = 0): InvoiceEdit => ({
  docId: "9098-0210986",
  kind: "line",
  field: "cost_ext",
  value,
  rowIndex,
});

/** The corrections in order, the suggested set by name. */
const shown = (state: InvoicesState) =>
  state.edits.map((edit) => (edit.kind === "suggested" ? "suggested" : edit.value));

describe("devInvoicesSlice: Ctrl+Z", () => {
  it("steps a field back to what it held before, then to the file's value", () => {
    let state = run(fresh(), editInvoiceField(cost("10.00")), editInvoiceField(cost("12.00")));
    expect(shown(state)).toEqual(["12.00"]);
    state = run(state, undoHandCorrection());
    expect(shown(state)).toEqual(["10.00"]);
    state = run(state, undoHandCorrection());
    expect(shown(state)).toEqual([]);
  });

  it("puts back a correction removed with Backspace", () => {
    const { rowIndex, docId, kind, field } = cost("10.00");
    const state = run(
      fresh(),
      editInvoiceField(cost("10.00")),
      revertInvoiceField({ docId, kind, field, rowIndex }),
      undoHandCorrection(),
    );
    expect(shown(state)).toEqual(["10.00"]);
  });

  it("brings back every correction discarded at once", () => {
    const state = run(
      fresh(),
      editInvoiceField(cost("10.00")),
      editInvoiceField(cost("5.00", 1)),
      clearInvoiceEdits(),
      undoHandCorrection(),
    );
    expect(shown(state)).toEqual(["10.00", "5.00"]);
  });

  it("leaves the suggested corrections on when they were turned on after", () => {
    const state = run(
      fresh(),
      editInvoiceField(cost("10.00")),
      toggleSuggestedCorrections(),
      undoHandCorrection(),
    );
    expect(shown(state)).toEqual(["suggested"]);
  });

  it("leaves them off when they were turned off after", () => {
    const state = run(
      fresh(),
      toggleSuggestedCorrections(),
      editInvoiceField(cost("10.00")),
      toggleSuggestedCorrections(),
      undoHandCorrection(),
    );
    expect(shown(state)).toEqual([]);
  });

  it("keeps corrections either side of the suggested set in their order", () => {
    const state = run(
      fresh(),
      editInvoiceField(cost("10.00")),
      toggleSuggestedCorrections(),
      editInvoiceField(cost("5.00", 1)),
      undoHandCorrection(),
    );
    expect(shown(state)).toEqual(["10.00", "suggested"]);
  });

  it("does nothing with nothing to undo", () => {
    const state = fresh();
    expect(run(state, undoHandCorrection())).toEqual(state);
  });

  it("starts over with a new file", () => {
    const state = run(
      fresh(),
      editInvoiceField(cost("10.00")),
      setInvoicesFile({ fileName: "other.txt", fileText: "y", storeid: 1008 }),
    );
    expect(state.undo).toEqual([]);
  });
});

describe("devInvoicesSlice: the file's store", () => {
  it("keeps the store the file was read for", () => {
    expect(fresh().storeid).toBe(1008);
  });

  it("takes another store, and the file reads as unsent again", () => {
    const sent = run(
      fresh(),
      setInvoicesSent({ key: "invoicelines_export_1008_x.csv" }),
    );
    expect(sent.sentAt).not.toBeNull();
    expect(sent.sentKey).toBe("invoicelines_export_1008_x.csv");
    const moved = run(sent, setInvoicesStore(2002));
    expect(moved.storeid).toBe(2002);
    expect(moved.sentAt).toBeNull();
  });

  it("starts with no store", () => {
    expect(reducer(undefined, { type: "init" }).storeid).toBe(0);
  });
});
