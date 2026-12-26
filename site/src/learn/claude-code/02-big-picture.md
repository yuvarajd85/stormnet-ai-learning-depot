# Big picture: files, scopes, and what is enforced

Read this once before the 101 level. Every later page slots into the map below.

## Your learning path

```flow
learnpath
```

*Click a node. Each step adds one concept on top of the last.*

## The core model

- Some files only **persuade** the model. Others are **enforced** by the Claude Code client.
- Anything that must never fail goes in the enforced group.

```flow
enforce
```

| Need | Use | Loads or runs | Enforced? |
|---|---|---|---|
| Facts true in every session | `CLAUDE.md` | session start | No |
| Conventions for some paths | `rules/` with `paths:` | when a matching file is read, written or edited | No |
| A repeatable procedure | `skills/<name>/SKILL.md` | when invoked or matched to the task | No |
| Isolated side work | `agents/*.md` | when delegated, in its own context | Tool limits only |
| Block or allow a tool call | `permissions` in `settings.json` | each tool call | **Yes** |
| Run a check every time | `hooks` in `settings.json` | lifecycle events | **Yes** |

## Every file, by scope

### Project files (in the repo)

| File or folder | Location | Commit? | Purpose | Loads or runs |
|---|---|---|---|---|
| `CLAUDE.md` | root or `.claude/` | yes | shared project instructions | session start |
| `src/CLAUDE.md` | any subdirectory | yes | instructions for that part only | when Claude works there |
| `CLAUDE.local.md` | project root | **no** (gitignore it) | personal project instructions | session start |
| `AGENTS.md` | project root | yes | instructions shared with other coding agents | only if no CLAUDE file applies, or via `@AGENTS.md` |
| `.claude/settings.json` | `.claude/` | yes | shared permissions, hooks, plugins | session start |
| `.claude/settings.local.json` | `.claude/` | **no** (gitignore it) | personal project settings | session start |
| `.claude/rules/` | `.claude/` | yes | organized instructions, optionally path-scoped | start, or on matching files |
| `.claude/skills/` | `.claude/` | yes | reusable workflows | on invoke or match |
| `.claude/agents/` | `.claude/` | yes | custom subagent definitions | on delegation |
| `.claude/commands/` | `.claude/` | yes | older skill format, still works | on invoke |
| `.claude/output-styles/` | `.claude/` | yes | response style definitions | when selected |
| `.claude/workflows/` | `.claude/` | yes | workflow definitions | when run |
| `.claude/agent-memory/` | `.claude/` | your call | persistent memory for subagents | by the subagent |
| `.mcp.json` | project root | yes | shared MCP servers | session start, after approval |
| `.worktreeinclude` | project root | yes | ignored files to copy into worktrees | at worktree creation |

### Personal and organization scopes

| Scope | Where | Holds |
|---|---|---|
| User | `~/.claude/` | your own `CLAUDE.md`, `settings.json`, `skills/`, `agents/`, `rules/` |
| User MCP | `~/.claude.json` | personal MCP servers (managed by Claude Code) |
| Auto memory | `~/.claude/projects/<project>/memory/` | notes Claude writes itself; local, never shared |
| Managed | set by your organization | rules your own files cannot override, apart from narrow security exceptions |

## Rules of thumb for each file

- **`AGENTS.md`**
  - Read by default only when no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in the working directory or above. Needs v2.1.277+.
  - Put `@AGENTS.md` inside `CLAUDE.md` so both load.
- **`CLAUDE.local.md`**
  - Nothing gitignores it for you: add it to `.gitignore`.
  - Creating one also stops the default `AGENTS.md` load.
  - A gitignored copy exists only in the worktree where you made it.
- **`settings.local.json`**
  - Claude Code keeps it out of git only when **it** writes the file. If you create it by hand, gitignore it.
- **`settings.json`**
  - It can run **hooks** and grant **permissions**, so review changes like code.
  - Allow rules wait until each user trusts the folder.
- **Hooks**
  - Live in `settings.json`. Use them to run or block something every time.
- **`.mcp.json`**
  - Each user must approve its servers before they load.
  - Keep secrets out; use `${VAR}`.
- **`commands/`**
  - Commands and skills are now one mechanism. Write new ones as skills.
- **`.worktreeinclude`**
  - Copies only files that match a pattern **and** are git-ignored.
  - Expect it to copy secrets such as `.env`.

## Three habits to carry through the whole guide

1. **Check what loaded.** `/context all` lists loaded memory files; `/memory` opens them; `/status` shows setting sources.
2. **Write checkable rules.** "Run `pytest -q` before committing", not "test your changes".
3. **Match the tool to the stakes.** Nice-to-have → instruction. Must-happen → hook. Must-never → deny rule.

> Next: **Installation**, then **101 · Basics**. The *Self-test* page at the end of Reference checks that it stuck.
