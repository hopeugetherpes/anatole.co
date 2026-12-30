import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

// GHSA-p9q2-3w37-w9wr / CVE-2026-162207: no minimatch 11.0.0–11.0.24.
test("lockfile excludes minimatch versions affected by CVE-2026-162207", () => {
  const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
  const affected = Object.entries(lock.packages).filter(([path, entry]) => {
    const isMinimatch = entry.name === "minimatch" || /(?:^|\/)node_modules\/minimatch$/.test(path) || /\/minimatch\/-\/minimatch-/.test(entry.resolved ?? "");
    const version = /^11\.0\.(\d+)(?:[-+].*)?$/.exec(entry.version ?? "");
    return isMinimatch && version && Number(version[1]) < 25;
  });
  assert.deepEqual(affected.map(([path, entry]) => `${path}: ${entry.version}`), []);
});
