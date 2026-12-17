// @vitest-environment node
import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { Modal } from "./Modal.js";

it("does not create a portal on the server", () => {
  expect(renderToString(<Modal open>Client-only dialog</Modal>)).toBe("");
});
