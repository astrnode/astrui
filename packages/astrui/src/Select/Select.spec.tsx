import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Select } from "./Select.js";

afterEach(cleanup);

describe("select creation opt-in", () => {
  it("keeps ordinary Select behavior when typing a new name", () => {
    render(<Select options={[{ label: "Alpha", value: "alpha" }]} />);
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "Beta" },
    });
    expect(screen.getByText("No options")).toBeInTheDocument();
    expect(
      screen.queryByRole("option", { name: /Create/ }),
    ).not.toBeInTheDocument();
  });

  it("shares the styled menu and sends keyboard creation to the supplied handler", () => {
    const onCreateOption = vi.fn();
    const onChange = vi.fn();
    render(
      <Select
        creatable
        options={[{ label: "Alpha", value: "alpha" }]}
        onCreateOption={onCreateOption}
        onChange={onChange}
      />,
    );
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Beta" } });
    const create = screen.getByRole("option", { name: 'Create "Beta"' });
    expect(create.tagName).toBe("BUTTON");
    expect(create).toHaveClass("rounded");
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onCreateOption).toHaveBeenCalledExactlyOnceWith("Beta");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("can toggle creation without clearing the current input", () => {
    const options = [{ label: "Alpha", value: "alpha" }];
    const { rerender } = render(<Select options={options} />);
    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "Beta" } });

    rerender(<Select creatable options={options} />);
    expect(screen.getByRole("combobox")).toBe(input);
    expect(input).toHaveValue("Beta");
    expect(screen.getByRole("option", { name: 'Create "Beta"' })).toBeInTheDocument();
  });
});
