import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const output = resolve(process.argv[2] ?? "release-artifacts");
const library = fileURLToPath(new URL("../packages/astrui/", import.meta.url));
assert(!output.startsWith(library), "Write the tarball outside the package directory.");
mkdirSync(output, { recursive: true });
const [pack] = JSON.parse(
  execFileSync("npm", ["pack", "--ignore-scripts", "--json", "--pack-destination", output], {
    cwd: library,
    encoding: "utf8",
  }),
);
const archive = join(output, pack.filename);
const shippedMetadata = new Set(["LICENSE", "README.md", "THIRD_PARTY_NOTICES.md", "CHANGELOG.md", "package.json"]);
for (const { path } of pack.files) {
  assert(path.startsWith("dist/") || shippedMetadata.has(path), `Unexpected package file: ${path}`);
  assert(!path.endsWith(".tgz"), `Nested release archive: ${path}`);
}
for (const path of ["LICENSE", "dist/styles.css", "dist/index.js", "dist/index.d.ts"]) {
  assert(pack.files.some((entry) => entry.path === path), `Missing package file: ${path}`);
}

const consumer = mkdtempSync(join(tmpdir(), "astrui-consumer-"));
try {
  writeFileSync(join(consumer, "package.json"), JSON.stringify({ name: "astrui-smoke-test", private: true }));
  execFileSync("npm", ["install", "--ignore-scripts", "--no-audit", "--no-fund", "--no-package-lock", archive], {
    cwd: consumer,
    stdio: "inherit",
  });
  execFileSync(process.execPath, ["--input-type=module", "--eval", `
    import assert from "node:assert/strict";
    import { readFileSync } from "node:fs";
    import { createElement } from "react";
    import { renderToStaticMarkup } from "react-dom/server";
    import { Button, DatePicker, Select, TreeView } from "@astrnode/astrui";
    import { Button as DirectButton } from "@astrnode/astrui/Button";
    import { TreeView as DirectTreeView } from "@astrnode/astrui/TreeView";

    assert.equal(DirectButton, Button);
    assert.equal(DirectTreeView, TreeView);
    assert.match(renderToStaticMarkup(createElement(Button, {}, "Save")), /Save/);
    assert.match(renderToStaticMarkup(createElement(Select, { instanceId: "smoke", options: [] })), /combobox/);
    assert.match(renderToStaticMarkup(createElement(DatePicker, {})), /<input/);
    assert.match(readFileSync(new URL(import.meta.resolve("@astrnode/astrui/styles.css")), "utf8"), /--color-accent/);
  `], { cwd: consumer, stdio: "inherit" });
} finally {
  rmSync(consumer, { recursive: true, force: true });
}
console.log(`Verified tarball: ${archive}`);
