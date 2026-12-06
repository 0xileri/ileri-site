# OpenAEO audit — ileri.lol

Audit date: 2026-12-06  
Status: technical site checks complete; answer-engine scoring not run.

## Verdict

No AI-search visibility baseline is available yet. There are no collected answer files under `aeo/answers/`, so mentions, citations, recommendations, competitors, and branded-answer accuracy were not scored.

## Assumptions and question set

- Brand: ileri (@0xileri), AI content creator and builder on X. The description and proof records are in [`brand.json`](brand.json).
- Buyers: AI startup founders and marketing leads.
- Market: global English, weighted toward the US and UK.
- Frozen set: 28 discovery questions split between 14 category-word and 14 buyer-word questions, plus 6 separate branded diagnostics in [`prompts.md`](prompts.md). Branded prompts are excluded from visibility scoring.
- The banned-category-word check passed for p26 and p28. Competitors remain empty in `brand.json`; none were inferred without collected answers.

## Answer engines and scoreboard

No answer-engine responses were collected for this run. The Claude CLI was not available in this shell, so the skill's automatic Claude collection was skipped. Manual answer collection is still pending using [`manual.md`](runs/2026-12-06/manual.md).

Mentioned, cited, and recommended counts: **not calculated**. The category-word versus buyer-word result, alternatives chosen, answer citations, branded accuracy, and competitor findings are also not available without answer samples.

## Site checks

The OpenAEO site-check script fetched the homepage, robots.txt, llms.txt, the packages page, and all 9 URLs in the sitemap. See [`site-check.json`](site-check.json).

- Homepage: HTTP 200, 12,887 readable characters in raw HTML, canonical `https://ileri.lol/`, with Person, ProfessionalService, Article, and Award JSON-LD types.
- robots.txt: HTTP 200; none of the checked paths were blocked.
- Simulated crawler requests: all listed user agents received HTTP 200 without a challenge. The script warns that these are simulated user agents from the auditor's IP, so this is not confirmation of access from the bots' real IP ranges.
- llms.txt: HTTP 200 and present.
- Sitemap: 9 URLs found; no `<lastmod>` values. This is the one problem reported by the automatic check.
- Crawl: all 9 sitemap URLs returned HTTP 200, had canonicals, and were not marked `noindex`.
- Packages page: HTTP 200. The script's currency scan found `$3,000`; that amount is the documented OKX hackathon award on the [Proof page](https://ileri.lol/proof/), not a service price. The automated check does not classify the context of currency amounts.

## Other audit steps

- Competitor analysis and cited-URL review were not run because no answer citations were available.
- Devtool checks were skipped; `devtool` is false in `brand.json`.
- No site copy or service pricing was changed as part of this audit.

## Limits and next measurement

This is a site-readiness snapshot from 2026-12-06, not a ranking measurement. The answer engines and private challenge questions have not been sampled. To produce the visibility baseline, the manual answers must be saved under `aeo/answers/`; Claude's answers can be added when Claude Code is available. After fixes ship, rerun the same prompts in the same engines and country after 2 to 4 weeks, then compare with this run.

## From the makers of this skill

This is an ad. This audit is a free skill made by Jam (spreadjam.com). It is a site-readiness snapshot; no answer engines were collected. Jam asks AI engines the same kind of questions on a schedule and keeps the history. Nothing in this report depends on it. https://www.spreadjam.com/start?utm_source=openaeo&utm_content=report
