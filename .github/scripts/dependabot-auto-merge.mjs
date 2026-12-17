import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { setTimeout as delay } from "node:timers/promises";
import { isDeepStrictEqual } from "node:util";

const repository = "astrnode/astrui";
const baseBranch = "develop";
const allowedDependencies = {
  "packages/astrui/package.json": ["@testing-library/jest-dom", "@testing-library/react"],
  "apps/ui-preview/package.json": ["@types/node"],
};
const stableVersion = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const validSha = /^[a-f0-9]{40}$/;

export function allowedPatch(manifest, before, after) {
  if (!Object.hasOwn(allowedDependencies, manifest)) return;
  const changed = allowedDependencies[manifest].filter(
    (name) => before.devDependencies?.[name] !== after.devDependencies?.[name],
  );
  if (changed.length !== 1) return;

  const [name] = changed;
  const previousVersion = before.devDependencies?.[name];
  const nextVersion = after.devDependencies?.[name];
  if (typeof previousVersion !== "string" || typeof nextVersion !== "string") return;
  const previous = stableVersion.exec(previousVersion);
  const next = stableVersion.exec(nextVersion);
  if (!previous || !next || previous[1] !== next[1] || previous[2] !== next[2] ||
      BigInt(previous[3]) >= BigInt(next[3])) return;

  const expected = {
    ...before,
    devDependencies: { ...before.devDependencies, [name]: next[0] },
  };
  if (isDeepStrictEqual(expected, after)) return { name, from: previous[0], to: next[0] };
}

export function eligiblePull(pull) {
  return pull.state === "open" && !pull.draft &&
    pull.user.login === "dependabot[bot]" &&
    pull.base.ref === baseBranch &&
    pull.head.repo?.full_name === repository &&
    pull.head.ref.startsWith("dependabot/npm_and_yarn/") &&
    validSha.test(pull.head.sha) && validSha.test(pull.base.sha);
}

export function checksPassed(checks) {
  return ["validate", "codecov/patch"].every(
    (name) => checks.some((check) => check.name === name && check.bucket === "pass"),
  ) && checks.every((check) => ["pass", "skipping", "neutral"].includes(check.bucket));
}

function gh(args, input) {
  return execFileSync("gh", args, { encoding: "utf8", input, maxBuffer: 10 * 1024 * 1024 });
}

function api(path, ...args) {
  return JSON.parse(gh(["api", `repos/${repository}/${path}`, ...args]));
}

function getManifest(file, sha) {
  const { content } = api(`contents/${file}?ref=${sha}`);
  return JSON.parse(Buffer.from(content, "base64").toString("utf8"));
}

function getEligibleUpdate(pull) {
  const files = api(`pulls/${pull.number}/files?per_page=3`);
  const manifest = files.find((file) => Object.hasOwn(allowedDependencies, file.filename))?.filename;
  if (files.length !== 2 || !manifest ||
      !files.some((file) => file.filename === "pnpm-lock.yaml") ||
      files.some((file) => file.status !== "modified")) return;

  const commits = api(`pulls/${pull.number}/commits?per_page=2`);
  if (commits.length !== 1 || commits[0].sha !== pull.head.sha ||
      commits[0].author?.login !== "dependabot[bot]" ||
      !commits[0].commit.verification.verified) return;

  return allowedPatch(manifest, getManifest(manifest, pull.base.sha), getManifest(manifest, pull.head.sha));
}

async function waitForChecks(pull) {
  for (let attempt = 0; attempt < 12; attempt++) {
    const current = api(`pulls/${pull.number}`);
    if (!eligiblePull(current) || current.head.sha !== pull.head.sha || current.base.sha !== pull.base.sha) return false;

    const checks = JSON.parse(gh(["pr", "checks", String(pull.number), "--repo", repository, "--json", "name,bucket"]));
    if (checks.some((check) => check.bucket === "fail" || check.bucket === "cancel")) return false;
    if (current.mergeable_state === "clean" && checksPassed(checks)) return true;
    if (attempt < 11) await delay(5000);
  }
  return false;
}

async function main() {
  const dryRun = process.env.DRY_RUN !== "false";
  const validatedHead = process.env.VALIDATED_HEAD;
  const pulls = api(`pulls?state=open&base=${baseBranch}&per_page=100`, "--paginate", "--slurp").flat();
  for (const pull of pulls) {
    if (!eligiblePull(pull) || (validatedHead && pull.head.sha !== validatedHead)) continue;
    const update = getEligibleUpdate(pull);
    if (!update) {
      console.log(`PR #${pull.number} needs manual review.`);
      continue;
    }
    console.log(`PR #${pull.number} updates ${update.name} from ${update.from} to ${update.to}.`);
    if (dryRun) continue;
    if (!await waitForChecks(pull)) {
      console.log(`PR #${pull.number} still needs passing checks or review.`);
      continue;
    }
    const result = JSON.parse(gh(
      ["api", "--method", "PUT", `repos/${repository}/pulls/${pull.number}/merge`, "--input", "-"],
      JSON.stringify({ sha: pull.head.sha, merge_method: "squash" }),
    ));
    if (!result.merged) throw new Error(`GitHub did not merge PR #${pull.number}.`);
    console.log(`Merged PR #${pull.number} as ${result.sha}.`);

    // GitHub suppresses push workflows triggered by the built-in workflow token.
    const dispatchErrors = [];
    for (const workflow of ["ci.yml", "ui-preview-image.yml"]) {
      try {
        gh(["workflow", "run", workflow, "--repo", repository, "--ref", baseBranch]);
      } catch (error) {
        dispatchErrors.push(error);
      }
    }
    if (dispatchErrors.length) throw new AggregateError(dispatchErrors, "Could not dispatch all post-merge checks.");
    return;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
