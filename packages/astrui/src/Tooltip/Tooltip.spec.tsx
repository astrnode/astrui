import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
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

it("describes the wrapper when the trigger is text and accepts zero as a title", () => {
  render(<Tooltip inline fullWidth id="count-help" title={0} open arrow={false}>Result count</Tooltip>);
  expect(screen.getByText("Result count")).toHaveAttribute("aria-describedby", "count-help");
  expect(screen.getByText("Result count")).toHaveClass("w-full");
  expect(screen.getByRole("tooltip")).toHaveTextContent("0");
  expect(screen.getByRole("tooltip").querySelector("svg")).toBeNull();
});

it("opens only after a long press and closes after the touch delay", async () => {
  const onOpen = vi.fn();
  const onClose = vi.fn();
  const { rerender } = render(
    <Tooltip title="Long press details" enterTouchDelay={10} leaveTouchDelay={10}
      onOpen={onOpen} onClose={onClose} disableFocusListener disableHoverListener>
      <button aria-describedby="original-help">Hold</button>
    </Tooltip>,
  );
  const trigger = screen.getByRole("button", { name: "Hold" });
  fireEvent.touchStart(trigger);
  fireEvent.touchEnd(trigger);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  fireEvent.touchStart(trigger);
  const tip = await screen.findByRole("tooltip");
  expect(onOpen).toHaveBeenCalledOnce();
  expect(trigger).toHaveAttribute("aria-describedby", `original-help ${tip.id}`);
  fireEvent.touchCancel(trigger);
  await waitFor(() => expect(screen.queryByRole("tooltip")).not.toBeInTheDocument());
  expect(onClose).toHaveBeenCalledOnce();
  rerender(<Tooltip title="Disabled touch" disableTouchListener enterTouchDelay={0} onOpen={onOpen}><button>Hold</button></Tooltip>);
  fireEvent.touchStart(trigger);
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  rerender(<Tooltip title="" enterTouchDelay={0} onOpen={onOpen}><button>Hold</button></Tooltip>);
  fireEvent.touchStart(trigger);
  expect(onOpen).toHaveBeenCalledOnce();
});

it("reports an interaction without overriding a controlled visibility value", async () => {
  const onOpen = vi.fn();
  const onClose = vi.fn();
  const { rerender } = render(<Tooltip title="Tip" open={false} enterTouchDelay={0} onOpen={onOpen} onClose={onClose}><button>Hold</button></Tooltip>);
  fireEvent.touchStart(screen.getByRole("button", { name: "Hold" }));
  await waitFor(() => expect(onOpen).toHaveBeenCalledOnce());
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  rerender(<Tooltip title="Tip" open onClose={onClose}><><span>Text</span><span>More</span></></Tooltip>);
  expect(screen.getByText("Text").parentElement).toHaveAttribute("aria-describedby", screen.getByRole("tooltip").id);
  fireEvent.keyDown(screen.getByRole("tooltip"), { key: "Escape" });
  expect(onClose).toHaveBeenCalledOnce();
  expect(screen.getByRole("tooltip")).toBeInTheDocument();
});
