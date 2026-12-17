import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DataTableContainer } from "../components/DataTableContainer.js";

describe("DataTableContainer", () => {
  describe("children rendering", () => {
    it("renders children inside table element", () => {
      render(
        <DataTableContainer>
          <tbody>
            <tr>
              <td>Test content</td>
            </tr>
          </tbody>
        </DataTableContainer>,
      );
      expect(screen.getByRole("table")).toBeInTheDocument();
      expect(
        screen.getByRole("cell", { name: "Test content" }),
      ).toBeInTheDocument();
    });
  });

  describe("loading state", () => {
    it("shows loading spinner when isLoading=true", () => {
      const { container } = render(
        <DataTableContainer isLoading={true}>
          <tbody />
        </DataTableContainer>,
      );
      const spinner = container.querySelector(".animate-spin");
      expect(spinner).toBeInTheDocument();
    });

    it("hides loading spinner when isLoading=false", () => {
      const { container } = render(
        <DataTableContainer isLoading={false}>
          <tbody />
        </DataTableContainer>,
      );
      const spinner = container.querySelector(".animate-spin");
      expect(spinner).not.toBeInTheDocument();
    });

    it("hides loading spinner when isLoading is undefined", () => {
      const { container } = render(
        <DataTableContainer>
          <tbody />
        </DataTableContainer>,
      );
      const spinner = container.querySelector(".animate-spin");
      expect(spinner).not.toBeInTheDocument();
    });
  });

  describe("container styling", () => {
    it("has overflow container wrapper", () => {
      const { container } = render(
        <DataTableContainer>
          <tbody />
        </DataTableContainer>,
      );
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toContain("overflow-auto");
      expect(wrapper.className).toContain("astrui-scrollbar");
    });

    it("has border styling", () => {
      const { container } = render(
        <DataTableContainer>
          <tbody />
        </DataTableContainer>,
      );
      const wrapper = container.firstChild as HTMLElement;
      expect(wrapper.className).toContain("border");
    });
  });
});
