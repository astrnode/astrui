import {
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from "react";
import {
  Button,
  GalleryLightbox,
  HintPopover,
  useDataTable,
  type DataTableColumnDef,
  type TreeItem,
} from "@astrnode/astrui";

type PreviewChild = ReactElement<Record<string, unknown>>;
const withProps = (child: ReactNode, props: Record<string, unknown>) =>
  isValidElement(child) ? cloneElement(child as PreviewChild, props) : null;

export function DemoTrigger({
  label,
  children,
  anchored,
}: {
  label: string;
  children?: ReactNode;
  anchored?: boolean;
}) {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const close = () => setAnchor(null);

  return (
    <>
      <Button
        variant="outlined"
        aria-expanded={Boolean(anchor)}
        onClick={(event) => setAnchor(event.currentTarget)}
      >
        {label}
      </Button>
      {anchor &&
        withProps(children, {
          ...(isValidElement(children) && children.type === GalleryLightbox
            ? {}
            : { open: true }),
          ...(anchored ? { anchorEl: anchor } : {}),
          ...(isValidElement(children) && children.type === HintPopover
            ? { onDismiss: close }
            : { onClose: close }),
        })}
    </>
  );
}

export function DemoValue({
  children,
  initial,
  valueProp = "value",
  resultKey,
}: {
  children?: ReactNode;
  initial?: unknown;
  valueProp?: "value" | "selected" | "color";
  resultKey?: string;
}) {
  const [value, setValue] = useState(initial);
  if (!["value", "selected", "color"].includes(valueProp))
    throw new Error("Use value, selected, or color as the controlled prop.");
  return withProps(children, {
    [valueProp]: value,
    onChange: (next: unknown) => {
      const picked =
        typeof next === "object" && next && resultKey
          ? (next as Record<string, unknown>)[resultKey]
          : next;
      setValue(picked);
    },
  });
}

export function DemoAction({
  children,
  event = "onClick",
  message = "Action triggered.",
}: {
  children?: ReactNode;
  event?: string;
  message?: string;
}) {
  const [performed, setPerformed] = useState(false);
  if (
    ![
      "onClick",
      "onAction",
      "onConfirm",
      "onDismiss",
      "onFiles",
      "onBrowse",
      "onInsert",
      "onOpen",
      "onRetry",
      "onSelect",
      "onSegmentClick",
    ].includes(event)
  ) {
    throw new Error("Use a supported demo action.");
  }
  return (
    <div className="preview-stack">
      {withProps(children, { [event]: () => setPerformed(true) })}
      {performed && (
        <span className="preview-muted" role="status">
          {message}
        </span>
      )}
    </div>
  );
}

export function DemoTree({
  children,
  expanded = [],
}: {
  children?: ReactNode;
  expanded?: string[];
}) {
  const [expandedItems, setExpandedItems] = useState(expanded);
  return withProps(children, {
    expandedItems,
    onExpand: ({ id }: TreeItem) => setExpandedItems((items) => [...items, id]),
    onCollapse: ({ id }: TreeItem) =>
      setExpandedItems((items) => items.filter((item) => item !== id)),
  });
}

type TableRow = Record<string, string>;
export function DemoTable({
  children,
  data,
  columns,
  loading,
}: {
  children?: ReactNode;
  data: TableRow[];
  columns: DataTableColumnDef<TableRow>[];
  loading?: boolean;
}) {
  const table = useDataTable({
    data,
    columns,
    state: { isLoading: Boolean(loading) },
  });
  return withProps(children, { table });
}

export function DemoLoading({
  children,
  label = "Show loading overlay",
}: {
  children?: ReactNode;
  label?: string;
}) {
  const [loading, setLoading] = useState(false);
  const timeout = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timeout.current), []);
  return (
    <>
      <Button
        onClick={() => {
          setLoading(true);
          window.clearTimeout(timeout.current);
          timeout.current = window.setTimeout(() => setLoading(false), 850);
        }}
      >
        {label}
      </Button>
      {withProps(children, { loading })}
    </>
  );
}
