import { View, div } from "gpui-kit";
import { TextView } from "gpui-base";
import { checking, exec, props, theme, watchFolder, window } from "herdr";
import { READ_PLAN_SOURCE } from "./read-plan.js";
import { NODE } from "./runtime.js";

function sessionFolder(file) {
  if (typeof file !== "string" || file.includes("\0")) return null;
  // The launcher verifies the real path and worktree; reject malformed props here.
  const windows = window()?.platform === "windows";
  const root = windows ? /^(?:[a-z]:|\\\\[^\\]+\\[^\\]+)\\/i : /^\//;
  const relative = file.replace(root, "");
  if (relative === file || (windows && file.includes("/"))) return null;
  const parts = relative.split(windows ? "\\" : "/");
  if (parts.some((part) => !part || part === "." || part === "..")) return null;
  const [temporary, sessions, , name] = parts.slice(-4);
  if (temporary !== ".temp-local" || sessions !== "sessions" || name !== "workflow-plan.md") return null;
  return file.slice(0, -(name.length + 1));
}

export default class WorkflowPlanPreview extends View {
  init(_props, cx) {
    const file = props()?.file;
    const folder = sessionFolder(file);
    this.markdown = folder ? "Loading workflow plan…" : "No valid workflow plan path was provided.";
    if (!folder || checking()) return;
    cx.spawn((cx) => this.follow(file, folder, cx));
  }

  async follow(file, folder, cx) {
    try {
      while (!this.closed) {
        // Rearm before reading so a save during the read triggers another one.
        this.pending = watchFolder(folder);
        const changed = this.pending.then((paths) => paths.length > 0, () => false);
        const markdown = await exec(NODE, ["-e", READ_PLAN_SOURCE, "--", file], { timeout: 3000 }).then(
          ({ code, stdout }) => code === 0 ? stdout || "The workflow plan is empty."
            : code === 1 ? "Cannot read the plan. Check the file, permissions, UTF-8 encoding and 512 KiB limit."
            : "Reader failed. Check Node.js with setup-preview.mjs --check.",
          () => "Cannot start the plan reader or it timed out. Run setup-preview.mjs --check.",
        );
        if (this.closed) return;
        if (this.markdown !== markdown) {
          this.markdown = markdown;
          cx.notify();
        }
        const hasChanges = await changed;
        this.pending = null;
        if (!hasChanges && !this.closed) await cx.sleep(5000);
      }
    } finally {
      this.pending?.cancel();
    }
  }

  close() {
    this.closed = true;
    this.pending?.cancel();
    this.pending = null;
  }

  render() {
    return div().size_full().min_w(0).min_h(0).overflow_hidden().bg(theme().background)
      .child(TextView.markdown("workflow-plan-markdown", this.markdown).size_full().p(16).scrollable(true).raw_html(false));
  }
}
