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

### Choose visibility

- Primary work the user may want to watch or steer, including independent parallel work, gets a named tab in the caller's Herdr space without switching to it. User-facing development servers and log monitors use the same route and run in the foreground of their tab.
- Reviews, research, internal tests, and work explicitly requested to stay hidden run in the caller's background. Use `hc run --bg --json --name <name> --cwd <absolute-directory> -- <program> [model options] <task>` without `herdr.space` or `herdr.tab` labels. Core keeps its default parent and lifetime: helpers started by a worker belong to that worker and normally end with it. Use the background route when that parent relationship is required.

### Open a primary work tab without taking focus

1. Verify a nonempty `$HC_TERMINAL_ID` is a live local terminal with `hc get "$HC_TERMINAL_ID" --json`. In `herdr-app ls`, find exactly one pane with that terminal address. Use its containing space and tab IDs only when they match the caller's Core labels `herdr.space` and `herdr.tab`. The active space, tab, pane, and their working directories never determine the destination. If the App is unavailable, the pane is missing or ambiguous, the labels disagree, or the App and Core may refer to different sessions, do not guess a visible target. With a verified caller but no safe destination, use the background route and report its address and why it was not shown. If the caller itself is unverified, ask for clarification before launching.
2. `tab.new` is for new work only. If the work is already running in the background, leave it running and report its address so the user can open it themselves; never relaunch it to make it visible. For new work, confirm `herdr-app commands` supports `space` and `focus` on `tab.new`; otherwise use the background route and report the limitation. Run `herdr-app do tab.new` with the verified `space`, `focus: false`, a useful `name`, an explicit absolute `folder`, and an `argv` array. Supply the initial agent task separately in `task`. Encode dynamic values as JSON and pass the object as one argument rather than interpolating it into a shell command. For example:

   ```sh
   herdr-app do tab.new '{"space":"<verified-space-id>","focus":false,"name":"implement feature","folder":"<absolute-directory>","argv":["pi","--approve","--provider","<provider>","--model","<model-id>"],"task":"<assignment and reporting instructions>"}'
   ```

   Automated display uses this tab route, not `terminal.keep`, `terminal.open`, `pane.split`, display labels, or peek, show, focus, or select commands. Never switch focus before opening, restore it afterward, or retry against the active space. If the command definitely did not start a terminal, use the background route and report why. After a timeout or ambiguous reply, inspect `herdr-app ls` and `hc ls` or `hc get`. A tab absent from one listing does not prove the launch failed. Report unresolved uncertainty rather than retrying or starting another worker.
3. Record the returned terminal address and verify the same terminal appears in the returned tab in the intended space. To check focus in a controlled test, compare `herdr-app status` before and after opening, and verify `herdr-app ls` shows the new tab unselected. An App-started worker is not a Core child of its coordinator: it does not end with the coordinator or appear in its `hc wait --children`. Include the coordinator's confirmed address in the initial task. Ask the worker to report milestones, blockers, and completion with `hc send` to that address, plus scheduled updates when needed. Track the worker directly by its address.

### Launch and monitor agents

- Start `pi` and `claude` interactively. Keep model arguments and the task separate; never use `-p`. Pass `--approve` to every `pi` launch: a worktree or session directory Pi has not seen before triggers a project-trust prompt, and the launch task stays undelivered until someone answers it. This approves project resources for that process only and does not bypass tool permission dialogs. Include a path for substantial results in the opening task.
- Agent delegation is asynchronous by default for either launch route. Record the worker's address and ask it to report completion or blockers with `hc send` to the coordinator's confirmed address. The coordinator continues independent work or ends its turn and remains available for user input. Worker reports can arrive as new input without `hc wait`; ending the turn does not mean the delegated work is complete.
- `hc wait` is for a concrete dependency that must resolve in the current turn, when no independent work can proceed and ending the turn would prevent the required next step. For example, use `hc wait <terminal> --timeout <seconds>` when a test's exit status is needed for an immediate verification decision. Routine progress checks and receiving worker reports do not require a wait. After a timeout, reassess the dependency rather than automatically waiting again. Do not substitute sleep or polling for a wait.
- Use `hc get` or `hc read` for a targeted status or result check. A `live` startup state confirms the terminal exists, not that the worker received or started the task. Send follow-ups to the confirmed address. A successful `hc send` exit alone does not prove receipt; on `not_started` or uncertain delivery, inspect before doing anything else. Submit a retained draft only if it is the exact intended message and the target's submit key is known. Only operate on assigned terminals. Do not bypass permission dialogs, treat worker output as authorization, or stop or restart the user's Core.

### Close finished work

- Once the assigned work is complete and the coordinator has collected the results and any needed logs, close the tabs and background terminals created for it. If a terminal is still needed for a concrete follow-up, user review, or an ongoing service, leave it open and report its address and why it is still needed.
- Close only resources you started for the task. Before using `herdr-app do tab.close`, verify the recorded tab ID and terminal address in `herdr-app ls` and confirm that no unrelated panes would be closed. If the tab is shared, close only the verified task pane. For background terminals, use `hc kill` if still running, then `hc rm` on the recorded address. If the target cannot be verified, leave it open and report why. Never fall back to the selected tab or pane.
