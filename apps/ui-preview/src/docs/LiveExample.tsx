import {
  Component,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type UIEvent,
} from "react";
import { Button } from "@astrnode/astrui/Button";
import { CodeBlock } from "@astrnode/astrui/CodeBlock";
import { TextArea } from "@astrnode/astrui/TextArea";
import { renderExample } from "./renderExample";

type Draft = {
  code: string;
  renderedSource: string;
  preview: ReactNode;
  error?: string;
};

function updateDraft(code: string, previous?: Draft): Draft {
  try {
    return { code, renderedSource: code, preview: renderExample(code) };
  } catch (error) {
    return {
      code,
      renderedSource: previous?.renderedSource ?? "",
      preview: previous?.preview,
      error:
        error instanceof Error
          ? error.message
          : "The example could not be rendered.",
    };
  }
}

class PreviewBoundary extends Component<
  {
    children: ReactNode;
    fallback: ReactNode;
    onError: (message: string) => void;
  },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    this.props.onError(error.message);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function PreviewContents({
  preview,
  remember,
}: {
  preview: ReactNode;
  remember: (view: ReactNode) => void;
}) {
  useEffect(() => remember(preview), [preview, remember]);
  return preview;
}

type LiveExampleProps = {
  label: string;
  source: string;
  matrix?: boolean;
  showInteraction?: boolean;
};

export function LiveExample({
  label,
  source,
  matrix,
  showInteraction,
}: LiveExampleProps) {
  const id = useId();
  const [draft, setDraft] = useState(() => updateDraft(source));
  const [runtimeError, setRuntimeError] = useState("");
  const lastPreview = useRef<ReactNode>(null);
  const remember = useCallback((view: ReactNode) => {
    lastPreview.current = view;
  }, []);
  const error = draft.error || runtimeError;
  const [copyStatus, setCopyStatus] = useState("");
  const textarea = useRef<HTMLTextAreaElement>(null);
  const highlighted = useRef<HTMLPreElement>(null);
  const syncScroll = useCallback((event: UIEvent<HTMLTextAreaElement>) => {
    const layer = highlighted.current;
    if (!layer) return;
    layer.scrollTop = event.currentTarget.scrollTop;
    layer.scrollLeft = event.currentTarget.scrollLeft;
  }, []);

  async function copyCode() {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(draft.code);
        setCopyStatus("Copied");
        return;
      }
    } catch {
      // Use the text selection on HTTP or when clipboard permission is denied.
    }
    textarea.current?.focus();
    textarea.current?.select();
    try {
      setCopyStatus(document.execCommand?.("copy") ? "Copied" : "Selected");
    } catch {
      setCopyStatus("Selected");
    }
  }

  return (
    <div className="live-example">
      <div className="live-preview">
        <div
          className={matrix ? "live-preview-matrix" : "live-preview-row"}
          role="group"
          aria-label={`${label} preview`}
        >
          <PreviewBoundary
            key={draft.renderedSource}
            fallback={lastPreview.current}
            onError={setRuntimeError}
          >
            <PreviewContents preview={draft.preview} remember={remember} />
          </PreviewBoundary>
        </div>
        {showInteraction && (
          <div className="live-preview-interaction" aria-hidden="true">
            <span data-state="rest">Rest</span>
            <span data-state="hover">Hovered</span>
            <span data-state="focus">Keyboard focus</span>
            <span data-state="pressed">Pressed</span>
          </div>
        )}
      </div>
      <div className="live-example-code">
        <div className="live-example-toolbar">
          <label htmlFor={id}>JSX</label>
          <div>
            <span role="status" className="live-copy-status">
              {copyStatus}
            </span>
            <Button variant="text" onClick={() => void copyCode()}>
              Copy
            </Button>
            <Button
              variant="text"
              disabled={draft.code === source}
              onClick={() => {
                setDraft(updateDraft(source));
                setRuntimeError("");
                setCopyStatus("");
              }}
            >
              Reset
            </Button>
          </div>
        </div>
        <div className="live-example-editor">
          <CodeBlock
            code={draft.code}
            language="tsx"
            theme="astrui"
            wrap={false}
            ref={highlighted}
            aria-hidden="true"
            className="live-example-highlight"
          />
          <TextArea
            autoResize={false}
            ref={textarea}
            id={id}
            aria-label={`Edit ${label.toLowerCase()} JSX`}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className="live-example-input"
            value={draft.code}
            rows={Math.max(3, Math.min(12, draft.code.split("\n").length))}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            onScroll={syncScroll}
            onChange={(event) => {
              const code = event.currentTarget.value;
              setDraft((current) => updateDraft(code, current));
              setRuntimeError("");
              setCopyStatus("");
            }}
          />
        </div>
        {error && (
          <p id={`${id}-error`} role="alert" className="live-example-error">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
