---
name: deuddeuk2-content
description: Research and prepare 득득2 benefit and event articles for Tistory drafts using the saved writing rules and verified official sources.
---

# 득득2 콘텐츠 제작

Use this skill for researching, drafting, reviewing, and saving 득득2 blog posts. Read `references/writing-rules.md` and `references/tistory-rules.md` before writing. The untouched source supplied by the user is in the project `references/내규칙.md`; the project-level version of the Tistory rules is `references/tistory-rules.md`.

## Workflow

1. Read `config/settings.json` and `data/history.json`; honor the configured platform, referral setting, publication setting, and prior topics.
2. Research timely topics. Prefer official event pages, terms, and notices. Record the official URL and the date checked. Verify eligibility, event period, payout conditions, withdrawal/conversion paths, and expiration; reject expired or unsupported claims.
3. Rank topics per the writing rules. Do not pad the target count with weak, expired, or duplicate events. Save only researched, quality-checked drafts.
4. Write each draft as UTF-8 JSON under `drafts/inbox` with title, HTML body, tags, official sources, checked date, topic key, and platform. Keep its wording and structure aligned with both references.
5. Run `node scripts/save-drafts.mjs --check` to validate files and duplicates. Run `node scripts/save-drafts.mjs --save` only when logged in and the user has authorized the current draft-saving task. The adapter must never click publish, private publish, or schedule.
6. Confirm each saved title appears in Tistory's draft list after reload before marking it saved in history. On login expiry or uncertainty, stop and record a needs-login/error status; do not loop.
7. Preserve local drafts before any remote operation. Update history and the run log with outcomes, and leave failed drafts available for retry.

The deterministic save adapter is in `scripts/tistory-save.mjs`; it reuses a dedicated Playwright profile and requires a human's first login. It does not implement content research or invent event facts.

