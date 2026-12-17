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
