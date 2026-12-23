# Claude Code Files and Folders

## Contents

- [Claude Code Files and Folders](#claude-code-files-and-folders)
  - [Contents](#contents)
  - [1. Introduction](#1-introduction)
  - [2. Folder structure](#2-folder-structure)
    - [In a project](#in-a-project)
    - [In your home directory](#in-your-home-directory)
  - [3. CLAUDE.md](#3-claudemd)
    - [Subdirectory files](#subdirectory-files)
    - [Generating one](#generating-one)
  - [4. CLAUDE.local.md](#4-claudelocalmd)
  - [5. AGENTS.md](#5-agentsmd)
    - [One source of truth for several tools](#one-source-of-truth-for-several-tools)
  - [6. settings.json](#6-settingsjson)
    - [Precedence (highest first)](#precedence-highest-first)
  - [7. settings.local.json](#7-settingslocaljson)
    - [Merge behavior](#merge-behavior)
  - [8. Rules folder](#8-rules-folder)
    - [Path-specific rules](#path-specific-rules)
  - [9. Skills](#9-skills)
    - [Invoking a skill](#invoking-a-skill)
  - [10. Commands folder](#10-commands-folder)
  - [11. Agents folder](#11-agents-folder)
  - [12. Hooks](#12-hooks)
    - [Example: format after edits](#example-format-after-edits)
  - [13. .mcp.json](#13-mcpjson)
    - [Add a project server](#add-a-project-server)
    - [Scopes](#scopes)
  - [14. Auto memory](#14-auto-memory)
  - [15. .worktreeinclude](#15-worktreeinclude)
  - [16. Quick reference](#16-quick-reference)
  - [17. Conclusion](#17-conclusion)

---

## 1. Introduction

If you're learning Claude Code, you have probably come across files such as `CLAUDE.md`, `AGENTS.md`, `settings.json`, `SKILL.md` and `.mcp.json`. This guide covers:

- What each file and folder does
- Where to create it
- When you actually need it
- The difference between project-level and personal configuration

## 2. Folder structure

Claude Code stores its configuration in two main locations:

| Location | Purpose |
|---|---|
| **Project directory** (where your application code lives) | Instructions and configuration specific to that project, including a `.claude/` folder |
| **Home directory** (`~`) | Your personal configuration, mainly under `~/.claude/` |

### In a project

- Files: `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, `.mcp.json`, `.worktreeinclude`
- Inside `.claude/`: settings files, `rules/`, `skills/`, `agents/`, `commands/`

The project `CLAUDE.md` can live **either** at the project root **or** inside `.claude/`. You only need one.

### In your home directory

- `~/.claude/` can hold your personal instructions, settings, rules, skills, agents and commands.
- `~/.claude.json` is a separate file that Claude Code manages automatically. It stores account information, MCP configurations and other application state.

This is a practical overview, not an exhaustive list, and you don't need to create all these files yourself.

## 3. CLAUDE.md

One of the most important files in Claude Code. It tells Claude about your project and how you want it to work, so it follows the same guidelines across sessions.

For a Python project, it can explain:

- The programming language and framework
- How the project is structured
- Coding conventions to follow
- How to run tests
- Which libraries and tools the project uses

For example:

```markdown
- Use Python 3.12
- Follow PEP 8
- Use type hints
- Write unit tests for new features
- Run pytest before completing any changes
```

### Subdirectory files

Claude reads the root project instructions when a session starts. You can also create a `CLAUDE.md` inside a subdirectory, such as your source directory, to give different instructions for different parts of the codebase.

Claude loads these when it works with files in that subdirectory, so they don't load at the start of every session.

### Generating one

Run `/init`. Claude analyzes your codebase and creates a starting `CLAUDE.md`, which can include build commands, test instructions and project conventions. Review it and edit as needed.

## 4. CLAUDE.local.md

Personal, project-specific instructions you don't want to share with your team, such as development preferences or local testing details. It loads alongside `CLAUDE.md`.

> **Important:** Add `CLAUDE.local.md` to `.gitignore` so it isn't committed.

| File | Use for |
|---|---|
| `CLAUDE.md` | Instructions shared with your team |
| `CLAUDE.local.md` | Your own project-specific instructions |

## 5. AGENTS.md

An instruction file that different AI coding agents can use. Claude Code also supports reading it.

- Direct `AGENTS.md` support requires Claude Code **2.1.277 or later**.
- By default, Claude Code reads `AGENTS.md` only when there is no applicable `CLAUDE.md` or `CLAUDE.local.md` in the working directory or its parent directories.
- If a project-level one does exist, Claude reads it instead and does not automatically combine it with `AGENTS.md`.
- **Exceptions:** your personal `~/.claude/CLAUDE.md`, managed instructions and the rules in `.claude/rules/` don't stop `AGENTS.md` from loading.
- To load both `CLAUDE.md` and `AGENTS.md`, change the project instructions setting in `/config`.

### One source of truth for several tools

If you use several AI coding agents, keep the shared instructions in `AGENTS.md` and import it at the top of `CLAUDE.md`:

```markdown
@AGENTS.md

# Claude-specific instructions
```

Claude reads the imported content along with your Claude-specific instructions, so you don't maintain duplicates.

## 6. settings.json

Controls Claude Code's configuration and behavior: command permissions, hooks, plugins, environment variables and other settings.

| Scope | Path |
|---|---|
| Project (shared) | `.claude/settings.json` |
| User | `~/.claude/settings.json` |

For example, the permission system can allow commands such as `npm test` and `npm run lint`. The project file is shared configuration, so you can commit it to git for the whole team.

### Precedence (highest first)

1. Managed settings
2. Command-line settings (`--settings`)
3. Project local settings
4. Shared project settings
5. User settings

A higher-priority setting overrides a lower one. A few security-related settings are special: stricter values from other sources can still apply, even over managed settings.

## 7. settings.local.json

Your personal version of the project settings, found in `.claude/`.

| File | Contains |
|---|---|
| `settings.json` | Shared project settings |
| `settings.local.json` | Your personal settings for this project |

Use it, for example, to add permissions for your own environment without changing the team's settings.

Claude Code keeps the file out of git when it creates it. **If you create it manually, add it to `.gitignore`.**

### Merge behavior

- A **single value**, such as the model, is overridden by the higher-priority setting.
- **Permission lists**, such as `permissions.allow`, are combined. Adding a local permission does not remove the team's permissions.

## 8. Rules folder

`.claude/rules/` organizes project instructions into separate Markdown files, instead of one large `CLAUDE.md`. For example:

```text
.claude/rules/
├── coding-standards.md   # coding conventions
├── testing.md            # how to write and run tests
└── api-guidelines.md     # API design standards
```

### Path-specific rules

Use the `paths` field in YAML front matter to limit a rule to certain files, for example TypeScript files in your API directory:

```markdown
---
paths:
  - "src/api/**/*.ts"
---

Rule text here.
```

- **Without `paths`:** the rule loads at the start of the session.
- **With `paths`:** the rule loads when Claude works with matching files.

## 9. Skills

Reusable instructions that teach Claude a particular task or workflow. Project skills live in `.claude/skills/`. Each has its own directory containing a `SKILL.md`, which holds the instructions and optional YAML front matter.

```text
.claude/skills/
└── code-review/
    └── SKILL.md
```

For example, instead of repeatedly asking Claude to check for bugs, identify security issues, review error handling and suggest improvements, put those instructions in a `code-review` skill.

- The `name` front matter field is optional. Without it, the folder name becomes the command name.
- Claude sees each skill's name and description at session start. The full instructions load only when the skill is used.

### Invoking a skill

- **Manually:** `/code-review`
- **Automatically:** Claude can use it when the description matches your request.

To allow manual invocation only:

```yaml
---
disable-model-invocation: true
---
```

A skill directory can also include scripts, reference files and other resources. Use skills for reusable tasks you don't want to keep explaining in your main instructions.

## 10. Commands folder

`.claude/commands/` is the older format for custom slash commands. A file such as `review.md` is invoked with `/review`.

- Custom commands have been merged into the skill system.
- Existing command files still work, so you don't need to migrate them.
- Prefer skills for new workflows, for example `.claude/skills/review/SKILL.md`, invoked with `/review`.
- The skill folder name is the command name unless the front matter specifies another.
- If a skill and a command share a name, **the skill takes precedence**.

## 11. Agents folder

`.claude/agents/` defines custom subagents. Each Markdown file is one subagent, with its name, description, instructions and other configuration set through front matter.

| Example agent | Focus |
|---|---|
| Code reviewer | Finding bugs and security issues |
| Researcher | Investigating a part of the codebase |
| Tester | Writing and running tests |

Each subagent works in its own context window and returns its results to the main conversation. This lets you split a large task among specialists.

## 12. Hooks

Hooks run commands or other actions automatically when specific events happen. For example:

- Run a formatter after Claude edits a file
- Run a validation command before a tool executes
- Send a notification when a task finishes

Hooks are configured in settings files such as `.claude/settings.json`. No separate hooks folder is needed, although you can keep hook scripts in your project and reference them from the settings file.

### Example: format after edits

Configure a `PostToolUse` hook with a matcher for the `Edit` and `Write` tools. The formatter then runs after Claude edits or writes a file.

In a real project, format only the edited file. Claude Code passes the file path to your hook as JSON input.

**Instructions vs. hooks:** instructions tell Claude what it should do. Hooks automate actions around specific events.

## 13. .mcp.json

Configures project-level MCP servers. The Model Context Protocol (MCP) is a standard way for AI applications to connect to external tools and data sources, such as databases, external services and project management tools.

### Add a project server

```bash
claude mcp add --scope project <server-name> -- <command-to-start-server>
```

`--scope project` saves the configuration to `.mcp.json`, which you can share with your team through git.

> **Security:** Claude Code asks you to review and approve a project-scoped server before first use, because it can connect Claude to external tools and services.

### Scopes

| Scope | Stored in | Availability |
|---|---|---|
| `project` | `.mcp.json` | Shared with the team |
| `local` (default) | `~/.claude.json`, under the project's path | Only you, only this project |
| `user` | `~/.claude.json` | Only you, all your projects |

Claude Code manages `~/.claude.json`, so you generally shouldn't edit it by hand.

## 14. Auto memory

Claude Code can save useful information as you work, such as project details, debugging findings and preferences.

It is stored under `~/.claude/projects/`, in the relevant project's `memory/` folder:

```text
memory/
├── MEMORY.md          # main summary
├── debugging.md
└── architecture.md
```

- At session start, Claude Code loads the first **200 lines or 25 KB** of `MEMORY.md`, whichever limit comes first.
- Other memory files are read when relevant.
- `/memory` toggles auto memory and opens memory files.

| `CLAUDE.md` | Auto memory |
|---|---|
| Instructions you write | Information Claude saves |
| Can be shared through git | Stored locally, not shared through git |

Memory for a repository can be shared across its git worktrees on the same machine. Auto memory does not replace shared project instructions.

## 15. .worktreeinclude

A git worktree lets you work on multiple branches in separate directories instead of switching branches in one.

The problem: git-ignored files, such as `.env.local`, are not present in a new worktree. `.worktreeinclude`, placed at the project root and written in `.gitignore` syntax, tells Claude Code which ignored files to copy:

```gitignore
.env.local
config/secrets.json
```

- A file is copied only if it matches a pattern here **and** is ignored by git.
- Tracked files are not duplicated.
- It applies to worktrees created with `--worktree`, subagent worktrees and parallel sessions in the Claude Code desktop app.

This is an advanced feature, mainly useful if you work with multiple branches and parallel sessions.

## 16. Quick reference

| File or folder | Use for |
|---|---|
| `CLAUDE.md` | Shared project instructions |
| `CLAUDE.local.md` | Personal project instructions |
| `AGENTS.md` | Instructions shared across AI coding agents |
| `.claude/settings.json` | Shared project settings |
| `.claude/settings.local.json` | Personal project settings |
| `.claude/rules/` | Instructions split into separate files |
| `.claude/skills/` | Reusable workflows |
| `.claude/agents/` | Custom subagent definitions |
| `.claude/commands/` | Older custom command format |
| `.mcp.json` | Shared project MCP servers |
| `.worktreeinclude` | Git-ignored files to copy into worktrees |
| `MEMORY.md` | Automatically saved learnings |

Treat this as a reference, not a checklist. Start with what you need.

## 17. Conclusion

Each file has a different job: providing instructions, controlling configuration, defining reusable workflows, creating specialized agents, connecting external tools or automating actions. Start with the basics and add configuration as your project grows.