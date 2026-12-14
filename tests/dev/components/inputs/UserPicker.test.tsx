import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { matchUsers, pickUsers } from "@/components-dev/utils";
import UserPicker from "@/components-dev/inputs/UserPicker";
import type { User } from "@/interfaces";
import type { PickUser } from "@/components-dev/interfaces";

/*
 * Sign in as's username box: a list of people by name and username, narrowed
 * as you type, picked by click or by keys.
 */

const PEOPLE: PickUser[] = [
  { username: "acole", name: "Avery Cole" },
  { username: "mreyes", name: "Morgan Reyes" },
  { username: "tjsmith", name: "Tj Smith" },
];

const Harness = ({ users = PEOPLE }: { users?: PickUser[] | null }) => {
  const [value, setValue] = useState<string>("");
  return <UserPicker label="Username" value={value} onChange={setValue} users={users} />;
};

const box = () => screen.getByRole("combobox") as HTMLInputElement;

describe("UserPicker", () => {
  it("lists everyone by name and username when the box is clicked", () => {
    render(<Harness />);
    fireEvent.focus(box());
    expect(screen.getAllByRole("option")).toHaveLength(3);
    expect(screen.getByText("Morgan Reyes")).toBeTruthy();
    expect(screen.getByText("mreyes")).toBeTruthy();
  });

  it("narrows by name or username as you type", () => {
    render(<Harness />);
    fireEvent.change(box(), { target: { value: "rey" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Morgan Reyesmreyes"]);
    fireEvent.change(box(), { target: { value: "tjs" } });
    expect(screen.getByText("Tj Smith")).toBeTruthy();
  });

  it("puts the picked person's username in the box", () => {
    render(<Harness />);
    fireEvent.focus(box());
    fireEvent.mouseDown(screen.getByText("Avery Cole"));
    expect(box().value).toBe("acole");
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  // A browser removes the row before the document hears the click, so a
  // modal's outside-click check would read the pick as a click outside it.
  it("keeps the pick's click from reaching the page, so a modal stays open", () => {
    render(<Harness />);
    fireEvent.focus(box());
    const heard = vi.fn();
    document.addEventListener("mousedown", heard);
    fireEvent.mouseDown(screen.getByText("Avery Cole"));
    document.removeEventListener("mousedown", heard);
    expect(heard).not.toHaveBeenCalled();
    expect(box().value).toBe("acole");
  });

  it("moves with the arrow keys and picks on Enter", () => {
    render(<Harness />);
    fireEvent.focus(box());
    fireEvent.keyDown(box(), { key: "ArrowDown" });
    fireEvent.keyDown(box(), { key: "Enter" });
    expect(box().value).toBe("mreyes");
  });

  it("closes the list on Escape", () => {
    render(<Harness />);
    fireEvent.focus(box());
    fireEvent.keyDown(box(), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("says when nobody matches, and while the list loads", () => {
    const { unmount } = render(<Harness />);
    fireEvent.change(box(), { target: { value: "zzz" } });
    expect(screen.getByText("Nobody by that name or username.")).toBeTruthy();
    unmount();
    render(<Harness users={null} />);
    fireEvent.focus(box());
    expect(screen.getByText("Loading users...")).toBeTruthy();
  });
});

describe("pickUsers / matchUsers", () => {
  const user = (username: string, first: string, last: string, active = 1) =>
    ({ username, first_name: first, last_name: last, active }) as unknown as User;

  it("keeps active people, leaves you out, and sorts by name", () => {
    const list = pickUsers(
      [user("zed", "Zed", "Young"), user("me", "My", "Self"), user("old", "Old", "One", 0), user("abe", "", "")],
      "ME",
    );
    expect(list).toEqual([
      { username: "abe", name: "abe" },
      { username: "zed", name: "Zed Young" },
    ]);
  });

  it("matches on either name or username, case aside", () => {
    expect(matchUsers(PEOPLE, "SMITH").map((u) => u.username)).toEqual(["tjsmith"]);
    expect(matchUsers(PEOPLE, "  ")).toHaveLength(3);
  });
});
