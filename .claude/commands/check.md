---
description: Run and verify the Check for the current (or given) build-guide step
argument-hint: [step number]
---
Find the Check for step $ARGUMENTS in `docs/build-guide.md` (if no number is given, use "Current step" from `LEARNING.md`).

1. Run the commands that prove it (tests, lint, type check, curl, psql query). Show the output that matters.
2. Say clearly: PASS or FAIL, and why.
3. If FAIL, explain the cause like a mentor, point at the line, and suggest the fix, but don't apply it unless I say so.
4. If PASS, suggest a Conventional Commit message and 2–4 lines for `LEARNING.md`.
