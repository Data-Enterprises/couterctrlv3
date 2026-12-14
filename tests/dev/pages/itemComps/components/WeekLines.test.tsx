import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import WeekLines from "@/pages/itemComps/dev/components/WeekLines";

const week = (end: string, ...values: (number | null)[]) => ({ days: { start: end, end }, values });
const lines = [
  { name: "Coke", fill: "bg-brand_navy" },
  { name: "Pepsi", fill: "bg-brand_slate_2" },
];

describe("the week chart", () => {
  it("draws each week as a bar for each thing compared, standing on zero", () => {
    render(
      <WeekLines
        lines={lines}
        weeks={{ now: [week("2026-12-05", 10, 5), week("2026-12-12", null, 0)], prior: [] }}
        prior="in"
        readouts={{}}
        show={String}
        tick={String}
      />,
    );
    const bars = [...screen.getByRole("img").querySelectorAll("span.bg-brand_navy, span.bg-brand_slate_2")]
      .filter((b) => b.closest(".grid"))
      .map((b) => (b as HTMLElement).style.height);
    expect(bars).toEqual(["100%", "50%", "0%", "0%"]);
    expect(screen.getByText("0")).toBeInTheDocument();
  });
});
