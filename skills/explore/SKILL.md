---
name: explore
description: Investigate a task before planning. Use for unfamiliar code, unclear requirements, or competing implementation options.
---

# Explore

Inspect only what is needed to establish facts. Do not change source code.

Report:

- relevant files and current behavior
- constraints and unknowns
- one or more viable directions
- any decision needed before proceeding

Keep scratch notes in this session's explicitly recorded workspace. Before the
first artifact, if none exists, allocate one with
`../planning/scripts/session-workspace.mjs` relative to this skill's canonical
directory: run it with `node`, the absolute project directory, and a short
English task description. Pi's `prewalk_workspace` tool can allocate it instead.
Retain the directory for any handoff. Recommend Planner only when detailed
planning is warranted. End a standalone investigation with the findings.
