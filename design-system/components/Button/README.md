# Button

Verb-first actions in two sizes: 32px for the console, 48px (`sh-btn-lg`) for the field app.

- **Primary** (saffron) appears at most once per view, for the action the view exists for: "Assign team", "Send report".
- **Secondary** is the default. **Ghost** for cancel and dismiss. **Danger** is an outline, never a red fill: rejecting a citizen's report should feel deliberate, not alarming.
- Sentence case, two or three words, verb first. No "OK" or "Submit".
- Show the keyboard shortcut in a `sh-kbd` key when one exists.
- Focus: 2px `focus` ring with a 2px offset. Disabled: 45% opacity and no hover.
