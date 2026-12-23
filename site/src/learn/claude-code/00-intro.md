# Introduction: how Claude Code works

Claude Code is an **agentic coding tool**. You give it a goal in plain English; it reads your project, decides which steps to take, runs tools (read files, edit files, run shell commands, call external services), looks at the results and keeps going until the goal is met or it needs you. It runs in the terminal, IDE extensions, the desktop app and the web.

The word *agentic* matters: you are not asking for one answer, you are starting a **loop**.

```flow
loop
```

*Click any node for details. Drag to pan, scroll or use the controls to zoom.*

## The loop in plain words

1. **Context is assembled.** Your prompt plus the instruction files (`CLAUDE.md`, rules), auto memory, and the *names and descriptions* of skills and agents are loaded.
2. **The model decides.** It answers or asks to use a tool (for example `Read`, `Edit`, `Bash`, or a tool from an MCP server).
3. **Guard rails run.** `PreToolUse` hooks fire, then the permission system decides allow / ask / deny from your `settings.json` rules.
4. **The tool runs** and its result goes back into context. `PostToolUse` hooks fire.
5. **Repeat** until the model stops. A `Stop` hook can still say "not done yet".

## The building blocks (what each file is for)

| Block | One-line job | Lives in |
|---|---|---|
| Instructions | Tell Claude about your project | `CLAUDE.md`, `.claude/rules/` |
| Settings | Control permissions, hooks, env, model | `.claude/settings.json` |
| Skills | Reusable workflows loaded on demand | `.claude/skills/<name>/SKILL.md` |
| Subagents | Specialists with their own context window | `.claude/agents/<name>.md` |
| Hooks | Code that always runs at a lifecycle event | `settings.json` → `hooks` |
| MCP | Connect external tools and data | `.mcp.json` |
| Memory | Notes Claude saves for itself | `~/.claude/projects/.../memory/` |
| Worktrees | Parallel sessions in separate checkouts | `--worktree`, `.worktreeinclude` |
| Plugins | Bundle all of the above to share | `.claude-plugin/plugin.json` |

**Instructions vs. hooks:** instructions *ask* Claude to behave a certain way; hooks and permissions *enforce* it. If something must always happen, use a hook or a permission rule, not a sentence in `CLAUDE.md`.

## How to use this guide

- **Start here → Installation.** Then work through the levels in order.
- **101 · Basics**: instruction files, everyday commands, writing good prompts.
- **201 · Intermediate**: settings and permissions, skills, subagents, hooks, MCP.
- **301 · Advanced**: auto memory, worktrees, plugins and marketplaces, goal-driven and parallel work.
- **Reference** has the key tables and the sample-project walkthrough.

> Every topic follows the same four questions: **what it is for**, **where and when it is used**, **where to declare it**, and **a working example**.
