import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch.js";

describe("Switch", () => {
  it("renders an accessible switch and forwards its state", () => {
    render(
      <Switch
        aria-label="Enable notifications"
        checked
        disabled
      />,
    );

    const control = screen.getByRole("switch", {
      name: "Enable notifications",
    });
    expect(control).toBeChecked();
    expect(control).toBeDisabled();
  });

  it("calls the change handler with the next checked state", () => {
    const onCheckedChange = vi.fn();
    render(
      <Switch
        aria-label="Enable notifications"
        onChange={(event) => onCheckedChange(event.currentTarget.checked)}
      />,
    );

    fireEvent.click(
      screen.getByRole("switch", { name: "Enable notifications" }),
    );

    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });
});
