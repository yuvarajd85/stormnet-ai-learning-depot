# Auto memory

**What it is for.** Claude can **save notes for itself** as it works: project facts, debugging findings, your preferences, so the next session starts smarter. You do not write these; Claude does.

**Where and when.** Stored per project under your home directory, never in the repo. At session start Claude Code loads the **first 200 lines or 25 KB of `MEMORY.md`**, whichever comes first. Other topic files are read when relevant.

```flow
memoryload
```

## Where it lives

```text
~/.claude/projects/<project>/memory/
├── MEMORY.md          # index/summary, loaded at session start
├── debugging.md       # topic file, read when relevant
└── architecture.md
```

The memory for a repository can be shared across its **git worktrees on the same machine**.

## Declare / control it

- `/memory`: toggle auto memory, open memory files and `CLAUDE.md` files for editing.
- Setting `autoMemoryEnabled` (`true`/`false`). The toggle saves it to `~/.claude/settings.json`; to switch it off for one project put it in that project's settings:

```json
{ "autoMemoryEnabled": false }
```

- `autoMemoryDirectory` changes where memory is stored.
- Subagents can keep their own memory with the `memory:` front matter field (`user`, `project`, `local`).

## CLAUDE.md vs. auto memory

| `CLAUDE.md` | Auto memory |
|---|---|
| instructions **you** write | notes **Claude** saves |
| shared through git | local to your machine |
| loaded every session (keep < 200 lines) | first 200 lines / 25 KB of `MEMORY.md` |

Auto memory does **not** replace shared project instructions. Anything the team must follow belongs in `CLAUDE.md`.

## Example

Tell Claude: "remember that integration tests need `docker compose up db` first". Open `/memory` to see the entry it saved. If something is wrong, edit or delete the line: these are plain Markdown files.
