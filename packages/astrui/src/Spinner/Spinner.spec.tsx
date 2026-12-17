import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Spinner } from "./Spinner.js";

it("uses the active theme accent for a labeled spinner of a custom size", () => {
  render(<Spinner label="Saving" size={24} color="accent" trackColor="transparent" />);

  const indicator = screen.getByRole("status", { name: "Saving" });
  expect(indicator).toHaveStyle({ width: "24px", height: "24px" });
  expect(indicator).toHaveAttribute("style", expect.stringContaining("var(--color-accent)"));
});

it("uses the active accent for the track when requested", () => {
  render(<Spinner label="Saving" trackColor="accent" color="red" />);
  expect(screen.getByRole("status", { name: "Saving" }).style.borderInlineStartColor).toBe("var(--color-accent)");
});
