import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ExportWindow from "@/components-dev/export/ExportWindow";
import OptionChips from "@/components-dev/export/OptionChips";
import PresetOption from "@/components-dev/export/PresetOption";
import { customSummary, datasetSummary, GRADE_CHIPS } from "@/components-dev/export/utils";

/* The one export window every dev page uses: closing, what a dataset shows, and the grades' colours. */

const open = (over: Partial<Parameters<typeof ExportWindow>[0]> = {}) => {
  const onClose = vi.fn();
  render(
    <ExportWindow subtitle="002 - Irvington" onClose={onClose} summary="Cashiers" disabled={false} onDownload={vi.fn()} {...over}>
      <p>body</p>
    </ExportWindow>,
  );
  return { onClose, outside: screen.getByRole("dialog").parentElement! };
};

describe("ExportWindow", () => {
  it("closes on a click outside, but not on a drag that started inside it", () => {
    const { onClose, outside } = open();
    fireEvent.mouseDown(screen.getByText("body"));
    fireEvent.click(outside);
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.mouseDown(outside);
    fireEvent.click(outside);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("stays open on a click outside where the page asks it to", () => {
    const { onClose, outside } = open({ closeOnBackdrop: false });
    fireEvent.mouseDown(outside);
    fireEvent.click(outside);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("has no Presets / Custom switch on a page with presets only", () => {
    open();
    expect(screen.queryByText("Custom")).toBeNull();
  });

  it("switches to Custom where the page has both", () => {
    const onMode = vi.fn();
    open({ mode: "presets", onMode });
    fireEvent.click(screen.getByText("Custom"));
    expect(onMode).toHaveBeenCalledWith("custom");
  });
});

describe("a dataset's options", () => {
  it("show only once it is ticked", () => {
    const option = (checked: boolean) => (
      <PresetOption label="Items" description="Every item" checked={checked} onToggle={vi.fn()}>
        <p>its options</p>
      </PresetOption>
    );
    const { rerender } = render(option(false));
    expect(screen.queryByText("its options")).toBeNull();
    rerender(option(true));
    expect(screen.getByText("its options")).toBeTruthy();
  });

  it("draw a grade that is on in its severity colours, and any other choice in the filter's", () => {
    render(
      <>
        <OptionChips label="Grades" chips={GRADE_CHIPS} on={(g) => g !== "watch"} onPick={vi.fn()} />
        <OptionChips label="Rows" chips={[{ id: "all", label: "All", count: 1196 }]} on={() => true} onPick={vi.fn()} />
      </>,
    );
    const cls = (name: string) => screen.getByRole("button", { name }).className;
    expect(cls("Critical")).toContain("bg-severity_critical_bg");
    expect(cls("Healthy")).toContain("bg-severity_healthy_bg");
    expect(cls("Watch")).not.toContain("severity_watch");
    expect(cls("All 1,196")).toContain("bg-filter_active");
  });
});

describe("what the footer says will download", () => {
  it("names one dataset, and counts several as one CSV or a file each", () => {
    expect(datasetSummary([])).toBe("Pick at least one dataset");
    expect(datasetSummary(["Cashiers"])).toBe("Cashiers");
    expect(datasetSummary(["Cashiers", "Lanes"])).toBe("2 datasets in one CSV");
    expect(datasetSummary(["Cashiers", "Lanes"], true)).toBe("2 files, one per dataset");
  });

  it("sizes a custom file, or says what is missing", () => {
    expect(customSummary(0, 0)).toBe("Pick at least one column");
    expect(customSummary(2, 0)).toBe("No rows to export");
    expect(customSummary(1, 1204)).toBe("1,204 rows, 1 column");
  });
});
