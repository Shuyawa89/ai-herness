---
name: goal-prompt
description: Turn a rough request into one detailed, ready-to-paste /goal prompt. Use when the user asks for a goal prompt, or wants a rough idea turned into a prompt for an agent to run.
---

# Goal Prompt

Convert the user's rough request into a single detailed prompt for a goal-driven agent. Producing the prompt is the whole job: do not start the task itself.

- Take the request as given: what to use, what to achieve, concerns, priorities. Do not interview the user; fill gaps with reasonable defaults.
- The prompt must stand alone: goal and definition of done, context, constraints and priority order, and how to verify the result.
- End the prompt with an instruction to re-check the finished work three times against the goal and fix whatever the review finds.
- Write the prompt in the user's language. Output only the prompt, in one code block starting with `/goal`.
