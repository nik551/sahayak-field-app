# AgentPanel

Where a supervisor hands Sahayak a task and watches the agent work: plan, tool calls, answer, files. It follows the same structure as Sarvam's Indus Cowork (task, progress, artifacts), in Sahayak's own styling.

- The user's message is a `bg-raised` bubble on the right. The agent never gets a bubble: its work is shown as steps and plain text.
- **Steps**: one row per tool call, with the tool name in a mono chip, a one-line description, and the duration. Done steps show a `resolved` check; the running step a saffron spinner (static when reduced motion is on).
- **Artifacts**: file cards with type, name and size. Clicking opens the file; files are kept on the conversation.
- **Footer**: turn ID, last event sequence number, tokens and time to first token, in mono. These are the numbers the Cowork role asks for, so show them.
- Every step arrives as a streamed event; after a reconnect, the panel replays from the last `seq` with no gaps or duplicates.
- Stop is always visible while a turn runs.
