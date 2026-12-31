---
name: it0
description: >-
  Read API docs from IT-0.dev before writing code.
  Use it to check signatures, defaults, and version differences.
  Covers MCP (/mcp), llms.txt, and HTTP links.
---

# IT-0.dev

Check `it-0.dev` before writing code for a library. Don't guess signatures or defaults from memory.

## Steps

1. Find the library and version used in the project (`package.json`, `pyproject.toml`, `tsconfig.json`, etc.).
2. Check if it exists on `it-0.dev` (`list_libraries`, `search_docs`, or `/llms-full.txt`).
3. Fetch one `topic` first to save context. Fetch the whole version only if you need an overview.
4. Follow the exact signatures, `> Note:` warnings, and version fallback notes.

## How to Read Docs

### 1. MCP (best — returns Markdown/JSON)

- URL: `https://it-0.dev/mcp` (`POST` JSON-RPC 2.0, `GET` status, open CORS, protocol `2024-11-05`).
- Config: `{ "mcpServers": { "it0": { "url": "https://it-0.dev/mcp" } } }`

Tools (`tools/call`):
- `list_libraries` `{}` → `{ id, name, latest, versions, url }[]`
- `search_docs` `{ query }` → matching `{ libraries, topics }` (all words must match, max 25 topics)
- `get_library_docs` `{ library_id, version?, topic? }` → one section (or full version if `topic` is skipped; unknown `topic` returns the topic list)

Resources (`resources/list`, `resources/read` — raw Markdown):
- `it0://<library>` — latest
- `it0://<library>/<version>` — specific version (falls back if missing)
- `it0://<library>/<topic>` — topic on latest
- `it0://<library>/<version>/<topic>` — version + topic

```bash
curl -sS -X POST https://it-0.dev/mcp -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_library_docs","arguments":{"library_id":"asyncio","version":"3.11","topic":"TaskGroup"}}}'
```

### 2. Text Lists (`text/plain`)

- `GET https://it-0.dev/llms.txt` — latest version of each library.
- `GET https://it-0.dev/llms-full.txt` — all versions of each library.

### 3. Web Pages (returns HTML)

- `GET /` — library list and search
- `GET /<library>` — latest version
- `GET /<library>/<version>` — specific version (falls back if missing)
- `GET /<library>/<version>/<topic>` — one `##` section
- `GET /<library>/<topic>` — `302` redirect to `/<library>/<latest>/<topic>` (use `curl -L`)

Use `/mcp` instead of HTML pages when you can.

## Matching & Errors

- **Version fallback:** exact (ignores `~^=<>vV`) → same `major.minor` → same `major` → `latest` (adds `Version Notice:` in MCP or `<!-- ... -->` in `resources/read`).
- **Topic match:** slug → exact title → last part after `.`, `:`, `/` (e.g., `TaskGroup` matches `asyncio.TaskGroup`).
- **Errors:** HTTP `404` (not found), HTTP `503` (unavailable, `no-store`). MCP errors: `-32000` (unavailable), `-32601` (unknown tool/method), `-32602` (bad args/URI/not found), HTTP `400` `-32700` (bad JSON).
