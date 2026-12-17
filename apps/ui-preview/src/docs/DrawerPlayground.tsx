import { cloneElement, isValidElement, useState, type ReactNode } from "react";
import { Button } from "@astrnode/astrui/Button";
import { ButtonGroup } from "@astrnode/astrui/ButtonGroup";
import {
  createDrawerStore,
  useDrawer,
  type DrawerProps,
  type DrawerState,
  type DrawerStore,
} from "@astrnode/astrui/Drawer";

const usePreviewDrawer = createDrawerStore("astrui-preview:drawer");
const useLeftDrawer = createDrawerStore("astrui-preview:multi-drawer:left");
const useRightDrawer = createDrawerStore("astrui-preview:multi-drawer:right", {
  side: "right",
});
const useOverlayDrawer = createDrawerStore(
  "astrui-preview:multi-drawer:overlay",
  { side: "right", mode: "overlay", expanded: false },
);

const sections = [
  {
    name: "Documents",
    mark: "D",
    items: ["Project brief", "Research notes", "Release plan"],
  },
  {
    name: "Assets",
    mark: "A",
    items: ["Brand kit", "Product images", "Illustrations"],
  },
  {
    name: "Settings",
    mark: "S",
    items: ["General", "Members", "Notifications"],
  },
];

function renderDrawer(
  element: ReactNode,
  state: DrawerState,
  defaultContent: ReactNode,
) {
  if (!isValidElement<DrawerProps>(element)) return null;
  return cloneElement(element, state, element.props.children ?? defaultContent);
}

function DrawerOptions<Value extends string | boolean>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly (readonly [Value, string])[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <ButtonGroup aria-label={label}>
      {options.map(([option, text]) => (
        <Button
          key={text}
          size="sm"
          variant="outlined"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {text}
        </Button>
      ))}
    </ButtonGroup>
  );
}

function WorkspaceNavigation({
  active,
  onChange,
}: {
  active: string;
  onChange: (section: string) => void;
}) {
  const { expanded } = useDrawer();

  return (
    <nav aria-label="Workspace sections" className="preview-drawer-navigation">
      {sections.map(({ name, mark }) => (
        <Button
          key={name}
          size={expanded ? "default" : "icon"}
          variant="text"
          aria-label={name}
          aria-pressed={active === name}
          title={expanded ? undefined : name}
          onClick={() => onChange(name)}
        >
          <span aria-hidden="true">{mark}</span>
          {expanded && <span>{name}</span>}
        </Button>
      ))}
    </nav>
  );
}

export function DrawerPlayground({ children }: { children?: ReactNode }) {
  const { drawer, setDrawer, resetDrawer } = usePreviewDrawer();
  const [active, setActive] = useState(sections[0].name);
  const section = sections.find(({ name }) => name === active) ?? sections[0];

  return (
    <div className="preview-drawer-playground">
      <div className="preview-drawer-controls">
        <DrawerOptions
          label="Drawer side"
          options={[
            ["left", "Left"],
            ["right", "Right"],
          ]}
          value={drawer.side}
          onChange={(side) => setDrawer({ side })}
        />
        <DrawerOptions
          label="Drawer layout"
          options={[
            ["inline", "Inline"],
            ["overlay", "Overlay"],
          ]}
          value={drawer.mode}
          onChange={(mode) => setDrawer({ mode })}
        />
        <DrawerOptions
          label="Drawer width"
          options={[
            [true, "Expanded"],
            [false, "Compact"],
          ]}
          value={drawer.expanded}
          onChange={(expanded) => setDrawer({ expanded })}
        />
        <DrawerOptions
          label="Drawer visibility"
          options={[
            [false, "Visible"],
            [true, "Hidden"],
          ]}
          value={drawer.hidden}
          onChange={(hidden) => setDrawer({ hidden })}
        />
        <Button variant="text" size="sm" onClick={resetDrawer}>
          Reset drawer
        </Button>
      </div>
      <div className="preview-drawer-layout">
        {renderDrawer(
          children,
          drawer,
          <WorkspaceNavigation active={active} onChange={setActive} />,
        )}
        <div className="preview-drawer-workspace">
          <div className="preview-drawer-workspace-header">
            <strong>{section.name}</strong>
            <span>{section.items.length} items</span>
          </div>
          <ul>
            {section.items.map((item) => (
              <li key={item}>
                <span aria-hidden="true">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function DrawerVisibilityControls({
  label,
  store: { drawer, setDrawer },
}: {
  label: string;
  store: DrawerStore;
}) {
  return (
    <div className="preview-drawer-control-set">
      <span>{label}</span>
      <DrawerOptions
        label={label}
        options={[
          ["expanded", "Expanded"],
          ["retracted", "Compact"],
          ["hidden", "Hidden"],
        ]}
        value={
          drawer.hidden ? "hidden" : drawer.expanded ? "expanded" : "retracted"
        }
        onChange={(value) =>
          setDrawer(
            value === "hidden"
              ? { hidden: true }
              : { hidden: false, expanded: value === "expanded" },
          )
        }
      />
    </div>
  );
}

function DrawerPanelItem({ label }: { label: string }) {
  const { expanded } = useDrawer();

  return (
    <li className="preview-drawer-panel-item" title={label}>
      <span aria-hidden="true">{label[0]}</span>
      <span className={expanded ? undefined : "sr-only"}>{label}</span>
    </li>
  );
}

export function MultiDrawerPlayground({
  leftDrawer,
  rightDrawer,
  overlayDrawer,
}: {
  leftDrawer?: ReactNode;
  rightDrawer?: ReactNode;
  overlayDrawer?: ReactNode;
}) {
  const left = useLeftDrawer();
  const right = useRightDrawer();
  const overlay = useOverlayDrawer();

  return (
    <div className="preview-drawer-playground">
      <div className="preview-drawer-controls">
        <DrawerVisibilityControls label="Left inline drawer" store={left} />
        <DrawerVisibilityControls label="Right inline drawer" store={right} />
        <DrawerVisibilityControls label="Overlay drawer" store={overlay} />
      </div>
      <div className="preview-drawer-layout">
        {renderDrawer(
          leftDrawer,
          left.drawer,
          <ul className="preview-drawer-navigation">
            <DrawerPanelItem label="Documents" />
            <DrawerPanelItem label="Assets" />
          </ul>,
        )}
        <div className="preview-drawer-workspace">
          <div className="preview-drawer-workspace-header">
            <strong>Project files</strong>
          </div>
          <ul>
            {sections[0].items.map((item) => (
              <li key={item}>
                <span aria-hidden="true">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        {renderDrawer(
          rightDrawer,
          right.drawer,
          <ul className="preview-drawer-navigation">
            <DrawerPanelItem label="Favorites" />
          </ul>,
        )}
        {renderDrawer(
          overlayDrawer,
          overlay.drawer,
          <ul className="preview-drawer-navigation">
            <DrawerPanelItem label="Preferences" />
          </ul>,
        )}
      </div>
    </div>
  );
}
