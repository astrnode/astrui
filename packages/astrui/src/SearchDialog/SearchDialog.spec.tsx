import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SearchDialog } from "./SearchDialog.js";

afterEach(cleanup);

describe("SearchDialog", () => {
  const items = [
    { id: "button", title: "Button", description: "Clickable control" },
    { id: "table", title: "Data table", description: "Structured rows" },
  ];

  it("selects the keyboard-highlighted item and provides the query", () => {
    const onSelect = vi.fn();
    const onClose = vi.fn();
    render(
      <SearchDialog open items={items} onSelect={onSelect} onClose={onClose} />,
    );
    const search = screen.getByRole("combobox", { name: "Search" });

    fireEvent.keyDown(search, { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: /Data table/ })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    fireEvent.change(search, { target: { value: "clickable" } });
    fireEvent.keyDown(search, { key: "Enter" });

    expect(onSelect).toHaveBeenCalledWith(items[0], "clickable");
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("does not select anything when there are no matches", () => {
    const onSelect = vi.fn();
    render(
      <SearchDialog open items={items} onSelect={onSelect} onClose={vi.fn()} />,
    );
    const search = screen.getByRole("combobox");

    fireEvent.change(search, { target: { value: "unknown" } });
    fireEvent.keyDown(search, { key: "ArrowUp" });
    fireEvent.keyDown(search, { key: "Enter" });

    expect(screen.getByRole("status")).toHaveTextContent("No matching items");
    expect(onSelect).not.toHaveBeenCalled();
  });
});
