# IncidentQueue

The docked, virtualised list of reports beside the map. Built for keyboard: `j`/`k` move, Enter opens the detail sheet, `a` assigns.

- Each row: severity dot, the English title, then the report ID and the **native-language transcript** on the second line, so the supervisor sees what the worker actually said.
- Right column: status tag and the IST time in mono.
- Selection is a `bg-raised` row with the ID turning saffron, kept in sync with the selected map pin. No coloured left border.
- Sort: newest first by default; the header shows the count for the current filter.
- Rows are at least 36px (`size-row`) and never wrap: titles truncate with an ellipsis, full text lives in the sheet.
