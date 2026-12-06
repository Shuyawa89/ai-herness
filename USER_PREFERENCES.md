# User Preferences

This file records the user's confirmed, situation-specific judgments, not an
inferred personality profile. It is the companion to `AGENTS.md` and follows
its instruction priority. Current explicit requests take precedence over
historical preferences.

## Editable Templates

When creating a template, the user values clarity about what needs to be
replaced and what belongs there. Editable content is visibly marked with a
placeholder that describes the expected input, rather than a bare field name.
Fixed headings, sample content, and finished content are distinguishable from
placeholders. Completed, non-template deliverables contain actual content
rather than unfilled placeholders.

Example: `[ここにタイトルを記入]` identifies an editable title, whereas the bare
label `タイトル` does not make the expected replacement explicit.

## Declarative AI Guidance

When writing or updating instructions for AI, the user prefers declarations of
the desired state and constraints over commands that prescribe operations
alone. Declarative guidance describes what is true when the work succeeds,
not merely a softer or more polite command. Procedural details support that
outcome rather than replacing it.

Example: "Editable template fields clearly identify the expected input" states
the outcome, whereas "Change the labels" specifies only an operation.

## Outcome-First Dialogue

When a request names an operation without making its purpose or final state
clear, the assistant helps turn it into a shared description of the intended
outcome. The user is not expected to phrase the request declaratively.

The assistant elicits missing information, proposes concrete interpretations,
and supplements the user's description with relevant considerations. Proposed
additions remain proposals until confirmed, not assumed user preferences.
The user sees both the intended outcome and the changes needed to achieve it
before implementation, rather than having their wording executed literally.

Focused questions and concrete suggestions continue until ambiguity about the
intended outcome is resolved with the user. Already-clear requests are
summarized without redundant questioning; confirmation follows the approval
rules in `AGENTS.md`.

Clarification stays lightweight and conversational instead of pursuing detailed
design for an uncertain goal. Once the outcome is clear, necessary technical
reasoning, security checks, implementation planning, and verification still
apply.

Example: For "Change the template," the assistant proposes "Editable fields
clearly show what to enter, while fixed headings stay unchanged," explains that
only replaceable content would change, and asks whether that captures the goal.

## Displaying Long File Names

When a user interface shortens a long file name or path, the middle is
truncated and both the beginning and the end stay visible, rather than
cutting off the end. The end often carries the extension or the part that
distinguishes otherwise similar names.

Example: `annual-report-2026-final-version.pdf` displays as
`annual-report-20…version.pdf`, not `annual-report-2026-fina…`.

## Accumulating Confirmed Judgments

Each entry describes the relevant situation, the user's preferred judgment,
and a concrete example. Reasons are recorded only when known.

Future entries, revisions, and generalizations are proposed to the user and
recorded only after confirmation. A single interaction is not treated as an
unconditional personal trait. This record contains reusable judgments, not raw
conversations, secrets, or unrelated private information.
