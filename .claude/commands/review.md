---
description: Mentor-style review of my uncommitted changes
---
Review my current changes (`git diff` and untracked files) as a senior engineer mentoring me.

Check, in this order:
1. Correctness and edge cases (offline, retries, duplicates, empty data, errors).
2. The rules in `CLAUDE.md`, the app's own `CLAUDE.md`, and `docs/rules/`.
3. For UI: match against `design-system/components/<Name>/` (tokens only, states, keyboard, accessibility). Use the ui-reviewer agent for anything visual.
4. Tests: is the step's Check covered by an automated test?
5. Readability and naming.

For each finding: file:line, what's wrong, why it matters, and the fix. Group as Must fix / Should fix / Nice to have. Teach the reason behind each Must fix. Don't edit files.
