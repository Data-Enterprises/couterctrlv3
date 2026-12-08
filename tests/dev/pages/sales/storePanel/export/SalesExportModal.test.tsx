import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { setupStore } from "@/store";
import { setExportSubDeptItems, setExportSubDeptName, type ExportSubDeptItem } from "@/features/dev/devSalesLedgerSlice";
import SalesExportModal from "@/pages/sales/dev/storePanel/export/SalesExportModal";

/* The store popup's export: what is ticked, what it still needs, and what the footer says will download. */

vi.mock("@/components/toasts/hooks/useToast", () => ({ useToast: () => ({ error: vi.fn(), warn: vi.fn() }) }));

const open = () => {
  const store = setupStore();
  store.dispatch(setExportSubDeptName("Dairy"));
  store.dispatch(setExportSubDeptItems([{} as ExportSubDeptItem]));
  render(
    <Provider store={store}>
      <SalesExportModal
        onClose={vi.fn()}
        storeName="104 Oakdale"
        dateLabel="week"
        days={[]}
        storeId={104}
        storeNumber="104"
        startDate="2026-11-23"
        endDate="2026-11-29"
      />
    </Provider>,
  );
};
const tick = (name: RegExp) => fireEvent.click(screen.getByRole("checkbox", { name }));
const download = () => screen.getByRole("button", { name: /download csv/i });

describe("SalesExportModal", () => {
  it("starts with nothing ticked and says so", () => {
    open();
    expect(screen.getByText("Pick at least one dataset")).toBeInTheDocument();
    expect(download()).toBeDisabled();
  });

  it("names the one dataset, then counts them", () => {
    open();
    tick(/weekly summary/i);
    expect(download()).toBeEnabled();
    tick(/hourly breakdown/i);
    expect(screen.getByText("2 datasets in one CSV")).toBeInTheDocument();
  });

  it("gives Items Sold its dates once it is ticked, and holds a range that is too long", () => {
    open();
    expect(screen.getByText("Pick dates")).toBeInTheDocument();
    expect(screen.queryByLabelText("Items Sold from")).toBeNull();
    tick(/items sold/i);
    expect(screen.getByLabelText("Items Sold from")).toHaveValue("2026-11-23");
    fireEvent.change(screen.getByLabelText("Items Sold from"), { target: { value: "2026-01-01" } });
    expect(screen.getByText(/items sold takes \d+ days or fewer/i)).toBeInTheDocument();
    expect(download()).toBeDisabled();
  });

  it("starts Sub Dept Items on every grade, and leaves it out of the file with none", () => {
    open();
    tick(/sub dept items/i);
    const grades = ["Critical", "Watch", "Healthy"].map((g) => screen.getByRole("button", { name: g }));
    grades.forEach((g) => expect(g).toHaveAttribute("aria-pressed", "true"));
    grades.forEach((g) => fireEvent.click(g));
    expect(screen.getByRole("checkbox", { name: /sub dept items/i })).toBeChecked();
    expect(download()).toBeDisabled();
  });
});
