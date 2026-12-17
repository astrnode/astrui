import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { Input } from "./Input.js";

afterEach(cleanup);

describe("Input", () => {
  it("uses compact padding by default", () => {
    render(<Input aria-label="Name" />);
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveClass("p-1");
  });

  it("prevents a disabled input from receiving focus", () => {
    render(<Input aria-label="Name" disabled />);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input).toBeDisabled();
    input.focus();
    expect(input).not.toHaveFocus();
  });

  it("omits disabled fields from native form data and restores them when enabled", () => {
    const form = (disabled: boolean) => (
      <form aria-label="Profile">
        <Input name="name" defaultValue="Ella" disabled={disabled} />
      </form>
    );
    const { rerender } = render(form(true));
    const element = screen.getByRole("form", {
      name: "Profile",
    }) as HTMLFormElement;
    expect(new FormData(element).has("name")).toBe(false);
    rerender(form(false));
    expect(screen.getByRole("textbox")).toBeEnabled();
    expect(new FormData(element).get("name")).toBe("Ella");
  });
});

it("passes input attributes, state and ref to the native control", () => {
  const inputRef = createRef<HTMLInputElement>();
  const onChange = vi.fn((event) => event.currentTarget.value);
  render(
    <Input
      defaultValue="Draft"
      error
      ref={inputRef}
      aria-label="Title"
      onChange={onChange}
    />,
  );

  const input = screen.getByRole("textbox", { name: "Title" });
  expect(inputRef.current).toBe(input);
  expect(input).toHaveValue("Draft");
  expect(input).toHaveAttribute("aria-invalid", "true");
  fireEvent.change(input, { target: { value: "Revised" } });
  expect(onChange).toHaveReturnedWith("Revised");
});

it("renders a textarea for multiline editing", () => {
  render(<Input multiline minRows={3} name="notes" aria-label="Notes" />);
  const field = screen.getByRole("textbox", { name: "Notes" });
  expect(field.tagName).toBe("TEXTAREA");
  expect(field).toHaveAttribute("rows", "3");
  expect(field).toHaveAttribute("name", "notes");
});
