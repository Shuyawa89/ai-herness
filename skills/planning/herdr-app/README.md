# Herdr plan preview

## Install or update

Use Node.js 22+ on the machine running Herdr App. From the harness root:

```sh
node skills/planning/scripts/setup-preview.mjs
node skills/planning/scripts/setup-preview.mjs --check
```

The installer validates the staged mod with `herdr-app check` before publishing it. It records the actual Node executable in the installed `runtime.js` only. The GUI does not need the shell's PATH. Do not copy the installed mod between machines.

For an existing installation (including the old manual copy), inspect any local changes first. After upgrading the harness or removing the installed Node version, run:

```sh
node skills/planning/scripts/setup-preview.mjs --update
node skills/planning/scripts/setup-preview.mjs --check
```

An explicit update moves the previous directory to the printed backup location outside `mods`. Custom changes are not merged. To roll back, move the new directory aside and restore the backup to the printed target. Reopen the preview to load the new code.

`HERDR_APP_HOME` must point to the same configuration directory used by the desktop app. Otherwise the default is `herdr-app` under `XDG_CONFIG_HOME` or `~/.config`. Use absolute paths. `herdr-app` and `hc` are resolved on PATH; set `HERDR_APP_BIN_PATH` or `HC_BIN_PATH` to the corresponding executable if necessary. The legacy `herdr` CLI uses `HERDR_BIN_PATH` separately.

## Behavior and troubleshooting

Planner opens the preview next to its focused terminal in the visible local tab. Saving the plan updates the preview. Mermaid is shown as code. Splitting and restoring focus are separate operations, so a simultaneous selection change may not stick. This preview is separate from worker tab launches and does not apply to Prewalk.

Planning continues if preview fails. Set `HERDR_WORKFLOW_PLAN_VIEWER=off` to disable it. `--check` validates the installed files, Node path and mod loading, not actual GUI rendering. For missing commands or caller, directory and focus issues, diagnose from the project's focused terminal without opening a pane:

```sh
node skills/planning/scripts/show-workflow-plan.mjs --diagnose /absolute/path/to/workflow-plan.md
```

Use `--retry` instead of `--diagnose` only after confirming no preview is open. If the reader fails, verify that the plan is a regular UTF-8 file under `.temp-local/sessions/<session>/`, at most 512 KiB, with no symlinks in the path.

Herdr CLI still uses `herdr-file-viewer`. Press `r` if it does not refresh. Styled Markdown may require `glow`, and Git-ignored filenames may appear in its tree.

Tests: `node --test tests/show-workflow-plan_test.mjs tests/workflow-plan-preview_test.mjs`.
