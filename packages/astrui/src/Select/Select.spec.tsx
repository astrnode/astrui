import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Select } from "./Select.js";
import { SelectComponents } from "./Components.js";
import { components as stockComponents } from "react-select";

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

it("offers a clear control for a selected value even when options use a portal", async () => {
  const onChange = vi.fn();
  const option = { label: "Alpha", value: "alpha" };
  const view = render(<Select options={[option]} defaultValue={option} isClearable menuPortalTarget={document.body} menuPosition="fixed" onChange={onChange} />);
  fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
  const listed = await screen.findByRole("option", { name: "Alpha" });
  expect(view.container).not.toContainElement(listed);
  const clear = screen.getByRole("button", { name: "Clear selection" });
  fireEvent.mouseDown(clear, { button: 0 });
  expect(onChange).toHaveBeenCalledWith(null, expect.objectContaining({ action: "clear" }));
});

it("renders user-supplied multi-value removals only while the options are open", () => {
  const alpha = { label: "Alpha", value: "alpha", color: "red" };
  const onChange = vi.fn();
  const options = [alpha];
  const components = { MultiValueRemove: SelectComponents.MultiValueRemove };
  const { rerender } = render(
    <Select isMulti menuIsOpen={false} defaultValue={[alpha]} options={options} components={components} onChange={onChange} />,
  );
  expect(screen.queryByLabelText("Remove Alpha")).not.toBeInTheDocument();
  rerender(<Select isMulti menuIsOpen defaultValue={[alpha]} options={options} components={components} onChange={onChange} />);
  const remove = screen.getByLabelText("Remove Alpha");
  expect(remove).toHaveStyle({ backgroundColor: "rgb(255, 0, 0)" });
  fireEvent.click(remove);
  expect(onChange).toHaveBeenCalledWith([], expect.objectContaining({ action: "remove-value" }));
});

it("applies disabled styling and prevents opening the menu", () => {
  render(<Select isDisabled options={[{ label: "Alpha", value: "alpha" }]} />);
  const field = screen.getByRole("combobox", { hidden: true });
  expect(field).toBeDisabled();
  expect(field.closest(".opacity-60")).toBeInTheDocument();
  fireEvent.keyDown(field, { key: "ArrowDown" });
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});


it("allows consumers to use the built-in value container with library styles", async () => {
  render(<Select defaultValue={{ label: "Alpha", value: "alpha" }}
    components={{ ValueContainer: stockComponents.ValueContainer }}
  />);
  await waitFor(() => expect(screen.getByText("Alpha")).toHaveClass("overflow-hidden"));
  expect(screen.getByText("Alpha").parentElement).toHaveClass("overflow-hidden");
});

it("visibly disables unavailable options and prevents their selection", () => {
  const onChange = vi.fn();
  const options = [
    { label: "Available", value: "available" },
    { label: "Unavailable", value: "unavailable", isDisabled: true },
  ];
  render(<Select options={options} menuIsOpen onChange={onChange} />);
  const option = screen.getByRole("option", { name: "Unavailable" });
  expect(option).toBeDisabled();
  expect(option).toHaveAttribute("aria-disabled", "true");
  fireEvent.click(option);
  expect(onChange).not.toHaveBeenCalled();
});
