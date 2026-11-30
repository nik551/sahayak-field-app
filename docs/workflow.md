# Working on Sahayak with Claude Code

This project is built step by step with Claude Code in a teaching mode (see `CLAUDE.md`): it explains a concept first, lets me write the first version, then reviews it. Saying "just do it" makes it write the code instead.

## Slash commands

| You want to | Run |
| --- | --- |
| Start a step | `/step 2.4`: explains the concept, lays out the plan, waits for you |
| Understand something | `/learn SQLAlchemy async sessions` |
| Prove a step works | `/check` |
| Get feedback before committing | `/review` |
| Check UI against the spec | `/ui-review apps/field/src/screens/Record.tsx` |
| Log what you learned | `/note` |
| Measure the budget | `/perf` |

The current step is at the top of `LEARNING.md`. The full step-by-step guide is `docs/build-guide.md`; the architecture is in `docs/plan.md`.

## What the Claude Code setup contains

```
CLAUDE.md                       Project memory: overview, teaching mode, commands, rules
apps/field/CLAUDE.md            Field PWA rules (offline, Field theme, budgets)
apps/console/CLAUDE.md          Console rules (state split, live feed, map performance, keyboard)
backend/CLAUDE.md               FastAPI/Celery/PostGIS rules, with Node comparisons
packages/ui/CLAUDE.md           How to build the shared components
docs/rules/                     general, design, security, git (imported by CLAUDE.md)
.claude/commands/               the slash commands above
.claude/skills/                 sahayak-design-system, sarvam-api
.claude/agents/ui-reviewer.md   Read-only reviewer that checks UI against the design system
.claude/settings.json           Safe permissions (no reading .env, no git push)
LEARNING.md                     Learning log (one short entry per step)
PERF.md                         Performance log with the budget table
```

## Design system

The visual spec is `design-system/`. Serve the repo (`npx serve .`) and open `http://localhost:3000/design-system/` for the gallery of every component. Tokens live in `packages/ui/tokens.json`; after editing, run `python3 packages/ui/scripts/gen_tokens.py` to regenerate `tokens.css`. Fonts load from Google Fonts in the previews; the field app self-hosts them with `@fontsource` so it works offline.

## Notes

- Sarvam model names and limits change. The notes in `.claude/skills/sarvam-api/SKILL.md` were checked on 23 Nov 2026; confirm on docs.sarvam.ai before relying on a number.
- `references/` holds third-party product screenshots used only as design inspiration. They are not part of Sahayak and carry their owners' copyright.
