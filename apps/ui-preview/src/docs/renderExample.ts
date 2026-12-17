import { parseExpression } from "@babel/parser";
import { createElement, Fragment, type ReactNode } from "react";
import { buttonSizeLabels } from "./button";
import { previewElements, previewValues } from "./previewScope";

type Element = Extract<
  ReturnType<typeof parseExpression>,
  { type: "JSXElement" }
>;
type ElementChild = Element["children"][number];
type Expression = Exclude<
  Extract<ElementChild, { type: "JSXExpressionContainer" }>["expression"],
  { type: "JSXEmptyExpression" }
>;

const buttonVariants = ["outlined", "text"];
const buttonColors = ["primary", "muted", "error", "accent"];

function known<T>(
  record: Readonly<Record<string, T>>,
  key: string,
): T | undefined {
  return Object.hasOwn(record, key) ? record[key] : undefined;
}

function readValue(expression: Expression): unknown {
  switch (expression.type) {
    case "StringLiteral":
    case "NumericLiteral":
    case "BooleanLiteral":
      return expression.value;
    case "NullLiteral":
      return null;
    case "Identifier":
      if (expression.name === "undefined") return undefined;
      if (Object.hasOwn(previewValues, expression.name))
        return known(previewValues, expression.name);
      throw new Error(`Unknown value ${expression.name}.`);
    case "ArrayExpression":
      return expression.elements.map((item) => {
        if (!item || item.type === "SpreadElement")
          throw new Error("Use named values inside arrays.");
        return readValue(item);
      });
    case "ObjectExpression":
      return Object.fromEntries(
        expression.properties.map((entry) => {
          if (
            entry.type !== "ObjectProperty" ||
            entry.computed ||
            entry.shorthand
          ) {
            throw new Error("Use named properties in objects.");
          }
          const name =
            entry.key.type === "Identifier"
              ? entry.key.name
              : entry.key.type === "StringLiteral"
                ? entry.key.value
                : undefined;
          if (!name) throw new Error("Use a valid property name.");
          return [name, readProp(name, entry.value as Expression)];
        }),
      );
    case "UnaryExpression":
      if (
        expression.operator === "-" &&
        expression.argument.type === "NumericLiteral"
      )
        return -expression.argument.value;
      break;
    case "JSXElement":
    case "JSXFragment":
      return renderExpression(expression);
  }
  throw new Error("Use literal values, JSX, or the example’s named values.");
}

function readProp(name: string, expression?: Expression): unknown {
  if (
    Object.hasOwn(Object.prototype, name) ||
    ["dangerouslySetInnerHTML", "ref", "srcDoc", "formAction"].includes(name)
  ) {
    throw new Error(`The ${name} prop is unavailable in this playground.`);
  }

  const value = expression ? readValue(expression) : true;
  if (/^on/i.test(name) && typeof value !== "function") {
    throw new Error(
      `The ${name} prop is unavailable in this playground without a named action.`,
    );
  }
  if (
    name === "style" &&
    (!value ||
      typeof value !== "object" ||
      Array.isArray(value) ||
      Object.entries(value).some(
        ([key, entry]) =>
          !/^(?:--[\w-]+|[a-zA-Z][a-zA-Z0-9]*)$/.test(key) ||
          (typeof entry !== "string" && typeof entry !== "number"),
      ))
  ) {
    throw new Error(
      "Use an object literal with string or number values for style.",
    );
  }
  return value;
}

function readChild(child: ElementChild): ReactNode {
  if (child.type === "JSXText") {
    const text = child.value
      .split(/\r?\n/)
      .map((line, index, lines) => {
        const start = index === 0 ? line : line.trimStart();
        return index === lines.length - 1 ? start : start.trimEnd();
      })
      .filter(Boolean)
      .join(" ");
    return text || null;
  }
  if (child.type === "JSXSpreadChild")
    throw new Error("Use JSX or literal children.");
  if (child.type === "JSXExpressionContainer") {
    if (child.expression.type === "JSXEmptyExpression") return null;
    return readValue(child.expression) as ReactNode;
  }
  return renderExpression(child);
}

function renderExpression(
  expression: Extract<Expression, { type: "JSXElement" | "JSXFragment" }>,
): ReactNode {
  const children = expression.children
    .map(readChild)
    .filter((child) => child !== null);
  if (expression.type === "JSXFragment")
    return createElement(Fragment, null, ...children);

  const { name, attributes } = expression.openingElement;
  const tag = name.type === "JSXIdentifier" ? name.name : "";
  const component = known(previewElements, tag);
  if (!component)
    throw new Error(
      `Unknown preview component ${tag || expression.openingElement.name.type}.`,
    );

  const props = Object.fromEntries(
    attributes.map((attribute) => {
      if (
        attribute.type !== "JSXAttribute" ||
        attribute.name.type !== "JSXIdentifier"
      ) {
        throw new Error("Use named props in the example.");
      }
      const { name: key } = attribute.name;
      const { value } = attribute;
      if (value == null) return [key, readProp(key)];
      if (value.type === "JSXExpressionContainer") {
        if (value.expression.type === "JSXEmptyExpression")
          throw new Error(`Use a value for ${key}.`);
        return [key, readProp(key, value.expression)];
      }
      return [key, readProp(key, value)];
    }),
  );

  if (tag === "Button") {
    if (
      props.variant !== undefined &&
      !buttonVariants.includes(String(props.variant))
    ) {
      throw new Error(
        "Choose outlined or text for variant, or omit it for the default button.",
      );
    }
    if (
      props.color !== undefined &&
      !buttonColors.includes(String(props.color))
    ) {
      throw new Error("Choose primary, muted, error, or accent for color.");
    }
    if (
      props.size !== undefined &&
      (typeof props.size !== "string" ||
        !Object.hasOwn(buttonSizeLabels, props.size))
    ) {
      throw new Error(
        `Choose ${Object.keys(buttonSizeLabels).join(", ")} for size.`,
      );
    }
  }

  return createElement(component, props, ...children);
}

export function renderExample(source: string): ReactNode {
  if (!source.trim()) return null;
  const expression = parseExpression(source, { plugins: ["jsx"] });
  if (expression.type !== "JSXElement" && expression.type !== "JSXFragment") {
    throw new Error("Start with a JSX element or fragment.");
  }
  return renderExpression(expression);
}
