import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PricingCard } from "./PricingCard.js";

describe("PricingCard", () => {
  afterEach(cleanup);

  it("renders pricing content, features, badge, and action", () => {
    render(
      <PricingCard
        title="Plus"
        description="Create as many projects as your stories need."
        price="$4.99"
        priceSuffix="/ month"
        features={["Unlimited projects", "1 GB storage"]}
        badge="Recommended"
        action={<button type="button">Choose Plus</button>}
      />,
    );

    expect(screen.getByRole("heading", { name: "Plus" })).toBeInTheDocument();
    expect(screen.getByText("$4.99")).toBeInTheDocument();
    expect(screen.getByText("/ month")).toBeInTheDocument();
    expect(screen.getByText("Recommended")).toBeInTheDocument();
    expect(
      screen.getByRole("list", { name: "Plus features" }),
    ).toHaveTextContent("Unlimited projects1 GB storage");
    expect(
      screen.getByRole("button", { name: "Choose Plus" }),
    ).toBeInTheDocument();
  });
});
