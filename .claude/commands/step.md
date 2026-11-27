---
description: Start a build-guide step in teaching mode (e.g. /step 2.4)
argument-hint: <step number, e.g. 2.4>
---
We are starting build-guide step $ARGUMENTS.

1. Read the matching section of `docs/build-guide.md` (and the related part of `docs/plan.md` if it references one).
2. Teach the **Learn** part: explain the new concept(s) in plain words, compare to the Node/Express equivalent where one exists, and give the official doc link. Show one tiny example I can type in `scratch/`.
3. Lay out the **Build** part as a numbered checklist: files to create or change, function/component names and signatures, and which design-system component or rule applies. Do not write the implementation yet.
4. State the **Check** exactly, and the command(s) that prove it.
5. Ask me whether I want to write it myself first (default) or have you write it ("just do it").

Update the "Current step" line at the top of `LEARNING.md` to $ARGUMENTS.
