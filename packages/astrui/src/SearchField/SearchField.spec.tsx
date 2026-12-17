import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { expect, it, vi } from "vitest";
import { SearchField } from "./SearchField.js";

it("forwards flat input attributes and clears an uncontrolled search", () => {
  const ref = createRef<HTMLInputElement>();
  const onClear = vi.fn();
  const { rerender } = render(
    <SearchField aria-label="Find" placeholder="Search" defaultValue="Drawer" ref={ref} onClear={onClear} />,
  );

  const field = screen.getByRole("textbox", { name: "Find" });
  expect(ref.current).toBe(field);
  expect(field).toHaveAttribute("placeholder", "Search");
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(field).toHaveValue("");
  expect(onClear).toHaveBeenCalledOnce();

  rerender(<SearchField aria-label="Find" value="Drawer" disabled onClear={onClear} />);
  expect(field).toBeDisabled();
  expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
});

it("keeps controlled input state with the owner and delegates clearing", () => {
  const onClear = vi.fn();
  const onChange = vi.fn();
  const { rerender } = render(<SearchField aria-label="Search" value="fixed" onClear={onClear} onChange={onChange} />);
  const field = screen.getByRole("textbox", { name: "Search" });
  fireEvent.change(field, { target: { value: "new" } });
  expect(field).toHaveValue("fixed");
  expect(onChange).toHaveBeenCalledOnce();
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(onClear).toHaveBeenCalledOnce();
  expect(field).toHaveValue("fixed");
  rerender(<SearchField aria-label="Search" value="fixed" readOnly onClear={onClear} />);
  expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
});

it("updates an uncontrolled query and makes its clear action available", () => {
  render(<SearchField aria-label="Filter projects" />);
  const input = screen.getByRole("textbox", { name: "Filter projects" });
  fireEvent.change(input, { target: { value: "Notes" } });
  expect(input).toHaveValue("Notes");
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(input).toHaveValue("");
  expect(screen.queryByRole("button", { name: "Clear search" })).not.toBeInTheDocument();
});
