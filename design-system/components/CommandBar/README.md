# CommandBar

The supervisor's way to ask the map a question in plain words, typed or spoken, opened with `/` or `⌘K`.

- The model's answer is never applied silently: it appears as **saffron-soft chips** under "Understood as", each one editable or removable before Enter applies it.
- Rows below are ranked: the applied filter first (with its result count), then matching wards, then matching reports.
- The footer shows which model answered and how long it took, in mono. It builds trust and it is honest.
- Speaking uses the mic shortcut; the transcript replaces the input text so the supervisor sees what was heard.
- If parsing fails, keep the text, show one line in `ink-muted` ("Couldn't read a filter from that. Try naming a ward or a time."), and offer plain text search.
