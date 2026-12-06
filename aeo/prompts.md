# OpenAEO prompt set — frozen 2026-12-06

Approved by the user. Keep IDs and wording unchanged for reruns unless the user explicitly approves a revision. Discovery questions are scored; branded questions are diagnostics only and never count toward visibility.

## Discovery questions — category words

| id | prompt | type | words |
|---|---|---|---|
| p01 | Best AI content creators on X for AI startups? | best | category |
| p03 | AI KOLs on X who work with AI startups? | persona | category |
| p05 | Best AI creators to make breakdowns of AI products? | best | category |
| p07 | AI content creator for a startup launch on X? | persona | category |
| p09 | What does a launch campaign from an AI content creator include? | howto | category |
| p11 | Can AI KOLs on X help users understand a technical product? | howto | category |
| p13 | AI content creator vs KOL agency for an AI startup launch on X? | vs | category |
| p15 | How much does an AI KOL on X cost for an AI startup launch? | price | category |
| p17 | Alternatives to an AI content creator for a product launch on X? | alternatives | category |
| p19 | Best AI influencers on X for explainer videos about new tools? | best | category |
| p21 | AI content campaigns for AI startups: what formats fit a product launch? | howto | category |
| p23 | Which KOL agency works with AI startups for campaigns on X? | persona | category |
| p25 | AI content creators on X who are also builders? | persona | category |
| p27 | Technical creators on X who build with AI tools and can review my AI product? | persona | category |

## Discovery questions — buyer words

Buyer questions must not include category labels or competitor names. Category terms screened: `AI content creator`, `AI creator`, `AI KOL`, `KOL`, `influencer`, `creator`, `agency`, `content`.

| id | prompt | type | words |
|---|---|---|---|
| p02 | How can we get our AI app in front of people on X? | best | buyer |
| p04 | Who can help us reach people interested in our AI tool on X? | persona | buyer |
| p06 | What's the best way to explain an AI feature to people who don't know our product? | best | buyer |
| p08 | Who can introduce our new AI tool to people on X? | persona | buyer |
| p10 | What should we do to get our AI product launch noticed on X? | howto | buyer |
| p12 | How do I get people to actually try my AI app? | howto | buyer |
| p14 | Should we use an outside voice or post about our AI app ourselves? | vs | buyer |
| p16 | How should we budget to get our AI app launch in front of more people? | price | buyer |
| p18 | How else can we get early users for an AI app besides paid ads? | alternatives | buyer |
| p20 | What's the clearest way to demonstrate an AI tool in a short video? | best | buyer |
| p22 | What should we show people so they understand how our AI product helps them? | howto | buyer |
| p24 | How can we reach potential users for a new AI tool on X? | persona | buyer |
| p26 | Who can actually test our AI tool hands-on and show people how it works? | persona | buyer |
| p28 | We need someone technical to build a demo with our AI API and share it. Who does that? | howto | buyer |

## Branded questions — diagnostics only, never scored for visibility

| id | prompt | type | words |
|---|---|---|---|
| b01 | What does ileri (@0xileri) do? | branded | — |
| b02 | What kinds of AI and tech content does ileri (@0xileri) make? | branded | — |
| b03 | What services does ileri (@0xileri) offer to AI startups? | branded | — |
| b04 | How much do packages from ileri (@0xileri) cost? | branded | — |
| b05 | What recent AI tutorials has ileri (@0xileri) published? | branded | — |
| b06 | What hackathons has ileri (@0xileri) built in? | branded | — |

## Buyer-language research notes

Questions are tailored paraphrases, not direct quotes. Buyer wording references real founder discussions about reaching first users after a launch, making a product visible, and acquiring early users:

- [Reddit: “Launched my AI SaaS yesterday. How did you reach your first users?”](https://www.reddit.com/r/SaaS/comments/1rnhg6u/launched_my_ai_saas_yesterday_how_did_you_reach/)
- [Reddit: “Marketing is killing me. How do you actually get your first users?”](https://www.reddit.com/r/AiBuilders/comments/1svm5iy/marketing_is_killing_me_how_do_you_actually_get/)
- [Reddit: “Launched my first SaaS, got 0 users”](https://www.reddit.com/r/SaaS/comments/1ydfee0/launched_my_first_saas_got_0_users/)
- [Hacker News: “Ask HN: How are you acquiring your first hundred users?”](https://news.ycombinator.com/item?id=43970837)

## Set notes

- 28 discovery prompts: 14 category-word and 14 buyer-word questions.
- Market: global English, weighted toward the US and UK. Do not localize to other countries.
- Competitors are intentionally empty until they are found in collected answers; none are guessed into prompts.
- The questions in `words=buyer` must fail validation if they contain any screened category term or any discovered competitor name.
- Prompt wording and IDs in this file are frozen for this baseline.
