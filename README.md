# IT-0.dev Docs

Markdown API docs for [IT-0.dev](https://it-0.dev).

## Structure

```text
.
├── registry/
│   ├── _icons/                   # Library SVG icons
│   ├── manifest.json             # List of libraries and versions
│   ├── manifest.schema.json      # Schema for manifest.json
│   └── <library_id>/
│       └── <version>.md          # Docs for one version
├── SKILL.md                      # Skill for AI agents using IT-0.dev
├── tools/
│   ├── build-docs/               # Skill for writing new docs
│   └── validate.mjs              # Repo checker (runs in CI)
├── .github/workflows/
│   └── validate.yml
└── README.md
```

## Libraries

| ID | Name | Latest | Versions | Icon |
| :--- | :--- | :--- | :--- | :--- |
| `asyncio` | asyncio | `3.11` | `3.11` | `python` |
| `javascript` | JavaScript | `2024` | `2024` | — |
| `typescript` | TypeScript | `7.1.2` | `7.1.2` | `typescript` |

## Use IT-0.dev

- **Web**: `https://it-0.dev/<id>`, `https://it-0.dev/<id>/<version>`, `https://it-0.dev/<id>/<version>/<topic>`
- **MCP**: `https://it-0.dev/mcp`
- **Lists**: `https://it-0.dev/llms.txt` and `https://it-0.dev/llms-full.txt`
- **AI agents**: add [`SKILL.md`](SKILL.md) so your agent reads docs from IT-0.dev.

## Contribute

1. Add or edit docs in `registry/<library_id>/<version>.md` and update `registry/manifest.json`.
2. Put icons in `registry/_icons/<icon>.svg`.
3. Follow [`tools/build-docs/SKILL.md`](tools/build-docs/SKILL.md) when writing docs.
4. Run the check before opening a PR (Node.js 22+):

```bash
node tools/validate.mjs
```
