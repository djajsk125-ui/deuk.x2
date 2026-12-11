---
name: deuddeuk2-content
description: Research and prepare 득득2 benefit and event articles for Tistory drafts using the saved writing rules and verified official sources.
---

# 득득2 콘텐츠 제작

Use this skill for researching, drafting, reviewing, and saving 득득2 blog posts. Read `references/writing-rules.md` and `references/tistory-rules.md` before writing. The untouched source supplied by the user is in the project `references/내규칙.md`; the project-level version of the Tistory rules is `references/tistory-rules.md`.

## Workflow

1. Read `config/settings.json` and `data/history.json`; honor the configured platform, referral setting, publication setting, and prior topics.
2. Research timely topics. First inspect the user's reference Naver blog at `https://blog.naver.com/jiy1595178` and its public RSS at `https://rss.blog.naver.com/jiy1595178.xml`. Compare accessible recent titles, summaries, tags, and older public archive pages when needed. If access is partial, record the limit and hold topics whose uniqueness cannot be established. Use the blog only for deduplication; verify facts from official event pages, terms, and notices. Record official URLs and check dates; verify eligibility, period, payout, conversion/withdrawal, and expiry.
3. Search broadly across the ranked topic categories until 10 valid, nonduplicate articles are found. Never use expired events or unverified claims to meet the target. If an exhaustive search still yields fewer than 10 qualifying topics, save only the verified topics and record why the target could not be met.
4. Rank topics per the writing rules. Save only researched, quality-checked drafts.
5. Write each draft as UTF-8 JSON under `drafts/inbox` with title, HTML body, tags, official sources, checked date, topic key, and platform. Keep its wording and structure aligned with both references.
6. Run `node scripts/save-drafts.mjs --check` to validate files and duplicates. Run `npm run tistory:save` only when logged in. The adapter must never click publish, private publish, or schedule.
7. Confirm each saved title appears in Tistory's draft list after reload before marking it saved in history. On login expiry or uncertainty, stop and record a needs-login/error status; do not loop.
8. Preserve local drafts before any remote operation. Update history and the run log with outcomes, and leave failed drafts available for retry.

The deterministic save adapter is in `scripts/tistory-save.mjs`; it reuses a dedicated Playwright profile and requires a human's first login. It does not implement content research or invent event facts.

