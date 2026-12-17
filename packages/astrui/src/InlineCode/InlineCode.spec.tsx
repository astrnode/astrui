import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { InlineCode } from "./InlineCode.js";

describe("InlineCode", () => {
  afterEach(cleanup);

  it("renders semantic inline code and forwards native props", () => {
    render(
      <InlineCode aria-label="Confirmation value" className="custom-class">
        Project One
      </InlineCode>,
    );

    const code = screen.getByLabelText("Confirmation value");

    expect(code.tagName).toBe("CODE");
    expect(code).toHaveTextContent("Project One");
    expect(code).toHaveClass("border", "font-mono", "custom-class");
  });
});
