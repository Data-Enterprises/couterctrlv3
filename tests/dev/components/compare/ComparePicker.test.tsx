import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import ComparePicker from "@/components-dev/compare/ComparePicker";

/*
 * The store picker every Compare tab shares: rows in the page's order, a store
 * search, sortable columns, and a click that picks the counterpart.
 */

type Row = { id: string; name: string; number: string; gap: number };

const rows: Row[] = [
  { id: "a", name: "IGA 10", number: "10", gap: -500 },
  { id: "b", name: "IGA 15", number: "15", gap: 200 },
  { id: "c", name: "Priceless Foods 18", number: "18", gap: -50 },
];

const renderPicker = (onPick = vi.fn(), picked = "") =>
  render(
    <ComparePicker<Row, "gap">
      intro="How Glasgow stands against each store."
      rows={rows}
      keyOf={(r) => r.id}
      searchOf={(r) => [r.name, r.number]}
      columns={[{ col: "gap", label: "Gap" }]}
      sortValue={(r) => r.gap}
      gridCols="1fr 80px"
      minWidth={300}
      cells={(r) => (
        <>
          <span>{r.name}</span>
          <span>{r.gap}</span>
        </>
      )}
      isPicked={(r) => r.id === picked}
      onPick={onPick}
      rowTitle={(r) => `Compare against ${r.name}`}
    />,
  );

const names = () => screen.getAllByRole("button", { name: /IGA|Priceless/ }).map((b) => within(b).getAllByText(/./)[0].textContent);

describe("ComparePicker", () => {
  it("lists the stores in the page's order and picks one on click", () => {
    const onPick = vi.fn();
    renderPicker(onPick);
    expect(screen.getByText("How Glasgow stands against each store.")).toBeTruthy();
    expect(names()).toEqual(["IGA 10", "IGA 15", "Priceless Foods 18"]);
    fireEvent.click(screen.getByTitle("Compare against IGA 15"));
    expect(onPick).toHaveBeenCalledWith(rows[1]);
  });

  it("marks the picked store", () => {
    renderPicker(vi.fn(), "c");
    expect(screen.getByTitle("Compare against Priceless Foods 18").className).toContain("cc-row-selected");
    expect(screen.getByTitle("Compare against IGA 10").className).not.toContain("cc-row-selected");
  });

  it("sorts on a column", () => {
    renderPicker();
    fireEvent.click(screen.getByText("Gap"));
    const after = names();
    expect(after).not.toEqual(["IGA 10", "IGA 15", "Priceless Foods 18"]);
    expect([...after].sort()).toEqual(["IGA 10", "IGA 15", "Priceless Foods 18"]);
  });
});
