---
name: build-docs
description: >-
  Write short, accurate Markdown docs for IT-0.dev.
  Check real package APIs and official docs, test every code example,
  and update registry/manifest.json.
---

# Write Docs for IT-0.dev

Write clear, short, English API docs for IT-0.dev (`/<library>/<version>`, `/<library>/<version>/<topic>`, `/mcp`, `/llms.txt`, `/llms-full.txt`).

## 1. Rules

- **Where to save**: Only inside `registry/` (`registry/manifest.json` and `registry/<library_id>/<version>.md`). Never name a file `latest.md`.
- **Language**: Write everything in plain **English**.
- **Check real APIs**: Never guess names, types, defaults, or return values.
  Order: (1) inspect the real package/headers/stubs → (2) official docs for that exact version → (3) other sources only for edge cases.
- **No `**Gotchas:**` headings**: Put caveats inside the bullet point. Use a one-line `> Note: ...` only for breaking changes or big traps.
- **Keep it short**: Aim for **150–250 tokens** per `## <symbol>` section (max ~300). No intros, history, or filler.
- **Cover the public API**: Document every public function, class, type, hook, or method (for huge frameworks, focus on the core API and group small aliases).
- **Full names in backticks**: Write full qualified names (`` `asyncio.Task` ``, not `` `Task` ``) so auto-links stay clear.

## 2. Format

### Frontmatter

```yaml
---
name: FastAPI
version: "0.115.0"
command: curl it-0.dev/fastapi/0.115.0
description: Python API framework built on Starlette and Pydantic v2.
---
```

Quote `version` as a string (so `"3.11"` or `"1.10"` doesn't turn into a number). Valid versions match `/^v?\d+(?:\.\d+)*$/i`. Keep `description` to 1 short sentence.

### Headings, Code & Icons

- Each `## <symbol>` becomes its own page and MCP resource (`it0://<id>/<version>/<slug>`). Keep exact case (e.g., `## asyncio.run`).
- Slugs are lowercased (spaces and `/` become `-`). Don't create two headings with the same lowercased slug (e.g., `foo.timeout` and `foo.Timeout`).
- Sections are grouped as `function` or `class` from the first signature code block (or heading case if unclear).
- Don't use `###` for top-level symbols, and don't put raw `##` outside code blocks.
- **Signatures**: language tag only, no `filename="..."` (shown as plain headerless blocks).
- **Examples**: add `filename="..."` (e.g., ```` ```python filename="example.py" ````) — shown with Copy, plus Run in the browser for Python (Pyodide), JS, and TS (Sucrase).
- **`registry/manifest.json`**: follows `registry/manifest.schema.json`. Optional `icon` points to `registry/_icons/<icon>.svg` (omit for the default icon). SVGs must not contain `<script>`, `<foreignObject>`, `on*=`, or `javascript:`.

## 3. Steps

### 1. Check the version
Read official docs and release notes for the exact version. List the `id`, `name`, public symbols, and what changed from nearby versions.

### 2. Inspect the real API
Read **only** the guide for your language (install temp packages in `/tmp`, never inside this repo):
- Python: [`references/inspection/python.md`](references/inspection/python.md)
- JavaScript / TypeScript: [`references/inspection/javascript.md`](references/inspection/javascript.md)
- Rust: [`references/inspection/rust.md`](references/inspection/rust.md)
- Go: [`references/inspection/go.md`](references/inspection/go.md)
- Java: [`references/inspection/java.md`](references/inspection/java.md)
- C# / .NET: [`references/inspection/dotnet.md`](references/inspection/dotnet.md)
- C / C++: [`references/inspection/cpp.md`](references/inspection/cpp.md)

### 3. Write `registry/<library_id>/<version>.md`
For each `## <symbol>`: (1) heading → (2) signature block → (3) 1-line summary → (4) short bullets for non-obvious params/returns (`Class.method(args) -> Return`) → (5) optional 1-line `> Note:` → (6) 5–15 line example with `filename="..."`.
- Watch return types (for `None`/`void` methods like `Thread.start()`, save to a variable before calling `.join()`).
- See [`references/examples.md`](references/examples.md) for class and function examples.

### 4. Test examples
Save each `filename="..."` example to `/tmp` and check it with the right tool (if a tool isn't installed, say which ones were skipped):

| Language | Command |
| :--- | :--- |
| Python | `python3 -m py_compile example.py` (plus `mypy`/`ruff` if installed) |
| JavaScript | `node --check example.mjs` |
| TypeScript | `npx tsc --noEmit --strict --target ES2022 --module ESNext example.ts` |
| Rust | `rustc --edition=2021 --crate-type=lib example.rs` or `cargo check` |
| Go | `gofmt -e example.go && go vet ./...` |
| Java | `javac -cp /tmp/library.jar Example.java` |
| C# / .NET | `dotnet build --no-restore` |
| C / C++ | `cc -std=c17 -Wall -Wextra -fsyntax-only example.c` / `c++ -std=c++20 -Wall -Wextra -fsyntax-only example.cpp` |

### 5. Update `registry/manifest.json` & check
Keep existing entries, remove duplicate versions, sort newest-first, make sure `latest` is in `versions[]`, and run:

```bash
node tools/validate.mjs
```

Delete temp files from `/tmp` when done.

## 4. Don't Do & Checklist

Don't: add `**Gotchas:**`, guess signatures, mix v1/v2 APIs, split into one file per function, write essays, create `latest.md`, or edit files outside `registry/`.

- [ ] Checked exact version via official docs and real API inspection.
- [ ] All public symbols added as unique `## <symbol>` headings with exact case.
- [ ] Frontmatter has quoted `version`, `command`, and 1-line `description`.
- [ ] Sections are short (~150–250 tokens), use `Class.method()`, full inline names, no `**Gotchas:**`.
- [ ] Examples have `filename="..."` (signatures don't) and passed checks (or skips noted).
- [ ] `registry/manifest.json` updated newest-first, `node tools/validate.mjs` passes, `/tmp` cleaned up.
