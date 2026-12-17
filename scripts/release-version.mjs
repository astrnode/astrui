import assert from "node:assert/strict";

export function compareReleaseVersions(left, right) {
  function parts(value) {
    assert.match(value, /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/, "Expected a stable semver version.");
    return value.split(".").map(BigInt);
  }
  const candidate = parts(left);
  const base = parts(right);
  const difference = candidate.findIndex((part, index) => part !== base[index]);
  if (difference < 0) return 0;
  return candidate[difference] > base[difference] ? 1 : -1;
}
