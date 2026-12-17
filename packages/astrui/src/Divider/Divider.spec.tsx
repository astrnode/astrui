import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Divider } from "./Divider.js";

it("defaults to horizontal and can stretch vertically in a row", () => {
  const { rerender } = render(<Divider />);
  expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "horizontal");
  expect(screen.getByRole("separator")).toHaveClass("h-px", "w-full");

  rerender(<Divider orientation="vertical" />);
  expect(screen.getByRole("separator")).toHaveAttribute("aria-orientation", "vertical");
  expect(screen.getByRole("separator")).toHaveClass("w-px", "self-stretch");
});
