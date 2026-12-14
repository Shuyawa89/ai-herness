---
name: harness-workflow
description: Coordinate substantial work through Explore, Planner, Worker, Critic, and Promoter. Use when work needs an explicit plan, human gates, or an independent review.
---

# Harness Workflow

Follow the lightweight or detailed path in AGENTS.md. Select only the role needed now.

| User intent | Role | Skill |
|---|---|---|
| inspect, investigate, understand | Explorer | `explore` |
| approach, design, plan | Planner | `planning` |
| implement, fix, build | Worker | `worker` |
| review, check, verify | Critic | `critic` |
| announce, release notes, demo | Promoter | `promoter` |

## Flow

A lightweight implementation goes directly from the user's request to a short
in-chat plan, implementation, verification and a concise completion approval.
Detailed work uses Planner approval before Worker starts. Pass the exact
session workspace and plan path when present. Preserve both across handoffs
and restarts. Never infer the plan from folder recency.

Use Critic for material design choices, high risk or an explicit review.
One review covering the same evidence suffices. Only promote after Critic.
For a substantial Worker task in Pi, the
user may run `/prewalk`; the frontier model (first model in the machine-local
Prewalk config) makes the plan and first source change, then hands the same
session to the cheaper second model.
