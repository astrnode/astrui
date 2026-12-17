import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { SearchResultItem } from "./SearchResultItem.js";

it("highlights a match and trims context at both ends", () => {
  const description = `${"Word ".repeat(15)}Astrnode${" product".repeat(15)}`;
  const { rerender } = render(<SearchResultItem title="Project" description={description} query="  astrnode  " />);
  expect(screen.getByText("Astrnode", { selector: "mark" }).parentElement?.textContent).toMatch(/^….*…$/);
  rerender(<SearchResultItem title="Project" />);
  expect(screen.getByRole("button", { name: "Project" })).toHaveTextContent("Project");
  expect(screen.queryByText("Astrnode")).not.toBeInTheDocument();
});

it("shows the result location and category when supplied", () => {
  render(<SearchResultItem title="Project" location="Workspace / Reports" category="Document" />);
  expect(screen.getByRole("button", { name: /Project/ })).toHaveTextContent("Workspace / Reports");
  expect(screen.getByText("Document")).toBeInTheDocument();
});
