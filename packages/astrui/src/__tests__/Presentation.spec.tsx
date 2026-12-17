import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppBar } from "../AppBar/AppBar.js";
import { AppLogo } from "../AppLogo/AppLogo.js";
import { Avatar } from "../Avatar/Avatar.js";
import { BetaChip } from "../BetaChip/BetaChip.js";
import { ButtonGroup } from "../ButtonGroup/ButtonGroup.js";
import { Card, CardDetails, CardImage, CardText } from "../Card/Card.js";
import { CodeBlock } from "../CodeBlock/CodeBlock.js";
import { CountChip } from "../CountChip/CountChip.js";
import { ErrorFallback } from "../ErrorFallback/ErrorFallback.js";
import { Label } from "../Label/Label.js";
import { LoadingOverlay } from "../LoadingOverlay/LoadingOverlay.js";
import { Notification } from "../Notification/Notification.js";
import { SettingRow, SettingsGroup, SettingsPage } from "../Settings/Settings.js";
import { StatusBadge } from "../StatusBadge/StatusBadge.js";
import { Tab } from "../Tab/Tab.js";
import { TableOfContents } from "../TableOfContents/TableOfContents.js";
import { TimelineConnector, TimelinePoint } from "../Timeline/Timeline.js";
import { UsageMeter } from "../UsageMeter/UsageMeter.js";

describe("layout and presentation", () => {
  it("renders optional branding and actions while preserving header content", () => {
    const { rerender } = render(
      <AppBar brand={<a href="/">Astrnode</a>} actions={<button>Sign out</button>}>
        Dashboard
      </AppBar>,
    );
    expect(screen.getByRole("banner")).toHaveTextContent("Dashboard");
    expect(screen.getByRole("link", { name: "Astrnode" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    rerender(<AppBar>Dashboard</AppBar>);
    expect(screen.getByRole("banner")).toHaveTextContent("Dashboard");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });

  it("lets the logo size and dark-mode treatment be customized", () => {
    const { rerender } = render(<AppLogo src="/logo.svg" alt="Astrnode" />);
    const logo = screen.getByRole("img", { name: "Astrnode" });
    expect(logo).toHaveAttribute("width", "32");
    expect(logo).not.toHaveClass("dark:invert");
    rerender(<AppLogo src="/logo.svg" alt="Astrnode" size={48} invertInDark />);
    expect(logo).toHaveAttribute("height", "48");
    expect(logo).toHaveClass("dark:invert");
  });

  it("uses initials after an avatar fails and accepts a replacement image", () => {
    const { rerender } = render(<Avatar name=" Alice " src="/missing.png" />);
    const avatar = screen.getByRole("img", { name: "Alice" });
    const image = avatar.querySelector("img");
    expect(image).toHaveAttribute("src", "/missing.png");
    fireEvent.error(image!);
    expect(avatar).toHaveTextContent("A");
    expect(avatar.querySelector("img")).toBeNull();
    rerender(<Avatar name="Alice" src="/new.png" />);
    expect(avatar.querySelector("img")).toHaveAttribute("src", "/new.png");
    rerender(<Avatar name=" " />);
    expect(avatar).toHaveTextContent("?");
  });

  it("announces grouped actions and renders the default and custom badge text", () => {
    const { rerender } = render(
      <>
        <ButtonGroup aria-label="History"><button>Undo</button></ButtonGroup>
        <BetaChip />
        <StatusBadge>Operational</StatusBadge>
        <CountChip value={105} max={99} />
        <Label title="Region" value="Europe" />
      </>,
    );
    expect(screen.getByRole("group", { name: "History" })).toHaveTextContent("Undo");
    expect(screen.getByText("BETA")).toBeInTheDocument();
    expect(screen.getByText("Operational").firstElementChild).toHaveAttribute("style", expect.stringMatching(/background-color: currentcolor/i));
    expect(screen.getByText("99+")).toBeInTheDocument();
    expect(screen.getByText("Region").parentElement).toHaveTextContent("Europe");
    rerender(<><BetaChip>Preview</BetaChip><StatusBadge dotColor="red">Offline</StatusBadge><CountChip value={99} max={99} /></>);
    expect(screen.getByText("Preview")).toBeInTheDocument();
    expect(screen.getByText("Offline").firstElementChild).toHaveStyle({ backgroundColor: "rgb(255, 0, 0)" });
    expect(screen.getByText("99")).toBeInTheDocument();
  });

  it("composes media and details into an actionable card", () => {
    const open = vi.fn();
    render(
      <Card onClick={open} aria-label="Open report">
        <CardImage src="/report.png" alt="Report cover" />
        <CardDetails><CardText>Quarterly report</CardText></CardDetails>
      </Card>,
    );
    expect(screen.getByRole("img", { name: "Report cover" })).toHaveAttribute("src", "/report.png");
    expect(screen.getByRole("button", { name: "Open report" })).toHaveTextContent("Quarterly report");
    fireEvent.click(screen.getByRole("button", { name: "Open report" }));
    expect(open).toHaveBeenCalledOnce();
  });

  it("renders code as text and allows wrapping to be disabled", () => {
    const { rerender } = render(<CodeBlock code={'const label = "<h1>";'} language="tsx" data-testid="code" />);
    const code = screen.getByTestId("code");
    expect(code).toHaveTextContent('const label = "<h1>";');
    expect(code.querySelector("h1")).toBeNull();
    expect(code.style.whiteSpace).toBe("pre-wrap");
    rerender(<CodeBlock code="true" language="tsx" theme="astrui" wrap={false} data-testid="code" />);
    expect(code).toHaveTextContent("true");
    expect(code.style.whiteSpace).toBe("pre");
  });

  it("announces errors and invokes the optional retry action", () => {
    const retry = vi.fn();
    const { rerender } = render(<ErrorFallback />);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(<ErrorFallback title="Import failed" onRetry={retry}><p>Check the file</p></ErrorFallback>);
    expect(screen.getByRole("alert")).toHaveTextContent("Check the file");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    rerender(<ErrorFallback onRetry={retry} retryLabel="Retry import" />);
    fireEvent.click(screen.getByRole("button", { name: "Retry import" }));
    expect(retry).toHaveBeenCalledTimes(2);
  });

  it("makes pending content inert and removes the loading announcement when done", () => {
    const { rerender } = render(<LoadingOverlay loading brand="Astrnode"><button>Continue</button></LoadingOverlay>);
    expect(screen.getByRole("status")).toHaveTextContent("Loading…");
    expect(screen.getByRole("status")).toHaveTextContent("Astrnode");
    expect(screen.getByText("Continue").parentElement).toHaveAttribute("inert");
    rerender(<LoadingOverlay loading label="Uploading"><button>Continue</button></LoadingOverlay>);
    expect(screen.getByRole("status")).toHaveTextContent("Uploading");
    rerender(<LoadingOverlay loading={false}><button>Continue</button></LoadingOverlay>);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("button").parentElement).toHaveAttribute("aria-busy", "false");
  });

  it("allows notification actions and keeps dismissal clicks out of the parent", () => {
    const action = vi.fn();
    const dismiss = vi.fn();
    const parent = vi.fn();
    const { rerender } = render(<Notification title="Saved" />);
    expect(screen.getByRole("status")).toHaveTextContent("Saved");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    rerender(
      <div onClick={parent}>
        <Notification title="Conflict" urgent actionLabel="Review" onAction={action} onDismiss={dismiss}>
          A newer version exists
        </Notification>
      </div>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("A newer version exists");
    fireEvent.click(screen.getByRole("button", { name: "Review" }));
    expect(action).toHaveBeenCalledOnce();
    expect(parent).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss notification" }));
    expect(dismiss).toHaveBeenCalledOnce();
    expect(parent).toHaveBeenCalledOnce();
  });

  it("groups settings with optional descriptions and highlights a specific setting", () => {
    render(
      <SettingsPage title="Preferences" description="Manage this workspace" icon={<span>⚙</span>} titleBadge="Beta">
        <SettingsGroup title="Theme">
          <SettingRow id="color" title="Color" description="Choose an accent" control={<button>Choose</button>} highlighted />
          <SettingRow id="contrast" title="Contrast" control={<button>Adjust</button>} />
        </SettingsGroup>
      </SettingsPage>,
    );
    expect(screen.getByRole("heading", { name: "Preferences" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getByText("Beta")).toBeInTheDocument();
    expect(screen.getByText("Choose an accent").closest("[data-setting-item]")).toHaveClass("ring-accent");
    expect(screen.getByText("Contrast").closest("[data-setting-item]")).not.toHaveClass("ring-accent");
  });

  it("applies active tab styling only to the active tab", () => {
    const { rerender } = render(<Tab active>Details</Tab>);
    expect(screen.getByText("Details")).toHaveClass("bg-primary");
    rerender(<Tab>Details</Tab>);
    expect(screen.getByText("Details")).not.toHaveClass("bg-primary");
  });

  it("omits an empty table of contents and links safely to nested headings", () => {
    const { rerender } = render(<TableOfContents headings={[]} />);
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    rerender(<TableOfContents headings={[{ id: "setup", title: "Setup" }, { id: "theme options", title: "Theme", level: 2 }]} />);
    expect(screen.getByRole("navigation", { name: "On this page" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Theme" })).toHaveAttribute("href", "#theme%20options");
    expect(screen.getByRole("link", { name: "Theme" }).parentElement).toHaveStyle({ paddingInlineStart: "1rem" });
    rerender(<TableOfContents title="Outline" headings={[{ id: "setup", title: "Setup", level: 2 }]} />);
    expect(screen.getByRole("navigation", { name: "Outline" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Setup" }).parentElement).toHaveStyle({ paddingInlineStart: "0rem" });
  });

  it("supports timeline insertion only where it is available", () => {
    const insert = vi.fn();
    const select = vi.fn();
    const { rerender } = render(<><TimelinePoint marker="●" label="Build" /><TimelineConnector /></>);
    expect(screen.getByRole("button", { name: "Build" })).toHaveTextContent("●");
    expect(screen.queryByRole("button", { name: "Add timeline item" })).not.toBeInTheDocument();
    rerender(<><TimelinePoint marker="●" label="Build" showDragHandle onClick={select} /><TimelineConnector onInsert={insert} /></>);
    fireEvent.click(screen.getByRole("button", { name: "Build" }));
    fireEvent.click(screen.getByRole("button", { name: "Add timeline item" }));
    expect(select).toHaveBeenCalledOnce();
    expect(insert).toHaveBeenCalledOnce();
    rerender(<TimelineConnector onInsert={insert} insertLabel="Add checkpoint" disabled />);
    expect(screen.getByRole("button", { name: "Add checkpoint" })).toBeDisabled();
  });

  it("bounds the meter value and displays the value supplied by the formatter", () => {
    const { rerender } = render(<UsageMeter label="Storage" value={12} max={10} />);
    const meter = screen.getByRole("meter", { name: "Storage" });
    expect(meter).toHaveAttribute("aria-valuenow", "10");
    expect(screen.getByText("12 of 10")).toBeInTheDocument();
    rerender(<UsageMeter label="Storage" value={-2} max={10} formatValue={(value) => `${value} GB`} />);
    expect(meter).toHaveAttribute("aria-valuenow", "0");
    expect(screen.getByText("-2 GB of 10 GB")).toBeInTheDocument();
    for (const [value, max] of [[1, Infinity], [1, 0], [NaN, 10]]) {
      rerender(<UsageMeter label="Storage" value={value} max={max} />);
      expect(screen.queryByRole("meter")).not.toBeInTheDocument();
    }
  });
});
