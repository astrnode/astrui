import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HintPopover, HintRing } from "./Hint.js";

describe("Hint", () => {
  it("adds the ring only while the hint is active", () => {
    const { rerender } = render(<HintRing active><button>Import</button></HintRing>);
    const trigger = screen.getByRole("button", { name: "Import" });
    expect(trigger.nextElementSibling).toHaveAttribute("aria-hidden", "true");
    rerender(<HintRing active={false}><button>Import</button></HintRing>);
    expect(trigger.nextElementSibling).toBeNull();
  });

  it("renders optional teaching content, advances, and dismisses", () => {
    const anchor = document.createElement("button");
    document.body.append(anchor);
    const dismiss = vi.fn();
    const advance = vi.fn();
    try {
      const { rerender } = render(
        <HintPopover anchorEl={anchor} open title="Import files" onDismiss={dismiss} onAdvance={advance}
          media={<img src="/hint.png" alt="Import example" />} progress="1 of 2">
          Start with a CSV file
        </HintPopover>,
      );
      expect(screen.getByRole("dialog", { name: "Import files" })).toHaveTextContent("Start with a CSV file");
      expect(screen.getByRole("img", { name: "Import example" })).toBeInTheDocument();
      expect(screen.getByText("1 of 2")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Next" }));
      fireEvent.click(screen.getByRole("button", { name: "Dismiss hint" }));
      expect(advance).toHaveBeenCalledOnce();
      expect(dismiss).toHaveBeenCalledOnce();
      rerender(<HintPopover anchorEl={anchor} open title="Last hint" onDismiss={dismiss} progress="2 of 2" />);
      expect(screen.queryByRole("button", { name: "Next" })).not.toBeInTheDocument();
      expect(screen.getByText("2 of 2")).toBeInTheDocument();
      rerender(<HintPopover anchorEl={anchor} open title="Last hint" onDismiss={dismiss} onAdvance={advance} advanceLabel="Finish" />);
      expect(screen.getByRole("button", { name: "Finish" })).toBeInTheDocument();
      rerender(<HintPopover anchorEl={anchor} open title="Last hint" onDismiss={dismiss} />);
      expect(screen.queryByRole("button", { name: "Finish" })).not.toBeInTheDocument();
    } finally {
      anchor.remove();
    }
  });
});
