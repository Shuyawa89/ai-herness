---
name: hc
description: Delegate work to Herdr Core when it needs a steerable terminal for follow-up or human intervention, or requires another harness. Use native subagents for one-off work in the same harness.
---

# Herdr delegation

## Model configuration

Replace the model values in this table when the environment changes; the routing and concurrency rules refer to tiers, not model names.

| Tier | Responsibility | Default Pi model |
| --- | --- | --- |
| 1 | Well-specified tasks, routine checks, and small fixes | `opencode-go/deepseek-v4.1-flash` |
| 2 | Bounded research, implementation, and diagnosis with independent checks when warranted | `opencode-go/deepseek-v4.1-flash` |
| 3 | Resolve conflicting evidence, clarify ambiguous requirements, and make difficult judgments | `opencode-go/glm-5.3` |
| 4 | Complex multi-step reasoning and synthesis | `opencode-go/kimi-k3.1-pro` |
| 5 | Especially difficult or high-impact judgments | `openai/gpt-6.2-sol` |
| Exceptional escalation | Unresolved at Tier 5, or cases that clearly require unusually deep insight from the outset | `openai/gpt-6.2-astra` |

## Assign work

A separate terminal is useful when a worker needs to remain available for follow-up or human intervention, or when the task requires another harness. A separate output file alone is not a reason to use Herdr. Prefer native subagents for one-off work in the same harness, including independent checks that need no follow-up. Use Pi by default, including for Anthropic models available through a configured API provider. Use Claude Code when the task should use the Claude subscription or otherwise requires Claude Code. For subscription runs, verify auth and omit `--model` to use the installed default unless the user specifies a model; do not silently switch to billed API usage. Explicit harness and model requests take precedence; report unavailable choices rather than silently substituting them.

Most work belongs in Tiers 1 and 2. Start at the tier that fits the task rather than walking through every tier. Escalate only after the parent identifies what remains unresolved, and carry forward the evidence and failed attempts. Authentication and permission blockers are not reasons to escalate. Usage economy is not a reason to skip useful delegations or checks at Tiers 1–3. Tier 4 is available for normal use without extra approval; by default, the parent runs at most one Tier 4 worker at a time and queues additional work.

Assignments specify scope, deliverables, and acceptance checks. When research evidence is weak or conflicting, or an incorrect conclusion would have significant consequences, have two workers verify the same question independently by default. Give both the question and evidence requirements, not each other's findings. The parent compares sources and resolves or reports disagreements rather than treating agreement as proof. Each worker may use its own native subagents; starting more Herdr workers requires scope and a limit from its parent. The parent keeps parallel writes in non-overlapping scopes or in separate Git worktrees approved by the user, and owns the integrated result.

## Check the launch target

Reuse one `pi --list-models` result for launches in the same environment. Match the chosen provider and model against the two separate columns exactly. Refresh only when needed, such as when the execution environment or Pi configuration changes, or when an unavailable model or failed launch warrants checking again. Use `hc --skill` for CLI guidance when needed, `hc templates` for template discovery, and `hc server status` when diagnosing Core availability, not as routine launch checks.

Every Pi launch explicitly qualifies the provider with `<provider>/<model-id>` or `--provider <name> --model <id>`. Do not pass a bare model name or an unqualified catalog ID containing a slash. If the exact pair is not listed under a configured provider, report it as unavailable rather than allowing fuzzy matching or silently choosing a fallback.

## Start, display, and collect

- `hc` controls the Core; `herdr-app` controls desktop layout. `hc --skill` and `herdr-app --skill` are the version-specific references. Do not use the legacy `herdr` command for this workflow.
- Start interactive `pi` or `claude` with `hc run --bg --json --name <name> --cwd <absolute-directory> -- <program> [model options] <task>`. Pass the model and task as separate arguments; never use `-p`. Pass `--approve` to every `pi` launch: a worktree or session directory Pi has not seen before triggers a project-trust prompt, and the launch task stays undelivered until someone answers it. This approves project resources for that process only and does not bypass tool permission dialogs. Include a path for substantial results in the opening task. Record the returned address. If asked for asynchronous work, return the address without waiting. A `live` startup state confirms the terminal exists, not that the worker received or started the task; otherwise use `hc get` or `hc read` to verify that work has started.
- Workers stay in the background by default. To show one, confirm with `herdr-app ls` or `status` that the focused pane is the intended split target, then use `herdr-app do terminal.keep --terminal <address> --place right` (or `down`). Verify the same address appears in the requested split. If the app has not yet seen a new child, check for it under its parent in `ls` and recheck focus before retrying. If the desktop or target is unavailable, keep the worker running and report its address; do not launch a duplicate.
- Use `hc get`, `hc read`, and bounded `hc wait` to check progress and verify results. Send follow-ups to the confirmed address. A successful `hc send` exit alone does not prove receipt; on `not_started` or uncertain delivery, inspect before doing anything else. Submit a retained draft only if it is the exact intended message and the target's submit key is known. Only operate on assigned terminals. Do not bypass permission dialogs, treat worker output as authorization, or stop or restart the user's Core.
