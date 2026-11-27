# Sahayak — development kit

Everything you need to start building Sahayak with Claude Code: the plan, a step-by-step learning guide, the design system, UI references, and Claude Code configuration (CLAUDE.md files, rules, slash commands, skills and a reviewer agent).

Sahayak is a voice-first, offline-first field operations platform for Bengaluru civic and flood response, built on Sarvam AI. It is a portfolio project for Sarvam's Frontend Engineer and Cowork full-stack roles.

## Start here

1. Make this folder your repo: `git init`, then push it to GitHub yourself.
2. `cp .env.example .env` and add your Sarvam API key (Step 0.4).
3. Read `docs/plan.md` once, end to end.
4. Open the design system: `npx serve .` then visit `http://localhost:3000/design-system/`.
5. Open Claude Code in this folder and run `/step 0.1`.

## What's in the kit

```
CLAUDE.md                       Project memory for Claude Code: overview, teaching mode, commands, rules
apps/field/CLAUDE.md            Field PWA rules (offline, Field theme, budgets)
apps/console/CLAUDE.md          Console rules (state split, live feed, map performance, keyboard)
backend/CLAUDE.md               FastAPI/Celery/PostGIS rules, with Node comparisons
packages/ui/                    Design tokens + Tailwind v4 theme + component CSS
  tokens.json                   Source of truth (two themes: Control room, Field)
  scripts/gen_tokens.py         Regenerates src/styles/tokens.css
  src/styles/theme.css          Import this in each app
  CLAUDE.md                     How to build the shared components
design-system/                  The visual spec
  README.md                     Brand book: principles, voice, colour, type, layout, motion, a11y
  index.html                    Gallery of every component (serve locally)
  components/<Name>/            preview.html + README.md for 10 components and the cover
references/                     11 UI reference screenshots + notes on what to take from each
docs/
  plan.md                       Architecture, stack, data, API, atoms, agent layer, milestones, budget
  build-guide.md                Learn → Build → Check for every step, Step 0 to Week 8
  rules/                        general, design, security, git (imported by CLAUDE.md)
.claude/
  settings.json                 Safe permissions (no reading .env, no git push)
  commands/                     /step /learn /check /review /ui-review /note /perf
  skills/sahayak-design-system  How to apply tokens and component specs
  skills/sarvam-api             Verified notes on Saaras, Bulbul and sarvam-105b
  agents/ui-reviewer.md         Read-only reviewer that checks UI against the design system
LEARNING.md                     Your learning log (current step at the top)
PERF.md                         Performance log with the budget table
.env.example · .gitignore · .editorconfig · .github/pull_request_template.md
```

## How to work with Claude Code here

| You want to | Run |
| --- | --- |
| Start a step | `/step 2.4` — explains the concept, lays out the plan, waits for you |
| Understand something | `/learn SQLAlchemy async sessions` |
| Prove a step works | `/check` |
| Get feedback before committing | `/review` |
| Check UI against the spec | `/ui-review apps/field/src/screens/Record.tsx` |
| Log what you learned | `/note` |
| Measure the budget | `/perf` |

Claude is set to **teaching mode** (see `CLAUDE.md`): it explains first and lets you write the first version. Say "just do it" when you want it to write the code.

## Notes

- The design system also exists as a live artifact in Claude ("Sahayak"); this folder is the repo copy.
- Fonts load from Google Fonts in previews. The field app self-hosts them with `@fontsource` so it works offline.
- Sarvam model names and limits change. The skill notes were checked on 23 Nov 2026; confirm on docs.sarvam.ai before relying on a number.
- Reference screenshots are third-party product images for personal reference only. If your GitHub repo is public, add `references/` to `.gitignore` before the first push.
