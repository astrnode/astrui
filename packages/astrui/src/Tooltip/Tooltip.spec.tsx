import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it } from "vitest";
import { Tooltip } from "./Tooltip.js";

it("describes a keyboard-focused trigger and dismisses on Escape", async () => {
  render(
    <Tooltip title="More information" inline>
      <button aria-describedby="help">Details</button>
    </Tooltip>,
  );

  const trigger = screen.getByRole("button", { name: "Details" });
  act(() => trigger.focus());

  const tooltip = await screen.findByRole("tooltip");
  expect(tooltip).toHaveTextContent("More information");
  expect(trigger).toHaveAttribute("aria-describedby", `help ${tooltip.id}`);

  fireEvent.keyDown(trigger, { key: "Escape" });
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  expect(trigger).toHaveAttribute("aria-describedby", "help");
  expect(trigger).toHaveFocus();
});

it("hides a controlled tooltip when disabled", () => {
  render(
    <Tooltip title="Unavailable" open disabled>
      <button>Details</button>
    </Tooltip>,
  );

  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

it("opens on hover and closes when the pointer leaves a noninteractive trigger", async () => {
  render(
    <Tooltip title="Hover information" enterDelay={0} disableInteractive>
      <button>More</button>
    </Tooltip>,
  );

  const trigger = screen.getByRole("button", { name: "More" }).parentElement!;
  fireEvent.mouseEnter(trigger);
  expect(await screen.findByRole("tooltip")).toHaveTextContent("Hover information");

  fireEvent.mouseLeave(trigger);
  await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
});
