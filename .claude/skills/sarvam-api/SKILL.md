---
name: sarvam-api
description: How Sahayak calls Sarvam AI — speech-to-text (Saaras), text-to-speech (Bulbul) and the sarvam-105b LLM with tool calling and structured output. Use when writing or debugging backend/app/services/sarvam.py or any Celery task that calls Sarvam.
---

# Sarvam API in Sahayak

Notes checked against docs.sarvam.ai on 23 Nov 2026. **Model names and limits change: confirm on the docs page before relying on a number.**
- Overview: https://docs.sarvam.ai
- Speech-to-text: https://docs.sarvam.ai/api/api-guides-tutorials/speech-to-text/overview
- Text-to-speech: https://docs.sarvam.ai/api/api-guides-tutorials/text-to-speech/overview
- Chat completions: https://docs.sarvam.ai/api/token-factory/chat-completions

## Ground rules
- Only `backend/app/services/sarvam.py` talks to Sarvam. Everything else calls that module, so it can be mocked in tests.
- The key is `SARVAM_API_KEY` in `.env`, sent as the `api-subscription-key` header (`Authorization: Bearer <key>` is also accepted). Never in the browser.
- Slow calls run in Celery tasks with retries and backoff, never inside an HTTP request — except `/nl/query`, where the supervisor is waiting.
- Log model, latency and token counts for every call (they feed PERF.md and the agent footer).
- Python SDK: `pip install sarvamai` (`uv add sarvamai`), `SarvamAI(api_subscription_key=...)`. Plain `httpx` is fine too.

## Speech-to-text (Saaras)
`POST /speech-to-text` with a `mode`:
| mode | returns | Sahayak use |
| --- | --- | --- |
| `transcribe` | text in the spoken language | `transcript_native` |
| `translate` | English translation | `transcript_en`, voice search in the console |
| `verbatim` | word-for-word with fillers | not used |
| `translit` | romanised (Latin script) | optional search index |
| `codemix` | code-mixed text | Kannada-English speech |
Language codes look like `kn-IN`, `hi-IN`, `en-IN`. Field audio is Opus/WebM from MediaRecorder; check the docs for accepted formats and convert with ffmpeg in the worker if needed.

## Text-to-speech (Bulbul)
| API | endpoint | limit | default format |
| --- | --- | --- | --- |
| REST | `POST /text-to-speech` | 2,500 chars, base64 audio in JSON | wav |
| HTTP stream | `POST /text-to-speech/stream` | 3,500 chars | mp3 |
| WebSocket | `GET /text-to-speech/ws` | 2,500 chars per message | mp3 |
Use the stream or WebSocket for spoken alerts so the first audio plays quickly. `speaker` is a voice/persona id; `model` e.g. `bulbul:v4-flash` (see the Voices page).

## LLM: sarvam-105b
- Use `POST /v2/chat/completions` — OpenAI-compatible, so an OpenAI-style client or plain JSON works.
- Supports `stream: true` (SSE), `tools` + `tool_choice`, and `response_format` with `json_schema` / `json_object`. Context 128K tokens.
- Reasoning is on by default and its tokens count toward `max_tokens` and cost. The V1 default `max_tokens` is 2048: set it much higher, or a turn can finish with `finish_reason: "length"` and empty content.
- Set `parallel_tool_calls: false` (one tool call per step keeps the event log simple). Stay on Chat Completions; the Responses API ignores that flag for sarvam-105b.
- `n` must be 1. Sarvam-M is deprecated: don't use it.

### Structured output for /nl/query
```python
schema = ReportFilter.model_json_schema()
body = {
  "model": "sarvam-105b",
  "messages": [{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": text}],
  "response_format": {"type": "json_schema", "json_schema": {"name": "ReportFilter", "schema": schema}},
  "max_tokens": 4096,
}
# validate: ReportFilter.model_validate_json(resp["choices"][0]["message"]["content"]); retry once on ValidationError
```
The LLM never writes SQL; the backend turns `ReportFilter` into a SQLAlchemy query.

### Agent loop (Weeks 7–8)
messages + tools → if the reply has `tool_calls`, run the one tool, append a `tool` message with its result, call again → stop on a final answer or the step limit (12). Write every step to `turn_events` with a `seq`, then publish to Redis.

Make one test call with a tool definition before building on tool calling, and record the result in LEARNING.md.
