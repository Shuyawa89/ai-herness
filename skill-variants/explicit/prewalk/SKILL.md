---
name: prewalk
description: Use a frontier model to inspect and plan substantial work, then hand off to a cheaper model with bounded same-session reviews and repair routing in Pi. Use only when the user explicitly invokes this skill.
disable-model-invocation: true
---

# Prewalk

Prewalk keeps substantial Pi work in one session while using Frontier for repository discovery, planning, and reviews, and Cheap for routine implementation. Routing is rule-based supervision, not a semantic correctness guarantee or a security sandbox.

## When to use

- The user has explicitly invoked Prewalk (for example, the `/prewalk` command in Pi, `/prewalk` in Claude Code, or `$prewalk` in Codex). Never start Prewalk on your own judgment that the work is substantial or unfamiliar.
- A feature, refactor, or unfamiliar area benefits from repository exploration and a concrete multi-step plan.
- The implementation can proceed on Cheap with bounded Frontier reviews.
- Avoid it for trivial work or tasks where every step needs Frontier-level judgment.

## Pi lifecycle

1. Arm `/prewalk` before submitting the task. Frontier inspects repository guidance, README files, CI/build configuration, and tests to discover a suitable scope, phases, acceptance criteria, and phase-appropriate validation checks. The user need not enumerate expected files or test commands.
2. Frontier proposes a structured plan with a **hard boundary** (approved outcome, constraints, protected areas, and permitted scope) and **soft estimates** (such as expected files or steps). Wait for human approval of the initial proposal before source changes. While it is awaiting approval, the user can provide normal revision feedback; Frontier resubmits an amended initial proposal in the same run, which supersedes the old proposal. Only the newest displayed proposal is approvable. Frontier may refine estimates and methods inside the approved hard boundary; changing that boundary requires a new proposal and explicit human approval.
3. After approval, Frontier makes one successful representative source-code change. Prewalk then switches to Cheap in the same Pi session. This one-edit rule applies only to the initial handoff, not later reviews.
4. Cheap implements the current phase using normal tools, updates ordinary TODO progress, and runs the discovered checks. The extension observes tool calls/results and worktree changes. It recognizes actual validation evidence only when a check can be reliably identified; unknown or ambiguous results are not passing evidence.
5. Ready phases advance automatically after prerequisites, TODOs and fresh required evidence are present. Every six execution turns, Frontier checks new changes. Use `continue` when on track, `repair` with a concrete reason for defects, or `needs-human` for an unresolved decision. A periodic check never completes a phase. A simultaneous final review takes precedence.
6. During Cheap implementation, a material change to the structured plan (including required checks) can be requested with `prewalk_checkpoint` action `request_revision` and a substantive reason. Frontier reviews the work and proposes a complete revised plan with `propose` kind `plan`. Only direct human approval of the displayed current proposal applies it. The subsequent Frontier `continue` verdict confirms the revision and resumes Cheap without treating the current phase as complete. Completed phases cannot be rewritten, and a changed check does not inherit an old passing result. Rejection and feedback return Frontier to revision within the same run; limits and model availability still apply.
7. Do not repeat an equivalent review in Critic. Final review checks the current plan, diff, validation results, pending work, and deviations. A repair invalidates the prior approval and returns to Cheap; a pass reaches a human completion-approval gate, not automatic task completion.

The initial structured plan and hard boundary require human approval. In interactive Pi, `OK` approves the proposal currently displayed; `NG` rejects only that proposal and keeps Prewalk active. `NG` alone asks what to change, while `NG, narrow the scope` passes the requested change directly into revision. A user can also describe a requested revision directly. Rejecting a scope-change proposal preserves the previously approved boundary. A revised proposal is displayed and needs fresh approval. Rejecting a final-completion proposal returns the task to revision and review; it does not complete the task. For example: `NG` → describe the change → review the new proposal → `OK`. Only a standalone direct human reply such as `OK` can approve the displayed proposal; conditional replies, model-injected input, stale proposals, and unanswered decision questions cannot. Answer a decision question with the requested information rather than `OK / NG`.

On Pi session reload or branch return, the matching non-terminal run is restored automatically, without starting work, and any pending proposal is displayed again. If a required model is unavailable, the run stays paused with a warning in the conversation language and retries once on the next interactive input or session restore. `/prewalk off` always ends routing, including while paused. Terminal stopped or completed runs do not resume, block later tool use, inject routing prompts, switch models automatically, record later usage or progress, or update the plan view. Stopping does not guarantee restoration of an earlier model selection. The user-facing commands are `/prewalk`, `/prewalk status`, and `/prewalk off`; the existing zero-, one-, and two-model-argument `/prewalk` forms remain supported.

Human-facing plans and revisions follow the session conversation, with an explicit user language preference taking priority. Do not infer English from a short reply such as `OK` or from a command. Automated tests can check language selection and prompting, but do not guarantee that a real model will always generate text in the requested language; check the actual plan text as well. The footer shows current progress. Use `/prewalk status` for details.

## Automatic supervision

Only interrupt the user for decisions, approvals or blockers. Review the actual
diff and verification evidence. Focus on concrete defects, scope and missing
requirements. No speculative improvements. Do not ask for a verdict on routine
checks. Recheck repairs and their effects only.

Repeated failures of the same identified check, scope deviations, material
expansion and repeated tool churn can trigger earlier review. Defaults are two
failed checks or six matching tool events. Periodic checks do not consume
exception visits. The limits of eight escalations, six retries and 100 total
turns still apply. Stop visibly if a required action cannot proceed.

## Tools, validation, and scope limits

Cheap retains ordinary `bash` and normal tool use; Prewalk does not impose a blanket command allowlist. It uses targeted preflight checks for known violations, then observes shell/worktree effects after the tool batch. A discovered side effect can trigger review but was not necessarily blocked in advance. This is not an OS sandbox, universal shell parser, or automatic rollback. Existing approval requirements for destructive operations still apply.

Frontier discovers checks from repository sources and associates relevant ones with phases. Phases without required runnable checks (including phases whose checks are all optional) must name repository-relative artifact paths in `evidenceRequired`; Cheap records observed existing files using `prewalk_checkpoint` progress `evidence`. File existence schedules review but is not proof of correctness. Git worktree observation failures stop routing. An exact successful built-in `bash` invocation can provide fresh evidence; its failed result does not expose a reliable numeric exit code. Use the optional `prewalk_validate` tool for structured failed-check evidence and bounded diagnostic output. An unknown, skipped, stale, or ambiguous result cannot satisfy a required check. This routing predicate uses reported TODO progress and measured evidence; it does not establish that code is semantically correct or detect every architectural/API change.

## Configuration and portability

Use the canonical harness root's `AGENTS.local.md` policy. In the active
`harness-models` block, Pi uses `pi.decision` for Frontier and `pi.execution`
for Cheap. A role's `default` applies automatically. Other IDs must appear in
that role's `explicit` list and be selected by the user for this run. Require
exact available `provider/model` IDs. Invalid policy or disallowed roles block
arming or recovery. Only explicit requests may combine hc and Prewalk. Keep
the plan and direct approvals in the worker's Pi session.

Without that block, legacy `prewalk.json` model pairs and explicit arguments
still work. With it, the same gitignored JSON file provides optional routing
options only. Omit both review keys for periodic and final checks. Explicit
`milestone_review` or `final_review` selects legacy phase and final routing
instead, with omitted flags defaulting to true. Existing runs keep saved settings.

Other bounded settings (including scope expansion, context/output budgets, churn window, and command timeout) must use finite validated values; check the extension's supported configuration before setting them.

Automatic same-session model routing is supported only by the Pi extension. Claude Code and Codex can follow the planning and approval principles manually, but do not promise automatic model switching or shared cross-session context.

## Durable state and context

The canonical TaskState and routing audit are persisted as non-context Pi session custom entries. While routing is active, `.temp-local/workflow-plan.md` is a human-facing generated view of accepted structured state, not a separate authority; editing the Markdown does not change permissions or the approved contract. Outside active routing, the repository's ordinary instruction-driven plan workflow remains in effect.

Escalation retains the same session trajectory and constructs bounded relevant context from the goal, constraints, current plan/state, reason, recent evidence, and scoped file references. Optional evidence may be shortened; mandatory constraints are not silently dropped. A session/model change cannot guarantee preservation of a provider's private reasoning or other internal cross-provider state.

Do not put API keys, provider configuration, or session logs in the harness repository.
