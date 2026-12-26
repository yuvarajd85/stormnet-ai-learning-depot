# Agents and subagents

**What it is for.** A **subagent** is a specialist that Claude delegates a task to. It works in **its own context window**, with its own instructions and tool list, and returns only its result to the main conversation. This keeps the main conversation clean and lets you split big jobs among specialists (reviewer, researcher, tester).

**Where and when it is used.** Claude delegates automatically when a task matches the subagent's `description`, or you ask for it by name. Built-in subagent types include `general-purpose`, `Explore` and `Plan`.

## Where to declare it

| Path | Scope |
|---|---|
| `.claude/agents/<name>.md` | this project (commit it); higher priority |
| `~/.claude/agents/<name>.md` | all your projects |
| `<plugin>/agents/<name>.md` | where the plugin is enabled |

One Markdown file = one subagent. The front matter configures it; the body is its **system prompt**. `/agents` only prints a reminder to ask Claude to create/manage subagents or edit these folders directly.

## Front matter fields

| Field | Required | Meaning |
|---|---|---|
| `name` | yes | unique id (≤256 chars). Hooks receive it as `agent_type` |
| `description` | yes | **when** Claude should delegate to it |
| `tools` | no | allow-list, e.g. `Read, Grep, Bash`. Omitted = inherits all tools available to subagents |
| `disallowedTools` | no | tools removed from the list |
| `model` | no | `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit` |
| `permissionMode` | no | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan` (ignored for plugin subagents) |
| `maxTurns` | no | stop after N agentic turns |
| `skills` | no | skills preloaded (full content) into the subagent |
| `mcpServers` | no | extra MCP servers for this subagent |
| `hooks` | no | hooks active only while it runs (ignored for plugin subagents) |
| `memory` | no | `user`, `project` or `local`: persistent memory across sessions |
| `background` | no | always run in the background |
| `effort` | no | effort level while active |
| `isolation` | no | `worktree`: run in a temporary git worktree |
| `color` | no | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan` |
| `initialPrompt` | no | auto-submitted first turn when run as the main session agent (`--agent`) |

```flow
subagent
```

## Example

`.claude/agents/code-reviewer.md`:

```markdown
---
name: code-reviewer
description: Reviews diffs for bugs and security issues. Use proactively after code changes.
tools: Read, Grep, Glob, Bash
model: sonnet
color: blue
---

You are a senior reviewer. Run `git diff`, read the changed files, and report:
1. correctness bugs  2. security issues  3. missing tests.
Be specific: file, line, fix. Do not modify files.
```

Use it: "use the code-reviewer agent on my changes", or let Claude pick it.

## Tool access and isolation

- **"Do not edit files" is only a request.** If `Bash` is in `tools`, the agent can still write (`echo > file`). To enforce read-only, drop `Bash` or add a `PreToolUse` hook.
- **Least privilege:** give a reviewer only read tools (`Read, Grep, Glob`). It cannot edit what it cannot reach.
- **Context isolation:** the subagent's reading and searching never fill your main context; you receive its summary.
- **File isolation:** `isolation: worktree` gives it its own checkout so parallel agents cannot collide.
- Hooks from your settings also run inside subagents, with `agent_id` and `agent_type` in the input.

## When to use one

| Use a subagent when... | Don't when... |
|---|---|
| the task reads a lot but the answer is short (research, audit) | the task is a quick one-file edit |
| you want a different model, tool list or permission level | you need back-and-forth with the user |
| tasks are independent and can run in parallel | steps depend heavily on each other |

Related: **`claude agents`** opens agent view, a screen for all your background sessions; **`/background`** detaches the current session; **`/tasks`** lists background work; **`/batch`** fans a large change out to one background subagent per unit, each in its own worktree. Cheat-sheet habit: *stop for approval after the plan* before fan-out.
