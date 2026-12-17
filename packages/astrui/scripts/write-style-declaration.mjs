import { writeFile } from "node:fs/promises";

await writeFile(
  new URL("../dist/styles.d.css.ts", import.meta.url),
  "export {};\n",
);
