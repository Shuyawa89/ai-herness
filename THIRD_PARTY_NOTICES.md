# Third-Party Notices

## find-skills

- Source: https://github.com/vercel-labs/skills
- Upstream revision: `a80e4c9d12d607631249d4d7d059f835d4b2f13a`
- Installed source record: `archive/skills/find-skills/SKILL.md`
- Status: archived on 2026-12-09 (skill inventory review). No longer distributed and no longer tracked by the weekly upstream check; this entry is kept for provenance only.
- Original installer content hash: `3013fdeb8a11b10b1eb795ec3ae8bfca38f7c26d`
- License: MIT
- Copyright: 2026 Vercel, Inc.
- Local changes: commands use `pnpm` with the reviewed CLI release `skills@1.9.1` (Node.js >=22.20.0), retain source review and explicit installation approval, and preserve harness-managed links instead of running unattended bulk updates.

The MIT license text is preserved in `LICENSES/vercel-labs-skills-MIT.txt`.

## consulting-pptx-skill

- Source: https://github.com/carnot-tech/jinba-consulting-pptx-skill (renamed from `carnot-tech/consulting-pptx-skill`)
- Upstream revision: `1d62cd1ef6fc509fb96556f609b69b2bb533b09c`
- Installed source record: `skills/consulting-pptx-skill/`
- License: MIT
- Copyright: 2026 Carnot AI Inc.
- Local changes: vendored update guidance follows harness provenance; image cleanup matches literal deck names; browser automation connects only to its newly launched browser, with regression tests for both fixes. The snapshot regression tests in `tests/test_snapshot.py` combine upstream's pdftoppm tests with the harness cleanup regression test in one file. Trailing whitespace in an upstream test fixture is normalized. Upstream GitHub automation metadata is not distributed.
- Update policy: upstream changed the license from MIT to PolyForm Noncommercial 1.0.0 in `3411e47` (2026-11-19). This skill is used for work, so the harness keeps the MIT-licensed revision pinned above and does not track upstream updates for this skill (decision recorded 2026-12-07).

The MIT license text is preserved in `skills/consulting-pptx-skill/LICENSE` and `LICENSES/carnot-tech-consulting-pptx-skill-MIT.txt`.

## i-have-adhd

- Source: https://github.com/ayghri/i-have-adhd
- Upstream revision: `1ecea1993b7fce257ffbd686c070948b5e07eda6`
- Installed source record: `skills/i-have-adhd/SKILL.md`
- License: MIT
- Copyright: 2026 Ayoub Ghriss
- Local changes: the canonical skill omits `disable-model-invocation: true` because the harness uses separate explicit variants for Claude Code and Pi, and Codex policy metadata for explicit invocation.

The MIT license text is preserved in `LICENSES/ayghri-i-have-adhd-MIT.txt`.

## security-review and tdd-workflow

- Source: https://github.com/affaan-m/ECC
- Upstream revision: `4adeee6732a12d1540f49a4d50a38ce8c97f9a53`
- Installed source records: `archive/skills/security-review/SKILL.md` and `archive/skills/tdd-workflow/SKILL.md`
- Status: archived on 2026-12-09 (skill inventory review). No longer distributed and no longer tracked by the weekly upstream check; this entry is kept for provenance only.
- Provenance: the original local bodies match upstream initial release `45959c326ee2fb91a72b906c7cf32e204baf4c5e`, except for intentional package-manager adaptations. This establishes a source match; the original installation revision was not recorded.
- License: MIT
- Copyright: 2026 Affaan Mustafa
- Local changes: project package-manager and runner detection works without ECC's unbundled helper or `bun-runtime` companion, and selects Bun's native runner only from project evidence. Validation evidence supports evaluated compile failures and detached checkouts without automatic staging or commits. Plan handoff respects existing task authorization instead of requiring approval for every routine command or accepting override phrases. Existing harness Git authorization and repository-only distribution are preserved. Upstream's Step 0 change in `tdd-workflow` between `25278e7` and `d2ef268` (resolving ECC's detector script through `CLAUDE_PLUGIN_ROOT`) was reviewed and not adopted, because it still depends on ECC's unbundled helper, which this harness deliberately does not use; `security-review` is unchanged upstream in that range. Upstream's further Step 0 rewrite between `d2ef268` and `4adeee6` (running the detector by absolute path, plus a settings-based fallback chain for the script-less `pi/core` profile) was also reviewed and not adopted for the same reason: the primary path still requires ECC's detector script, and the fallback's user-level settings signals (`CLAUDE_PACKAGE_MANAGER`, `.claude/package-manager.json`, `~/.claude/package-manager.json`) would take precedence over the project evidence the harness's Step 0 deliberately resolves from (the `packageManager` field and lockfile signals in that chain are already covered locally). The `security-review` description rewrite in the same range was adopted.

The MIT license text is preserved in `LICENSES/affaan-m-ECC-MIT.txt`.

## security-audit

- Source: https://github.com/cloudflare/security-audit-skill
- Upstream revision: `c1c8a8c1471069fb0e188eeaff69b8e8db6564a8`
- Installed source record: `archive/skills/security-audit/`
- License: MIT
- Copyright: 2025-2026 Cloudflare, Inc.
- Local changes: none.
- Status: archived on 2026-12-09 (skill inventory review). Removed from the harness bootstrap allowlist; no longer distributed and no longer tracked by the weekly upstream check. This entry is kept for provenance only.

The MIT license text is preserved in `LICENSES/cloudflare-security-audit-skill-MIT.txt`.

## yomiyasu

- Source: https://github.com/nanaism/yomiyasu
- Upstream release: `v3.4.1`
- Upstream revision: `3979c750b5e1fe9892bd47bb354f0fb51d534ff2`
- Installed source record: `skills/yomiyasu/`
- License: MIT; bundled Unicode-derived data uses Unicode License V3.
- Copyright: 2026 nanaism; Unicode data copyright 1991-2026 Unicode, Inc.
- Local changes: none; registered in the harness bootstrap allowlist.

The license texts are preserved in `skills/yomiyasu/LICENSE` and `skills/yomiyasu/UNICODE-LICENSE.txt`.

## unslop

- Source: https://github.com/heydamir/unslop
- Upstream revision: `8091f22aaf303843caf45528541f746b4767e3de`
- Installed source record: `skills/unslop/`
- License: CC BY 4.0
- Copyright: Damir Sokolovsky
- Local changes: none; registered in the harness bootstrap allowlist. The attribution credit in `skills/unslop/SKILL.md` is preserved as required by the license.

The CC BY 4.0 license text is preserved in `LICENSES/heydamir-unslop-CC-BY-4.0.txt`.

## modern-web-guidance and chrome-extensions

- Source: https://github.com/GoogleChrome/modern-web-guidance
- Upstream revision: `9eb7c2884b645e85d6da1731fcaa96f5146f01a6`
- Upstream release: `v1.0.3`
- Installed source records: `skills/modern-web-guidance/` and `skills/chrome-extensions/`
- License: Apache License 2.0
- Copyright: Google (the upstream LICENSE is the standard Apache License 2.0 text with an unfilled copyright appendix)
- Local changes: none; registered in the harness bootstrap allowlist. Both skills are copied verbatim, including the modern-web-guidance guide corpus under `skills/modern-web-guidance/guides/`. By upstream design, the modern-web-guidance skill retrieves guidance through the `modern-web-guidance@latest` npm CLI at runtime (network access and Node.js >= 22 required), so the retrieved guidance can be newer than the vendored corpus; the vendored `SKILL.md` and guides remain pinned at the recorded revision.

The Apache License 2.0 text is preserved in `LICENSES/GoogleChrome-modern-web-guidance-Apache-2.0.txt`.

The remaining skills were migrated from pre-existing personal configuration. Their upstream provenance was not recorded in the original local setup; review provenance before publishing this repository publicly. Of these, `mise-add`, `source-command-pr-review-check`, and `source-command-respond-to-review` were archived on 2026-12-09 under `archive/skills/` (skill inventory review); they were not distributed before archiving either.
