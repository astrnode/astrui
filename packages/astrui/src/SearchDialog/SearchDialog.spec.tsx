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

it("handles an inactive dialog, wraps upward, and supports pointer selection after clearing", () => {
  const items = [{ id: "a", title: "Alpha" }, { id: "b", title: "Beta" }];
  const onSelect = vi.fn();
  const onClose = vi.fn();
  const { rerender } = render(<SearchDialog open={false} items={items} onSelect={onSelect} onClose={onClose} />);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  rerender(<SearchDialog open items={items} onSelect={onSelect} onClose={onClose} />);
  const field = screen.getByRole("combobox");
  fireEvent.keyDown(field, { key: "ArrowUp" });
  expect(screen.getByRole("option", { name: "Beta" })).toHaveAttribute("aria-selected", "true");
  fireEvent.keyDown(field, { key: "x" });
  expect(onSelect).not.toHaveBeenCalled();
  fireEvent.change(field, { target: { value: "Bet" } });
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(field).toHaveValue("");
  const beta = screen.getByRole("option", { name: "Beta" });
  fireEvent.mouseEnter(beta);
  expect(beta).toHaveAttribute("aria-selected", "true");
  fireEvent.click(beta);
  expect(onSelect).toHaveBeenCalledExactlyOnceWith(items[1], "");
  expect(onClose).toHaveBeenCalledOnce();
});
