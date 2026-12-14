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

In Pi, run `/prewalk` before describing your task. Set the decision and execution models once in `AGENTS.local.md` as described below. Use authenticated IDs listed by `pi --list-models`.

1. The decision model proposes the goal, scope and checks. Reply `OK` or describe the changes you want.
2. After its first edit, the execution model continues implementation and verification in the same conversation.
3. The decision model checks the final diff and evidence. Reply `OK` to finish or `NG` to revise.

By default, every six execution turns the decision model checks any new changes automatically. Routine checks need no reply. Repeated failures, stalls or scope deviations trigger earlier intervention. Scope changes and unresolved decisions require human input.

Use `/prewalk status` for progress, models and evidence. Use `/prewalk off` to stop routing. On resume, the saved models must still be allowed and available. Automatic routing is Pi-only.

### Compatibility

- Override a run with `/prewalk <executor>` or `/prewalk <planner> <executor>`. An active `harness-models` block enforces role permissions.
- Without the block, `prewalk.json` in the harness root still supports `frontier_model` and `cheap_model` (aliases `first_model` and `second_model`). Two explicit arguments then bypass the JSON file.
- Explicit `milestone_review` or `final_review` settings and existing runs retain their previous behavior. Omit both keys for the new default. See the [Prewalk skill](skills/prewalk/SKILL.md) for details.

`skills/harness-workflow/` captures the article's reusable role split: Explore, Planner, Worker, Critic, and Promoter. Only the Skill allowlist at the top of `bootstrap` is linked into each tool; add a name there to distribute another skill. Canonical sources are used by default, while explicit-only skills use the tool-specific sources described above. The harness ships no environment-specific skills or model choices.

## Choosing a workflow

For clear, local, reversible low-risk changes, state the outcome and verification in chat and proceed. For complex dependencies, material design choices, high risk or explicit planning requests, record reasons, progress and checks in a plan and obtain approval before implementation. Both paths require human completion approval.

When tests are missing, exercise the affected API or UI safely and identify unverified behavior. Use independent review for high risk, significant design decisions or explicit requests. Recheck fixes and their effects only.

Prefer native subagents for one-off checks and hc for ongoing work. Send follow-up edits to the same worker and check for missed messages or outdated results. When explicitly combining the two mechanisms, run Prewalk only in the delegated Pi session with direct human approvals there.

Compare solo, hc and Prewalk on the same machine with the same starting state, success criteria and one follow-up request. Record solved tasks, total parent and worker spend or quota consumption, elapsed time, rework, stops and parent takeovers. Divide total spend including failures by solved tasks. Mark unavailable values unknown.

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

When the ordinary Planner writes a plan, Herdr App opens a Markdown preview to the right ([one-time setup](skills/planning/herdr-app/README.md)). Herdr CLI continues to use `herdr-file-viewer`.

Checks: `node --test tests/show-workflow-plan_test.mjs tests/session-workspace_test.mjs`, `node tests/prewalk_test.mjs`, `node --test tests/prewalk_adapter_test.mjs tests/prewalk_runtime_test.mjs tests/prewalk_routing_test.mjs`, `node tests/prewalk-workspace_test.mjs`, and `bash tests/bootstrap_test.sh`.

## Per-environment settings (AGENTS.local.md)

When missing, `./bootstrap` creates `AGENTS.local.md` in the harness root from the [defaults](AGENTS.local.md.example) and links it beside the Claude Code, Codex and Pi instructions. Existing settings are preserved. Neither `--dry-run` nor `--check` writes files. Keep this gitignored file free of secrets.

1. On each machine, configure `native` for built-in subagents and `pi` for Pi via hc and Prewalk. Use `decision` for requirements, design and substantive review, and `execution` for research, implementation and checks.
2. Replace `null` in `default` with an automatic model ID or leave it unset to disable automatic selection. List additional IDs under `explicit` only for direct user selection. A Pi decision example is `{"default":"example/planner","explicit":["example/alternate"]}`. Use full `provider/model` IDs for Pi and tool-specific IDs for native agents.
3. Change the opening code fence from `json` to `harness-models` to activate the policy. For existing files, add just one such block from the template. Invalid or duplicate blocks and unauthorized role choices prevent Prewalk from starting or resuming.

Native and hc model choices follow instructions. The Pi extension enforces the policy for Prewalk. Keep decisions with verified models. Local settings cannot override safety, approval or Git rules.

## Existing machine-specific configuration

The bootstrap deliberately does not modify `~/.codex/config.toml`, Claude settings, Pi settings, authentication, hooks, agents, or prompts. Repository-specific `AGENTS.md` and `CLAUDE.md` files continue to apply according to each tool's normal precedence rules.

When working inside this repository, the same `AGENTS.md` may be discovered once globally and once as project guidance. This is harmless, but other repositories are the normal working location for this harness.

## Live task dashboard

`skills/task-dashboard/` provides a shared dashboard from ordinary Pi, Claude Code, Codex, and other agent sessions. The [skill](skills/task-dashboard/SKILL.md) registers the task and supplies a local URL without a special agent launcher or extension. A sidebar switches independent tasks; each task retains its plan, participants, models, elapsed times, history, working directories, branches, and checkout kinds.

The shared tool uses Go's standard library. Run `bash skills/task-dashboard/scripts/build.sh` to build with an available Go toolchain or mise Go 1.27.2. The default binary is `~/.local/state/task-dashboard/bin/task-dashboard`; it needs neither Go nor Python at runtime. Binaries are platform-specific; process detachment and file locking currently target macOS/Linux.

Task reports are stored separately under `~/.local/state/task-dashboard/` (override with `--root`). `task-dashboard server start` starts the loopback server independently of the calling session; `server status` and `server stop` inspect/stop the verified instance. No OS service or login autostart is installed. Stopping preserves data, affects all tasks' browser access, and ordinary report updates never restart serving.

The coordinator registers children before dispatch; write-capable children issue short participant reports. File locks and atomic replacement preserve concurrent writers. Explicit working directories let the tool obtain Git facts deterministically. The browser polls compact task summaries less often and only the selected report about once a second, without model activity. Before handing control back, the coordinator uses `finish` to report both task and coordinator state: result delivery is completed, a question or approval request is waiting, and errors are failed. The task list filters all, running, attention, or completed entries. This displays reported progress, not automatic detection of skipped final updates or crashes. The [example data](skills/task-dashboard/assets/progress.example.json) is fictional. Legacy standalone JSON/static serving and the Python updater remain supported.

`task-dashboard` stays on the bootstrap shared-skill allowlist. Checks: `node --test tests/dashboard-template.test.mjs tests/dashboard-multi.test.mjs`, `python3 tests/dashboard-reporting_test.py`, and `cd skills/task-dashboard && mise exec go@1.27.2 -- go test ./...`.
