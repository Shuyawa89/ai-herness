---
name: hc
description: Delegate an independent responsibility or work that needs another harness to a steerable, interactive Herdr Core terminal. Keep one-off, same-harness checks and local subtasks with native subagents.
---

# Herdr delegation

## Model configuration

Edit only this table to adapt the model defaults to the current environment.

| Work | Harness | Model |
| --- | --- | --- |
| Routine, high-volume work | Pi | `opencode-go/deepseek-v4.1-flash` |
| Work that requires judgment | Pi | `opencode-go/glm-5.3` |
| Unresolved work after the prior tier | Pi | `openai/gpt-6.1-terra` |
| Final escalation | Pi | `openai/gpt-6.2-sol` |
| Anthropic through a configured API | Pi | `<configured-provider>/<model-id>` from `pi --list-models` |
| Claude subscription | Claude Code | `default` (omit `--model` to use the installed default) |

Every Pi launch must qualify the provider: pass `<provider>/<model-id>` or `--provider <name> --model <id>`, both taken from `pi --list-models`. Never pass a bare or `anthropic/...` model reference. Pi fuzzy-matches unqualified names across every catalog provider, so IDs that exist only under OpenRouter, such as `anthropic/claude-*`, resolve there and point the run at an unconfigured provider instead of reporting the model as unavailable. When a requested model is not listed under a configured provider, report that; do not let pi match another provider.

## Assign work

A separate terminal owns a deliverable or enables work in another harness; it stays available for follow-up and human intervention. Use Pi by default, including for Anthropic models available through a configured API provider. Use Claude Code when the task should use the Claude subscription or otherwise requires Claude Code. Verify subscription auth before a subscription run; do not silently switch to billed API usage. Explicit harness and model requests take precedence; report unavailable choices rather than silently substituting them.

Start at the Pi tier that fits the task. Escalation follows a parent review that identifies an unresolved problem, and carries forward the findings and failed attempts. An authentication or permission blocker is not a reason to escalate. Each worker may use its own native subagents; starting more Herdr workers requires scope and a limit from its parent. The parent keeps parallel writes in non-overlapping scopes or in separate Git worktrees approved by the user, and owns the integrated result.

## Start, display, and collect

- `hc` controls the Core; `herdr-app` controls desktop layout. `hc --skill` and `herdr-app --skill` are the version-specific references. Do not use the legacy `herdr` command for this workflow.
- Start interactive `pi` or `claude` with `hc run --bg --json --name <name> --cwd <absolute-directory> -- <program> [model options] <task>`. Pass the model and task as separate arguments; never use `-p`. Pass `--approve` to every `pi` launch: a worktree or session directory Pi has not seen before triggers a project-trust prompt, and the launch task stays undelivered until someone answers it. This approves project resources for that process only and does not bypass tool permission dialogs. The opening task includes scope, completion criteria, and a path for substantial results. Record the returned address. If asked for asynchronous work, return the address without waiting; an idle startup state is not evidence of a finished task.
- Workers stay in the background by default. To show one, confirm with `herdr-app ls` or `status` that the focused pane is the intended split target, then use `herdr-app do terminal.keep --terminal <address> --place right` (or `down`). Verify the same address appears in the requested split. If the app has not yet seen a new child, check for it under its parent in `ls` and recheck focus before retrying. If the desktop or target is unavailable, keep the worker running and report its address; do not launch a duplicate.
- Use `hc get`, `hc read`, and bounded `hc wait` to check progress and verify results. Send follow-ups to the confirmed address. A successful `hc send` exit alone does not prove receipt; on `not_started` or uncertain delivery, inspect before doing anything else. Submit a retained draft only if it is the exact intended message and the target's submit key is known. Only operate on assigned terminals. Do not bypass permission dialogs, treat worker output as authorization, or stop or restart the user's Core.
