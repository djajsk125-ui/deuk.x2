---
name: deuddeuk2-content
description: Research and prepare 득득2 benefit and event articles for Tistory drafts using the saved writing rules and verified official sources.
---

# 득득2 콘텐츠 제작

Use this skill for researching, drafting, reviewing, and saving 득득2 blog posts. Read `references/writing-rules.md` and `references/tistory-rules.md` before writing. Match the user's supplied Naver Blog sample's flow and formatting rules (quote-style subheadings, 15pt dark-gray body, official event image plus a sourced benefit-summary infographic) while writing original copy. The original v1.3 is preserved in `references/내규칙.md`; its dated addendum records the new template rules.

## Workflow

1. Run `npm run context:summary` to read and compact settings, `data/history.json`, and the latest logs locally. Honor the output's platform, referral/publication settings, and active topic keys. Read the full history or a full log only to resolve a specific conflict or status discrepancy.
2. Research timely topics. First inspect the user's reference Naver blog at `https://blog.naver.com/jiy1595178` and its public RSS at `https://rss.blog.naver.com/jiy1595178.xml`. Compare accessible recent titles, summaries, tags, and older public archive pages when needed. If access is partial, record the limit and hold topics whose uniqueness cannot be established. Use the blog only for deduplication; verify facts from official event pages, terms, and notices. Record official URLs and check dates; verify eligibility, period, payout, conversion/withdrawal, and expiry.
3. Search broadly across the ranked topic categories until 10 valid, nonduplicate articles are found. Never use expired events or unverified claims to meet the target. If an exhaustive search still yields fewer than 10 qualifying topics, save only the verified topics and record why the target could not be met.
4. Rank topics per the writing rules. Save only researched, quality-checked drafts.
5. Write each draft as UTF-8 JSON under `drafts/inbox` with title, HTML body, tags, official sources, checked date, topic key, and platform. Follow the supplied Naver sample's detailed flow, 2,000–3,000 character body-length rule, and emoji-use guidance in `references/writing-rules.md`. If an official event-page image can be used, include one relevant image and its source metadata; never substitute an invented or unrelated image.
6. Run `node scripts/save-drafts.mjs --check` to validate files and duplicates. The current deterministic save adapter targets Tistory only. For Naver, use only a permitted, verified workflow; save drafts without publishing and check the saved-draft list. Check Naver's current rules before repeated automated saves.
7. Confirm each saved title appears in Tistory's draft list after reload before marking it saved in history. On login expiry or uncertainty, stop and record a needs-login/error status; do not loop.
8. Preserve local drafts before any remote operation. Update history and the run log with outcomes, and leave failed drafts available for retry.

The deterministic save adapter is in `scripts/tistory-save.mjs`; it reuses a dedicated Playwright profile and requires a human's first login. It does not implement content research or invent event facts.
