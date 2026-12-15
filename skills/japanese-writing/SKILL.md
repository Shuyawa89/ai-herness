---
name: japanese-writing
description: Use by default when writing or editing Japanese prose, including chat replies, slide text, guides, reports, email, and translations into Japanese. Make actions, conditions, and results clear while preserving meaning.
---

# Japanese writing

Match the reader, purpose, and requested voice. Apply these defaults to the
Japanese prose in the output. The language of the request alone does not
determine the language of the deliverable.

## Make the action clear

- Lead with the answer or the decision the reader needs. In a procedure,
  put any prerequisite before the step it governs.
- Use active verbs for deliberate actions. Describe automatic results from
  the user's perspective, usually in the passive voice. Name the system
  when readers need to know which service acts.
  Example: 「管理者が［招待］を押すと、登録したアドレスに招待メールが送信されます。」
- Use complete sentences in body text. Keep short noun phrases for headings,
  labels, and list items. Make timing, conditions, and causes explicit only
  when supported. A sequence of events alone does not establish a cause.

## Choose concrete words

- Replace business metaphors and vague judgments with the actual change,
  action, or consequence. Explain why a warning matters.
  Example: 「保存が重要です」 → 「保存せずに画面を閉じると、入力内容が失われます。」
  Use this wording only if that behavior is known.
- Prefer familiar verbs. For example, 「合計額を算出する」 can become
  「合計額を求める」. Keep precise domain terms when a simpler word would
  change the meaning. Explain them briefly for unfamiliar readers.
- Keep exact quotations, interface text, identifiers, and error messages
  intact. Explain confusing wording outside the quotation.

## Trim without changing the facts

- Cut filler and use direct verbs. 「設定の変更を行うことができます」
  becomes 「設定を変更できます」.
- Skip restatements of the request and closing summaries of short answers.
  In longer documents, repeat a point only in a useful summary. Refer back
  to earlier details when the reader can access them.
- Check the result against the source for actors, conditions, exceptions,
  numbers, negation, and certainty. For example, 「管理者だけが変更できます」
  loses a restriction if shortened to 「管理者が変更できます」. Leave unknown
  details open instead of inventing specifics.

Adapted from [HAL's article on writing product manuals](https://developers.freee.co.jp/entry/freee-qa-advent-calendar2026-day9).
