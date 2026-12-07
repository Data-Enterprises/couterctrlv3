import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import ItemBuyCost from "@/pages/sales/dev/storePanel/top200/item/components/ItemBuyCost";

describe("What it costs to buy", () => {
  it("holds the cost tiles' places while the cost history is read", () => {
    render(<ItemBuyCost detail={null} detailLoading />);
    expect(screen.getByRole("status").textContent).toBe("Loading cost history");
    expect(screen.queryByTestId("loading-indicator")).toBeNull();
    // Not the empty answer: nothing has come back yet.
    expect(screen.queryByText(/Nothing bought/)).toBeNull();
  });

  it("says nothing was bought once the read is back empty", () => {
    render(<ItemBuyCost detail={null} detailLoading={false} />);
    expect(screen.queryByRole("status")).toBeNull();
    expect(screen.getByText(/Nothing bought in the last/)).toBeTruthy();
  });
});
