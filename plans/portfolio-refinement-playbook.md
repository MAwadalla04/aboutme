# Flashy portfolio playbook

Date: 2026-11-16. Status: research and proposed workflow. Nothing in the app was changed, installed, or published.

Built from source and documentation, not from a fresh look at the rendered site. Every candidate below is a hypothesis to preview, not a diagnosed gap.

## Direction

**Flashy, staged as showpieces.** One authored "wow" moment per route, plus a shared feel layer (press, hover, open/close) that makes the whole site feel alive. Each showpiece is previewed, picked by Mohamed, built, and committed on its own.

Why staged instead of one big pass: the previous site-wide aesthetic pass was rejected after three loops and reverted wholesale. Separate showpieces mean a miss costs one revert, not the site.

The sources support going loud here:

- Impeccable treats a portfolio as an Experience surface, which gets "full commitment: bold, distinct work", and its `overdrive` command lists scroll-driven reveals, shader backgrounds, cinematic transitions and cursor-reactive generative art as fair game for portfolios. [6][7]
- Emil's `choreograph` skill gives personal sites more room than product UI: 100–150ms stagger steps on 0.5–0.6s entrances, because the motion is seen once per visit and is part of the message. [10]
- Both also say the same thing about excess: `overdrive` forbids layering several competing extraordinary moments, and Impeccable's `animate` prefers one rehearsed focal sequence over repeated section reveals. [7][8] Flash comes from a few big moments done completely, not from every section moving.

## Frozen while everything else gets louder

These were explicitly restored or requested earlier. Flashy does not reopen them unless Mohamed says so.

- Hero name at its current size.
- Social dock behaviour: floats on desktop, inline on mobile, hidden near Contact.
- Intro and autograd graph stay, stay skippable, and still bypass for reduced motion. They can be extended, not replaced. [1][2]
- Harmond / Inter / JetBrains Mono roles; metrics stay in Inter because Harmond has an empty `9` glyph. [1]
- Knicks theme, NYU information, About copy, project facts and metrics.
- KnicksIQ keeps the court diagram; the removed screenshot stays removed. [4] `DESIGN.md` still describes the screenshot and is stale on that point.
- No changes to the KnicksIQ product itself.
- `plans/001-quiet-editorial-project-cards.md` targets a layout that is no longer live and points the opposite way. Do not execute it.

## Showpiece menu

Ordered by wow per unit of risk. Effect names follow Emil's animation vocabulary so they can be pasted into prompts. [11]

| # | Showpiece | Surface | What it looks like | Tools | Risk |
| --- | --- | --- | --- | --- | --- |
| 1 | Knicks takeover | Theme toggle | **Reveal**: the blue/orange theme floods out from the button as an expanding circle (clip-path on a same-document view transition), instead of a plain swap | Impeccable `delight`; Emil `animate` | Low. Opt-in, rare, already his identity |
| 2 | Row-to-panel morph | Projects | **Shared element transition**: the project title and visual travel from the index row into the case-study panel and back on close | Impeccable `animate`; Emil `choreograph` | Medium. Focus trap, Escape and tabs must survive |
| 3 | Live autograd graph | Hero, after the intro | Click or hover a node and a backprop **pulse** runs along the edges with **line drawing**; springs on pointer tracking | Impeccable `overdrive`; Emil `animate` | Medium. Must not touch intro timers or scroll lock |
| 4 | Project evidence comes alive | Projects | **Number ticker** on metrics (Inter, tabular numbers), **clip-path reveal** on images, the court diagram draws itself in | Impeccable `bolder` + `animate` | Low |
| 5 | Direction-aware routes | About / Experience / Projects | **Direction-aware page transition**: content slides left going forward, right going back, under 300ms | Emil `choreograph` | Medium. Navigation is the most repeated action on the site |
| 6 | Shader or scroll-driven hero layer | Hero | WebGL or `animation-timeline` background that reacts to cursor or scroll | Impeccable `overdrive` | High. Needs a static fallback and a mid-range device check |
| 7 | "Ask my portfolio" | New feature | Streaming chat answering questions about the projects | Vercel AI SDK UI | High. Needs a `/api/chat` backend, a model key, and paid calls |

Recommended first three: 1, 2, 4. They cover the two routes reviewers spend time on, reuse identity he already owns, and none of them touch the frozen list.

Notes that change how these get built:

- No view transitions exist in `src/` today; motion is CSS keyframes in `src/index.css` plus Framer Motion in `Hero.js` and `SocialsDock.js`. Showpieces 1, 2 and 5 are new territory, not retuning.
- Framer Motion installed is 12.42.2. Emil's skill says shorthand `x`/`y`/`scale` props only become hardware-accelerated from Motion 14.2, and that layout animations (`layoutId`) run on the main thread in every version. [9] For showpiece 2, try the View Transitions API first and fall back to `layoutId` only if it cannot express the morph.
- Showpiece 3 changes `Hero.js`, which the scroll-lock model fingerprints. Expect `verify-formal-hero-scroll` to report source drift; reconcile the model, never just refresh the fingerprints. [13]
- Showpiece 7 is a product feature, not polish. AI Elements is the wrong fit: its setup lists React 19, Next.js 14+, shadcn/ui and Tailwind 4, and the project is being deprecated at the end of November 2026. AI SDK UI's `useChat` is the relevant piece, and it needs a server route. `worker/` exists but was not inspected for this. Details in the [Vercel research note](portfolio-vercel-research.md).

## Which tool does what

| Stage | Impeccable | Emil | Vercel |
| --- | --- | --- | --- |
| Find | `critique` on the rendered route | `find-animation-opportunities` (proposes and rejects, read-only) | none |
| Direct | `overdrive` proposes 2–3 directions before any code; `bolder`, `delight` for scoped amplification | `animation-vocabulary` to name the effect | v0 for throwaway concept sketches only |
| Preview | `generate N <direction> variants of <element>` in the running page | `prototype` (variants behind a URL switcher) | none |
| Build | `animate` | `animate`, `choreograph` | none |
| Review | `polish`, `audit` | `review-animations`, `animation-performance` | `web-design-guidelines`, `react-best-practices` |
| Remember | `document` | `learn-taste` | none |

One owner per stage. Impeccable owns what the showpiece is; Emil owns how it moves; Vercel's guidelines are a compliance check on the changed files, not a third aesthetic.

Not installed yet, and worth adding before starting:

- Emil: `choreograph`, `learn-taste`, `remove-animations`, `gestures`. Install with `npx skills@latest add emilkowalski/skills`. [5]
- Vercel: `web-design-guidelines`, `react-best-practices`, from `vercel-labs/agent-skills`. [12]
- Impeccable is 4.8.1 locally; 4.9.1 is available via `npx impeccable update`.

If v0 is used, state the stack in the prompt: React 18, Create React App, plain CSS, existing fonts. Its design-system flow starts new chats from a Next.js + shadcn/ui + Tailwind starter, so its output is a reference to adapt, not code to paste. [12]

## The loop, per showpiece

1. **Baseline.** Start the app with the `verify-aboutme` recipe and capture the target at 390px and 1440px in both themes, before and after the interaction. [3]
2. **Propose.** Run `overdrive` (or `bolder` / `delight` for the smaller ones) on the one target. It must come back with 2–3 directions, each with what it feels like, browser support, and performance cost. No code yet. [7]
3. **Pick.** Mohamed chooses a direction. This is the taste gate, and it sits before anything permanent is written.
4. **Preview.** `generate 3 <direction> variants of <element>` puts alternatives in the real page with the original still available; Accept writes the keeper, Discard restores the original. Live Mode is beta; if it will not attach, use Emil's `prototype` switcher instead. [6]
5. **Choreograph.** Before coding motion with more than one moving part, write the timeline: one lead, supporting elements, what stays still. One entrance per container, no uniform stagger, nothing blocks a click. [10]
6. **Build.** Implement the accepted variant only. Reduced-motion and `(hover: hover) and (pointer: fine)` handling ship in the same change. Every enhancement needs a fallback that still looks finished (`@supports`, feature checks). [7][9]
7. **Review.** `review-animations` on the diff, `animation-performance` if anything stutters, `web-design-guidelines` on the changed files, then Impeccable `polish`.
8. **Verify.** In the real browser: both themes; 320, 390, 768, 1440px; keyboard path and focus return; reduced motion; rapid re-trigger and navigating away mid-animation; a phone or throttled CPU for anything canvas- or shader-based. Run the relevant existing tests once (`CI=true npm test -- --watchAll=false`). For hero changes also run `node .omp/skills/verify-formal-hero-scroll/model/check.cjs`. [3][13]
9. **Gate and land.** Show before/after captures, real check results and review findings. One commit per showpiece, on approval only.
10. **Remember.** Run `learn-taste` so each accepted or rejected choice becomes a rule in `DESIGN.md`. This is the step that stops the next pass repeating the last one's mistakes.

Apply three tests from `overdrive` before calling a showpiece done: someone who has not seen it reacts; removing it makes the page feel diminished; it stays smooth on a phone. [7]

## What keeps flashy from turning into slow

- Routine feedback stays fast even on a flashy site: press 100–160ms, state changes 150–250ms. The long, generous timings belong to the showpieces. [9]
- Keyboard-triggered actions and focus moves never animate. That includes the terminal easter egg's open and close. [9]
- Sound only with explicit opt-in. Loops stop when off-screen or hidden. [7][8]
- The intro stays skippable and content is never gated behind an animation; `PRODUCT.md` lists that as a principle. [2]

## Starting brief

> Use Impeccable overdrive on the Knicks theme toggle only. Propose three directions for a takeover reveal that floods out from the button, with browser support and performance cost for each, and wait for my pick before writing code. Then preview three variants in the running page with the current behaviour kept as a baseline. Frozen: hero name size, social dock behaviour, intro and graph, fonts, About copy, project facts, the KnicksIQ court diagram. Use Emil's animate and choreograph for the motion, with reduced-motion and a no-view-transition fallback in the same change. Verify in the real browser in both themes at 390px and 1440px, keyboard and reduced motion, then show me before/after and stop. One commit, on my approval.

## Sources

Local:

1. [DESIGN.md](../DESIGN.md): type roles, preserved elements. Its KnicksIQ screenshot description is stale.
2. [PRODUCT.md](../PRODUCT.md): audience, principles, accessibility commitments.
3. [verify-aboutme](../.omp/skills/verify-aboutme/SKILL.md): owned server, browser capture, cleanup.
4. [src/data/projects.js](../src/data/projects.js): project facts, metrics, visuals.
13. [verify-formal-hero-scroll](../.omp/skills/verify-formal-hero-scroll/SKILL.md): scroll-lock model and drift check.

External:

5. [Emil Kowalski's skills catalog](https://github.com/emilkowalski/skills): what each skill is for, install command.
6. [Impeccable: generate](https://impeccable.style/docs/generate) and [improve an existing design](https://impeccable.style/docs/improve-design): in-page variants, accept/discard, beta status.
7. Impeccable `overdrive` reference, installed skill v4.8.1 (`reference/overdrive.md`): propose-before-building, toolkit, fallbacks, the three tests.
8. Impeccable `animate` reference, installed skill v4.8.1 (`reference/animate.md`): focal sequence, timing table, reduced motion.
9. Emil's installed `emil-design-eng` and `animate` skills, plus [You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations) and [7 Practical Animation Tips](https://emilkowal.ski/ui/7-practical-animation-tips): frequency, durations, easing, Motion acceleration caveat.
10. [Emil: choreograph](https://github.com/emilkowalski/skills/blob/main/skills/choreograph/SKILL.md): roles, relationships, stagger budgets for personal sites.
11. Emil's installed `animation-vocabulary` skill: effect names used in the menu.
12. [Vercel research note](portfolio-vercel-research.md): Web Interface Guidelines, agent skills, AI SDK UI, AI Elements, v0, with their official links.
