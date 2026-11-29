import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { READ_PLAN_SOURCE } from "../skills/planning/herdr-app/mods/workflow-plan-preview/read-plan.js";

function fixture(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "workflow-preview-")));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const plan = join(root, ".temp-local", "sessions", "work space", "workflow-plan.md");
  mkdirSync(dirname(plan), { recursive: true });
  return { root, plan };
}

function read(plan) {
  return spawnSync(process.execPath, ["-e", READ_PLAN_SOURCE, "--", plan], { encoding: "utf8", timeout: 3000 });
}

test("the preview reads Markdown again after an editor atomically replaces the plan", (t) => {
  const { plan } = fixture(t);
  writeFileSync(plan, "# 作業プラン\n");
  assert.equal(read(plan).stdout, "# 作業プラン\n");
  writeFileSync(`${plan}.new`, "# 改訂版\n");
  renameSync(`${plan}.new`, plan);
  assert.equal(read(plan).stdout, "# 改訂版\n");
});

test("the preview refuses symlink replacements of the plan and its session folder", { skip: process.platform === "win32" }, (t) => {
  const { root, plan } = fixture(t);
  const foreign = join(root, "foreign");
  mkdirSync(foreign);
  const target = join(foreign, "workflow-plan.md");
  writeFileSync(target, "Must not be shown");
  symlinkSync(target, plan);
  let result = read(plan);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  rmSync(dirname(plan), { recursive: true });
  symlinkSync(foreign, dirname(plan));
  result = read(plan);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
});

test("the preview refuses missing, oversized and non-regular plans", (t) => {
  const { plan } = fixture(t);
  assert.equal(read(plan).status, 1);
  writeFileSync(plan, Buffer.alloc(513 * 1024));
  assert.equal(read(plan).status, 1);
  rmSync(plan);
  mkdirSync(plan);
  assert.equal(read(plan).status, 1);
});
