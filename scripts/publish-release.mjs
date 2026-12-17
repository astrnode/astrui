import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { compareReleaseVersions } from "./release-version.mjs";

const { version, name } = JSON.parse(readFileSync("packages/astrui/package.json", "utf8"));
const { GITHUB_SHA: commit, GITHUB_REF: ref, GITHUB_REPOSITORY: repository, RECORD_ONLY } = process.env;
assert.equal(repository, "astrnode/astrui");
assert.equal(ref, "refs/heads/main");
assert.equal(name, "@astrnode/astrui");
assert.match(commit, /^[a-f0-9]{40}$/);
assert.equal(execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(), commit);
compareReleaseVersions(version, version);

const archive = resolve(process.argv[2], `astrnode-astrui-${version}.tgz`);
const tag = `v${version}`;
const tagRef = `refs/tags/${tag}`;
const integrity = "sha512-" + createHash("sha512").update(readFileSync(archive)).digest("base64");
const registry = "https://registry.npmjs.org/";
const tagLines = execFileSync("git", ["ls-remote", "origin", tagRef, `${tagRef}^{}`], { encoding: "utf8" })
  .trim()
  .split("\n")
  .filter(Boolean);
if (tagLines.length) {
  assert.equal(tagLines.at(-1).split("\t")[0], commit, `${tag} already points to another commit.`);
}

const response = await fetch(new URL(encodeURIComponent(name), registry), {
  signal: AbortSignal.timeout(15_000),
});
assert(response.ok, `npm registry returned ${response.status}. Complete the first publish manually.`);
const published = await response.json();
const current = published.versions?.[version];
if (current) {
  assert.equal(current.dist?.integrity, integrity, `npm already has different bytes for ${name}@${version}.`);
  console.log(`${name}@${version} is already on npm with the expected integrity.`);
} else {
  assert.notEqual(RECORD_ONLY, "true", `Publish the verified ${name}@${version} tarball manually first.`);
  const latest = published["dist-tags"]?.latest;
  assert(!latest || compareReleaseVersions(version, latest) > 0, `Release ${version} cannot replace latest (${latest}).`);
  execFileSync("npm", ["publish", archive, "--access", "public", "--registry", registry], { stdio: "inherit" });
}

if (!tagLines.length) {
  execFileSync("gh", ["api", "--method", "POST", `repos/${repository}/git/refs`, "-f", `ref=${tagRef}`, "-f", `sha=${commit}`], {
    stdio: "inherit",
  });
}
const release = spawnSync("gh", ["release", "view", tag, "--repo", repository, "--json", "url"], { encoding: "utf8" });
if (release.error) throw release.error;
if (release.status === 0) {
  console.log(JSON.parse(release.stdout).url);
} else {
  execFileSync("gh", ["release", "create", tag, "--repo", repository, "--verify-tag", "--title", tag, "--generate-notes"], {
    stdio: "inherit",
  });
}
