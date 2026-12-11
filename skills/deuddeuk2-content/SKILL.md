---
name: deuddeuk2-content
description: Research and prepare 득득2 benefit and event articles for Tistory drafts using the saved writing rules and verified official sources.
---

# 득득2 콘텐츠 제작

Use this skill for researching, drafting, reviewing, and saving 득득2 blog posts. Read `references/quick-checklist.md` before routine writing; consult `references/writing-rules.md` or `references/tistory-rules.md` only for edge cases or unclear requirements. Match the user's supplied Naver Blog sample's flow and formatting rules while writing original Tistory copy. The original v1.3 is preserved in `references/내규칙.md`; dated addenda record later rules.

## Workflow

1. Run `npm run context:summary` to read and compact settings, `data/history.json`, and the latest logs locally. Honor the output's platform, referral/publication settings, and active topic keys. Read the full history or a full log only to resolve a specific conflict or status discrepancy.
2. Research timely topics. First inspect the user's reference Naver blog at `https://blog.naver.com/jiy1595178` and its public RSS at `https://rss.blog.naver.com/jiy1595178.xml`. Compare accessible recent titles, summaries, tags, and older public archive pages when needed. If access is partial, record the limit and hold topics whose uniqueness cannot be established. Use the blog only for deduplication; verify facts from official event pages, terms, and notices. Record official URLs and check dates; verify eligibility, period, payout, conversion/withdrawal, and expiry.
3. Search only the two allowed ranks: (1) two-sided referrals with at least ₩1,000 for each party and verified cash withdrawal plus Naver Pay conversion; (2) finance/securities/famous-app signup rewards or high-interest special events. Do not use other general topics to fill the target. Never use expired events or unverified claims; if fewer than 10 qualify, save only verified topics and record why.
4. Rank topics per the writing rules. Save only researched, quality-checked drafts.
5. Write each draft as UTF-8 JSON under `drafts/inbox` with title, HTML body, tags, official sources, checked date, topic key, and platform. Apply `references/quick-checklist.md`; consult detailed rules only when needed. Put the official event image first in the body, add the sourced benefit summary image, include deadline and final tags, and leave `[내 초대코드 입력]` / `[내 초대 링크 입력]` fields for user codes when needed. Never invent or bypass access restrictions for images, codes, or links.
6. Run `node scripts/save-drafts.mjs --check` to validate files and duplicates. The current deterministic save adapter targets Tistory only. For Naver, use only a permitted, verified workflow; save drafts without publishing and check the saved-draft list. Check Naver's current rules before repeated automated saves.
7. Confirm each saved title appears in Tistory's draft list after reload before marking it saved in history. On login expiry or uncertainty, stop and record a needs-login/error status; do not loop.
8. Preserve local drafts before any remote operation. Update history and the run log with outcomes, and leave failed drafts available for retry.

The deterministic save adapter is in `scripts/tistory-save.mjs`; it reuses a dedicated Playwright profile and requires a human's first login. It does not implement content research or invent event facts.
