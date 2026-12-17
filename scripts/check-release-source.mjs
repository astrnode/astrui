import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { compareReleaseVersions } from "./release-version.mjs";

const [baseCommit, headRef, headRepo] = process.argv.slice(2);
const manifestPath = "packages/astrui/package.json";
const { version, name } = JSON.parse(readFileSync(manifestPath, "utf8"));

assert.equal(name, "@astrnode/astrui");
assert.equal(headRepo, "astrnode/astrui", "Release branches must belong to astrnode/astrui.");
assert.equal(headRef, `release/${version}`, "The release branch must match the package version.");
assert.match(baseCommit, /^[a-f0-9]{40}$/, "Expected the base commit SHA.");
const { version: baseVersion } = JSON.parse(
  execFileSync("git", ["show", `${baseCommit}:${manifestPath}`], { encoding: "utf8" }),
);

assert(
  compareReleaseVersions(version, baseVersion) > 0,
  `Release ${version} must be newer than ${baseVersion} on main.`,
);
console.log(`Release ${version} from ${headRef} is newer than ${baseVersion}.`);
