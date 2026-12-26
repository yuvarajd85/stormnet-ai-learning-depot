# CLAUDE.md, CLAUDE.local.md, AGENTS.md and rules

These files are plain Markdown. Claude reads them at the start of a session so it follows the same guidance every time.

> **Schema:** there is **no reserved syntax** and no required front matter in `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md`. Write normal Markdown. Only two features are special: `@path` imports, and (for rule files) a `paths` front-matter field.

```flow
files
```

## CLAUDE.md

**What it is for.** Persistent project instructions: language and framework, structure, coding conventions, how to build and test, tools in use. It is the single most important config file.

**Where and when it is used.** Loaded at the start of every session. Files in directories *above* the working directory load at launch; `CLAUDE.md` files in *subdirectories* load on demand, when Claude works with files there.

**Where to declare it.**

| Scope | Path | Shared |
|---|---|---|
| Managed (IT) | macOS `/Library/Application Support/ClaudeCode/CLAUDE.md`, Linux `/etc/claude-code/CLAUDE.md`, Windows `C:\Program Files\ClaudeCode\CLAUDE.md` | whole organization |
| User | `~/.claude/CLAUDE.md` | only you, all projects |
| Project | `./CLAUDE.md` **or** `./.claude/CLAUDE.md` (one is enough) | team, via git |
| Subdirectory | `./src/CLAUDE.md` | team, loads when working there |

**Tips.** Aim for **under 200 lines** per file; longer files cost context and reduce how well Claude follows them. Move topic-specific or path-specific material into rules. Run `/init` to generate a first draft from your codebase, then edit it. Run `/context all` in a new session to confirm which memory files loaded.

**Imports.** `@path/to/file` pulls another file in (relative to the file containing the import, up to four hops deep). Imports inside code spans and fenced blocks are ignored, so write `` `@README.md` `` to mention a path without importing it.

**Example** (`CLAUDE.md`):

```markdown
# Orders API

- Python 3.12, FastAPI, SQLAlchemy 2
- Follow PEP 8, use type hints
- Run `pytest -q` before saying a task is done
- Never edit files in `migrations/` by hand; run `alembic revision --autogenerate`

See @README.md for the overview and @docs/architecture.md for module layout.
```

## CLAUDE.local.md

**What it is for.** *Your* project-specific preferences that the team should not see: sandbox URLs, local test data, personal shortcuts.

**Where and when.** Project root, `./CLAUDE.local.md`. Loads alongside `CLAUDE.md`, every session.

**Declare it.** Create the file, then **add it to `.gitignore`**:

```bash
echo "CLAUDE.local.md" >> .gitignore
```

> In multiple git worktrees a gitignored `CLAUDE.local.md` exists only in the worktree where you made it. To share personal instructions across worktrees, keep the file in your home directory and import it from the project file, for example `@~/.claude/my-project-instructions.md`.

**Example:**

```markdown
- My dev database is at postgresql://localhost:5433/orders_dev
- Prefer `pytest -x -q` while iterating
```

## AGENTS.md

**What it is for.** A cross-tool instruction file used by several AI coding agents. Claude Code can read it so a repo already set up for other tools works without changes.

**Rules (requires Claude Code v2.1.277 or later):**

| Your repository has | Claude reads |
|---|---|
| `AGENTS.md`, and no `CLAUDE.md`/`CLAUDE.local.md` in the working directory or above | `AGENTS.md` |
| `AGENTS.md` **and** a `CLAUDE.md`/`CLAUDE.local.md` | `CLAUDE.md` files **only** |
| `CLAUDE.md` that imports `AGENTS.md` | `CLAUDE.md`, with `AGENTS.md` included via the import |

`~/.claude/CLAUDE.md`, managed `CLAUDE.md` and `.claude/rules/` files do *not* count as a project `CLAUDE.md`; they load alongside `AGENTS.md`. To change the default (for example, always read both), use the **Project instructions** setting in `/config`. Before v2.1.281, some sessions (such as Amazon Bedrock, or with telemetry disabled) could not load `AGENTS.md`: import it from `CLAUDE.md` there.

```flow
agentsmd
```

**Try it:** add only `AGENTS.md` and run `/context all`. Add `CLAUDE.local.md` and run it again: `AGENTS.md` disappears.

**One source of truth for many tools** (`CLAUDE.md`):

```markdown
@AGENTS.md

# Claude-specific
- Use plan mode for changes that touch more than 3 files.
```

## Rules: `.claude/rules/`

**What it is for.** Split a large `CLAUDE.md` into topic files, and make some rules apply **only to certain files**.

**Where and when.** `.claude/rules/*.md` (project) or `~/.claude/rules/*.md` (personal). A rule **without** `paths` loads at session start. A rule **with** `paths` loads when Claude works on a matching file.

**Syntax.** The only reserved key is `paths`, a list of globs, in YAML front matter:

```markdown
---
paths:
  - "src/api/**/*.ts"
---

# API rules
- Validate every request body with zod.
- Return `{ error: string }` on failure.
```

```flow
rules
```

- No `paths` → loads at **session start**.
- With `paths` → loads when Claude **reads, writes or edits** a matching file, e.g. `src/api/users.ts`.
- A shell edit such as `sed -i` does **not** trigger it. Do not rely on a path rule for edits made through `Bash`.

Typical layout:

```text
.claude/rules/
├── coding-standards.md
├── testing.md
└── api-guidelines.md     # has the paths: front matter above
```

## How the files combine

- Files from the working directory **and above** are **concatenated**, not overridden. More files means more text for Claude to weigh.
- Subdirectory files (`src/CLAUDE.md`) load when Claude touches files there.
- `@path` imports tidy a big file but **save no context**: the imported file loads with its parent. Maximum depth is four hops.
- Target **under 200 lines** per `CLAUDE.md`.
- Write **checkable** rules:

| Vague | Checkable |
|---|---|
| "Test your changes" | "Run `pytest -q` before committing" |
| "Keep code clean" | "Run `ruff check .` and fix every warning" |
| "Be careful with the DB" | "Never edit `migrations/` by hand; run `alembic revision --autogenerate`" |

- Debug with `/context all` (what loaded) and `/memory` (open the files).

Example `CLAUDE.md` combining the pieces:

```markdown
@AGENTS.md

## Commands
- Test: `pytest -q`
- Lint: `ruff check .`
```

## Which one do I use?

| I want to... | Use |
|---|---|
| Share project guidance with the team | `CLAUDE.md` |
| Keep my own project notes private | `CLAUDE.local.md` (gitignored) |
| Support several AI tools from one file | `AGENTS.md` + `@AGENTS.md` import |
| Keep instructions organized / path-specific | `.claude/rules/` |
| Guarantee something happens | a **hook** or a **permission rule**, not an instruction |
