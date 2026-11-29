# Personal AI Harness

English | [日本語](README.md)

Shared personal instructions and Agent Skills for Claude Code, Codex, and Pi.

## What is managed

- `AGENTS.md`: the single source of truth for global instructions.
- `skills/`: canonical shared skills using the Agent Skills `SKILL.md` format, including Codex policy metadata where needed.
- `skill-variants/explicit/`: Claude Code and Pi variants that add `disable-model-invocation: true` to explicit-only skills. Tests enforce `SKILL.md` parity with the canonical skills.
- `extensions/`: versioned Pi extensions, loaded automatically by Pi.
- `bootstrap`: safe, repeatable setup for a new machine.

The bootstrap script connects:

```text
~/.claude/CLAUDE.md   -> <repo>/AGENTS.md
~/.codex/AGENTS.md    -> <repo>/AGENTS.md
~/.pi/agent/AGENTS.md -> <repo>/AGENTS.md

# Ordinary shared skills
~/.claude/skills/<name> -> <repo>/skills/<name>
~/.codex/skills/<name>  -> <repo>/skills/<name>
~/.agents/skills/<name> -> <repo>/skills/<name>

# Explicit-only skills
~/.claude/skills/<name> -> <repo>/skill-variants/explicit/<name>
~/.codex/skills/<name>  -> <repo>/skills/<name>
~/.agents/skills/<name> -> <repo>/skill-variants/explicit/<name>

~/.pi/agent/extensions/ai-harness-prewalk.ts
  -> <repo>/extensions/pi-prewalk.ts
```

Only skills on the bootstrap allowlist are distributed. Normally, all three tools receive the canonical `skills/<name>` directory; only explicit-only skills use the tool-specific sources shown above. Pi reads `~/.agents/skills` directly. Codex system skills remain untouched; only a same-name harness-skill conflict stops installation.

## Set up another machine

```bash
git clone <YOUR_REPOSITORY_URL> ~/ai-harness
cd ~/ai-harness
./bootstrap --dry-run
./bootstrap
./bootstrap --check
```

The script is location-independent even though `~/ai-harness` is the recommended clone path.

## Safety behavior

- Existing instruction files are moved to a timestamped backup before links are created.
- An existing same-name skill is linked only when its contents match the repository copy.
- A different same-name skill stops the entire preflight before any change is made.
- A failed installation rolls back links and restores files moved during that run.
- Re-running `./bootstrap` is a no-op when everything is already connected.
- Links for skills removed from the repository are detected, backed up, and removed on the next install.

Backups are stored outside the repository under:

```text
${XDG_STATE_HOME:-~/.local/state}/ai-harness/backups/
```

For atomic moves, the backup directory must be on the same filesystem as the existing configuration being replaced. If `XDG_STATE_HOME` points to another volume, set `AI_HARNESS_STATE_ROOT` to a private directory on the home volume for the bootstrap run.

The bootstrap also stores its managed-link manifest at `${XDG_STATE_HOME:-~/.local/state}/ai-harness/managed-links.tsv` so removed skills can be detected safely.

Tool credentials, auth files, sessions, model settings, hooks, and tool-specific runtime assets are never copied into this repository. Versioned extension source is safe to keep here; bootstrap symlinks the reviewed Prewalk extension into Pi's global extension directory.

Third-party material and its license details are recorded in `THIRD_PARTY_NOTICES.md`.

## Add or update a shared skill

1. Add or update the canonical `skills/<name>/SKILL.md` and its supporting files.
2. For an explicit-only skill, add or update its Codex `agents/openai.yaml` and Claude Code / Pi `skill-variants/explicit/<name>`. Keep the variant's `SKILL.md` identical to the canonical skill except for the control frontmatter.
3. Review the skill for secrets, unsafe commands, and machine-specific paths.
4. Run `./bootstrap` to create missing per-tool links.
5. Run `./bootstrap --check`, then commit the reviewed change.

Some skill installers maintain their own lock files outside this repository and may replace a managed link during an update. If `--check` detects drift, review the upstream change, copy the intended version into `skills/`, and run the bootstrap again.

## Understanding and design-check skills

`understand` and `design-check` are never selected automatically for ordinary requests. Invoke them explicitly when needed.

Codex reads the canonical `skills/<name>` directory and disables implicit invocation through `allow_implicit_invocation: false` in `agents/openai.yaml`. Claude Code and Pi read `skill-variants/explicit/<name>`, which adds `disable-model-invocation: true`. Tests verify that each variant's `SKILL.md` otherwise matches its canonical skill.

- `understand`: explains an unfamiliar implementation or concept progressively, starting with the purpose and one concrete example before introducing the minimum technical detail.
- `design-check`: concisely identifies the end state, responsibilities, data flow, design decisions, and likely blind spots before any code is written.

| Tool | `understand` example | `design-check` example |
| --- | --- | --- |
| Claude Code | `/understand Why is the transaction here?` | `/design-check Review the approach for this issue` |
| Codex | `$understand Why is the transaction here?` | `$design-check Review the approach for this issue` |
| Pi | `/skill:understand Why is the transaction here?` | `/skill:design-check Review the approach for this issue` |

The Pi variants are linked into `~/.agents/skills`, which Pi reads directly.

## Pi Prewalk

Prewalk uses a frontier model (the first model) for exploration, a concrete plan, and one real code mutation, then switches to a cheaper worker model (the second model) in the **same Pi session**.

The route is machine-local and lives outside Git as `prewalk.json` in the harness directory root (gitignored). Create it whenever you adopt Prewalk; the recommended timing is before the first task you want to hand off. Until it exists, `/prewalk` needs explicit model arguments, and `./bootstrap` prints a reminder on each run while the file is missing:

```json
{
  "first_model": "<provider/first-model>",
  "second_model": "<provider/second-model>"
}
```

From the target project directory, start Pi normally:

```bash
pi
```

Then run `/prewalk` before submitting the task. It resolves the route from the local config; `/prewalk <second>` or `/prewalk <first> <second>` overrides it for one invocation, and `/prewalk off` disarms it.

The selected models must already be authenticated and appear in `pi --list-models`. Provider definitions and credentials belong in `~/.pi/agent/models.json` and Pi's credential storage, never in this repository. Prewalk writes its plan and scratch artifacts in the session workspace described below. `.temp-local/` is globally ignored by Git.

`skills/harness-workflow/` captures the article's reusable role split: Explore, Planner, Worker, Critic, and Promoter. Only the Skill allowlist at the top of `bootstrap` is linked into each tool; add a name there to distribute another skill. Canonical sources are used by default, while explicit-only skills use the tool-specific sources described above. The harness ships no environment-specific skills or model choices.

The current request's language selects one role and one Skill; the harness does not force a remembered `/workflow` command vocabulary. Planner approval and final completion remain conversational human gates. For substantial Pi implementation work, run `/prewalk` before the task to use the frontier-to-worker handoff.

## Session workspaces

Plans, notes, and verification artifacts live in a session-specific directory in the target project:

```text
.temp-local/sessions/
  20261026-143052-plan-isolation/
    workflow-plan.md
    notes.md
  20261026-143052-plan-isolation-2/
    workflow-plan.md
```

Names combine a local-time timestamp with a short English task description. Only collisions receive numeric suffixes such as `-2` and `-3`; no UUID is needed. The agent runs Planning's `scripts/session-workspace.mjs` with `node`, the absolute project directory, and the short description. Atomic directory creation prevents independent sessions choosing the same name from overwriting existing files. No additional packages are required; the helper uses Node.js.

In Pi, the model calls `prewalk_workspace` with the short description to use the same allocator. Pi stores the path in the session history, preserving it across rearming `/prewalk`, compaction, and resume. Independent new and forked sessions allocate separate directories. The frontier guard does not accept another session's plan as permission to edit source or allow writes to another session's scratch files.

Ordinary skills retain the absolute directory in the conversation and handoff context. Resume with an explicit reference, for example: "Continue the approved plan at `.temp-local/sessions/20261026-143052-plan-isolation/workflow-plan.md`." Recover a missing path from that session's own records rather than choosing the latest directory. A new task in the same session preserves earlier approved plans before writing a fresh plan.

Plan headings, explanatory prose, and diagram labels use Japanese; paths, commands, and identifiers retain their original form. Existing artifacts such as `.temp-local/workflow-plan.md` are not automatically moved or deleted. This isolates scratch artifacts; concurrent source-code edits still need separate worktrees or another isolation mechanism.

After writing a plan, the ordinary Planner invokes `skills/planning/scripts/show-workflow-plan.mjs` once. Unsupported environments and launch failures are silent and do not interrupt the approval gate. This display integration does not apply to Prewalk.

- **Herdr App**: With `herdr-app`, `hc`, and `node` available and the mod below installed, the plan opens to the right of the focused caller terminal in the visible local tab. The helper verifies the plan against that terminal's working directory. The native Markdown preview refreshes when the plan is saved. Mermaid remains a code block rather than a diagram. If the split takes focus, the helper tries to restore it to the caller. The App checks status, splits, and restores focus in separate operations, so a tab or pane switch during those operations may not stick.
- **Herdr CLI**: An enabled `herdr-file-viewer` opens the plan as before. Press `r` if it doesn't refresh automatically. Styled Markdown may require `glow`, and Git-ignored filenames can appear in the viewer tree.

Install the Herdr App mod from the harness root (verified on Herdr App 0.1.18). These first-time installation commands do not overwrite an existing directory of the same name.

```sh
src=skills/planning/herdr-app/mods/workflow-plan-preview
mods="${HERDR_APP_HOME:-${XDG_CONFIG_HOME:-$HOME/.config}/herdr-app}/mods"
herdr-app check "$src" && mkdir -p "$mods" &&
  mkdir "$mods/workflow-plan-preview" &&
  cp "$src/main.js" "$src/read-plan.js" "$src/mod.json" "$mods/workflow-plan-preview/"
```

Set `HERDR_WORKFLOW_PLAN_VIEWER=off` to disable the integration. To diagnose or explicitly reopen a plan, run `node <planning-skill>/scripts/show-workflow-plan.mjs --diagnose <absolute-plan-path>` or `node <planning-skill>/scripts/show-workflow-plan.mjs --retry <absolute-plan-path>`. Before retrying, check that a viewer pane has not already opened.

Checks: `node --test tests/show-workflow-plan_test.mjs tests/workflow-plan-preview_test.mjs tests/session-workspace_test.mjs`, `node tests/prewalk_test.mjs`, `node --test tests/prewalk-adapter_test.mjs`, and `bash tests/bootstrap_test.sh`.

## Existing machine-specific configuration

The bootstrap deliberately does not modify `~/.codex/config.toml`, Claude settings, Pi settings, authentication, hooks, agents, or prompts. It adds only the reviewed shared Skills and the reviewed Pi Prewalk extension as symlinks. Repository-specific `AGENTS.md` and `CLAUDE.md` files continue to apply according to each tool's normal precedence rules.

When working inside this repository, the same `AGENTS.md` may be discovered once globally and once as project guidance. This is harmless, but other repositories are the normal working location for this harness.

## Live task dashboard

`skills/task-dashboard/` provides a shared dashboard from ordinary Pi, Claude Code, Codex, and other agent sessions. The [skill](skills/task-dashboard/SKILL.md) registers the task and supplies a local URL without a special agent launcher or extension. A sidebar switches independent tasks; each task retains its plan, participants, models, elapsed times, history, working directories, branches, and checkout kinds.

The shared tool uses Go's standard library. Run `bash skills/task-dashboard/scripts/build.sh` to build with an available Go toolchain or mise Go 1.27.2. The default binary is `~/.local/state/task-dashboard/bin/task-dashboard`; it needs neither Go nor Python at runtime. Binaries are platform-specific; process detachment and file locking currently target macOS/Linux.

Task reports are stored separately under `~/.local/state/task-dashboard/` (override with `--root`). `task-dashboard server start` starts the loopback server independently of the calling session; `server status` and `server stop` inspect/stop the verified instance. No OS service or login autostart is installed. Stopping preserves data, affects all tasks' browser access, and ordinary report updates never restart serving.

The coordinator registers children before dispatch; write-capable children issue short participant reports. File locks and atomic replacement preserve concurrent writers. Explicit working directories let the tool obtain Git facts deterministically. The browser polls compact task summaries less often and only the selected report about once a second, without model activity. Before handing control back, the coordinator uses `finish` to report both task and coordinator state: result delivery is completed, a question or approval request is waiting, and errors are failed. The task list filters all, running, attention, or completed entries. This displays reported progress, not automatic detection of skipped final updates or crashes. The [example data](skills/task-dashboard/assets/progress.example.json) is fictional. Legacy standalone JSON/static serving and the Python updater remain supported.

`task-dashboard` stays on the bootstrap shared-skill allowlist. Checks: `node --test tests/dashboard-template.test.mjs tests/dashboard-multi.test.mjs`, `python3 tests/dashboard-reporting_test.py`, and `cd skills/task-dashboard && mise exec go@1.27.2 -- go test ./...`.
