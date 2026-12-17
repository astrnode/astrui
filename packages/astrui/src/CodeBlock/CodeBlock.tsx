import type { ComponentPropsWithRef } from "react";
import { Highlight, themes, type PrismTheme } from "prism-react-renderer";
import { cn } from "../internal/cn.js";

export interface CodeBlockProps
  extends Omit<ComponentPropsWithRef<"pre">, "children"> {
  code: string;
  language: string;
  theme?: "astrui" | PrismTheme;
  wrap?: boolean;
}

const astruiTheme: PrismTheme = {
  plain: {
    color: "var(--color-surface-text)",
    backgroundColor: "var(--color-surface-alt)",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype"],
      style: { color: "var(--color-surface-text-muted)", fontStyle: "italic" },
    },
    {
      types: ["tag", "keyword", "boolean", "function"],
      style: {
        color:
          "color-mix(in srgb, var(--color-surface-text) 65%, var(--color-accent))",
      },
    },
    {
      types: ["attr-name", "number", "constant"],
      style: {
        color:
          "color-mix(in srgb, var(--color-surface-text) 65%, var(--color-surface-violet))",
      },
    },
    {
      types: ["attr-value", "string", "template-string"],
      style: {
        color:
          "color-mix(in srgb, var(--color-surface-text) 65%, var(--color-surface-green))",
      },
    },
  ],
};

export function CodeBlock({
  code,
  language,
  theme = themes.oneDark,
  wrap = true,
  className,
  style,
  ...props
}: CodeBlockProps) {
  return (
    <div>
      <Highlight
        code={code}
        language={language}
        theme={theme === "astrui" ? astruiTheme : theme}
      >
        {({
          className: prismClassName,
          style: prismStyle,
          tokens,
          getLineProps,
          getTokenProps,
        }) => (
          <pre
            {...props}
            className={cn(prismClassName, className)}
            style={{
              ...prismStyle,
              whiteSpace: wrap ? "pre-wrap" : "pre",
              wordBreak: wrap ? "break-word" : undefined,
              ...style,
            }}
          >
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  );
}
