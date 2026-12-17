import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox.js";

it("toggles via its label and forwards the native checked state", () => {
  const onChange = vi.fn();
  render(
    <Checkbox
      name="notifications"
      onChange={onChange}
      label="Notifications"
    />,
  );

  const control = screen.getByRole("checkbox", { name: "Notifications" });
  fireEvent.click(screen.getByText("Notifications"));

  expect(control).toBeChecked();
  expect(control).toHaveAttribute("name", "notifications");
  expect(onChange).toHaveBeenCalledWith(expect.anything(), true);
});

it("updates the native indeterminate property when the prop changes", () => {
  const { rerender } = render(
    <Checkbox checked={false} indeterminate label="Select all" />,
  );

  const control = screen.getByRole("checkbox", { name: "Select all" });
  expect(control).toBePartiallyChecked();
  expect(control).toHaveProperty("indeterminate", true);

  rerender(
    <Checkbox checked disabled label="Select all" />,
  );
  expect(control).toHaveProperty("indeterminate", false);
  expect(control).toBeChecked();
  expect(control).toBeDisabled();
});

it("marks a required label and sizes compact and large controls", () => {
  const { rerender } = render(<Checkbox size="small" required label="Accept terms" />);
  const input = screen.getByRole("checkbox", { name: /Accept terms/ });
  expect(input).toBeRequired();
  expect(screen.getByText("*")).toBeInTheDocument();
  expect(input.parentElement).toHaveClass("size-4");
  rerender(<Checkbox size="large" required aria-label="Accept terms" />);
  expect(screen.queryByText("*")).not.toBeInTheDocument();
  expect(input.parentElement).toHaveClass("size-6");
});
