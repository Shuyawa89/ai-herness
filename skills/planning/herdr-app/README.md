# Herdr plan preview

## One-time setup for Herdr App

Install this mod once per machine so Herdr App can render the Planner's Markdown in a pane. You do not run these commands for each plan. The integration requires `herdr-app`, `hc`, and `node` and was verified with Herdr App 0.1.18.

From the harness root, run:

```sh
src=skills/planning/herdr-app/mods/workflow-plan-preview
mods="${HERDR_APP_HOME:-${XDG_CONFIG_HOME:-$HOME/.config}/herdr-app}/mods"
herdr-app check "$src" && mkdir -p "$mods" &&
  mkdir "$mods/workflow-plan-preview" &&
  cp "$src/main.js" "$src/read-plan.js" "$src/mod.json" "$mods/workflow-plan-preview/"
```

This does not overwrite an existing mod directory. After setup, the Planner opens the preview next to its focused terminal in the visible local tab. Saving the plan updates the preview. Mermaid is shown as code rather than as a diagram. The split and focus restore are separate operations, so a tab or pane switch at exactly that time may not stick. The preview does not apply to Prewalk.

## Troubleshooting

If the preview cannot open, planning continues. Set `HERDR_WORKFLOW_PLAN_VIEWER=off` to disable it. In the focused Herdr terminal for the project, diagnose a plan without opening a pane. Use the absolute paths to the helper and to the plan:

```sh
node /absolute/path/to/harness/skills/planning/scripts/show-workflow-plan.mjs --diagnose /absolute/path/to/workflow-plan.md
```

Use `--retry` instead of `--diagnose` to reopen a plan only after checking that it is not already open.

Herdr CLI still uses `herdr-file-viewer`. Press `r` if it does not refresh. Styled Markdown may require `glow`, and Git-ignored filenames may appear in its tree.

To run the preview tests: `node --test tests/show-workflow-plan_test.mjs tests/workflow-plan-preview_test.mjs`.
