import { useEffect, useId } from "react";
import { Button } from "@astrnode/astrui/Button";
import { InlineCode } from "@astrnode/astrui/InlineCode";
import { Input } from "@astrnode/astrui/Input";
import { TableOfContents } from "@astrnode/astrui/TableOfContents";
import { LiveExample } from "./LiveExample";
import type { AppearanceProps, ComponentDoc } from "./types";

type ComponentPageProps = AppearanceProps & { doc: ComponentDoc };

export default function ComponentPage({
  doc,
  accent,
  defaultAccent,
  onAccentChange,
}: ComponentPageProps) {
  const accentInputId = useId();

  useEffect(() => {
    const { hash } = window.location;
    if (!hash || window.scrollY !== 0) return;

    // The browser may look for the fragment before this lazy page mounts.
    const section = doc.examples.find(
      ({ id }) => `#${encodeURIComponent(id)}` === hash,
    );
    if (section) document.getElementById(section.id)?.scrollIntoView();
  }, [doc.examples]);

  return (
    <article className="component-doc component-doc-with-navigation">
      <header className="component-doc-header component-page-header">
        <div>
          <h1>{doc.name}</h1>
          <p>{doc.description}</p>
        </div>
        <div className="component-accent-control">
          <label htmlFor={accentInputId}>Accent color</label>
          <Input
            id={accentInputId}
            type="color"
            value={accent}
            onInput={(event) => onAccentChange(event.currentTarget.value)}
            className="component-accent-input"
          />
          <InlineCode>{accent}</InlineCode>
          <Button
            variant="outlined"
            aria-label="Reset accent color"
            disabled={accent === defaultAccent}
            onClick={() => onAccentChange(defaultAccent)}
          >
            Reset
          </Button>
        </div>
      </header>
      <TableOfContents
        className="component-doc-contents"
        headings={doc.examples.map(({ id, title }) => ({ id, title }))}
      />
      <div className="component-doc-examples" key={doc.slug}>
        {doc.examples.map(
          ({ id, title, source, description, matrix, showInteraction }) => (
            <section
              key={id}
              id={id}
              className="component-doc-section"
              aria-labelledby={`${id}-heading`}
            >
              <h2 id={`${id}-heading`}>{title}</h2>
              {description && <p>{description}</p>}
              <LiveExample
                label={`${doc.name} ${title}`}
                source={source}
                matrix={matrix}
                showInteraction={showInteraction}
              />
            </section>
          ),
        )}
      </div>
    </article>
  );
}
