const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./LoraCalc-D6FfENVw.js","./jsx-runtime-Wy9s6hX0.js","./LearnFlow-DBywi2TX.js","./style-B2hyY4d6.js","./index-xoWxIZb4.js","./index-B-w6vxob.css","./style-DLioOiRN.css"])))=>i.map(i=>d[i]);
import{a as e,n as t,t as n}from"./jsx-runtime-Wy9s6hX0.js";import{a as r,i,o as a,s as o}from"./index-xoWxIZb4.js";import{n as s,t as c}from"./lib-Bj3hQley.js";import l from"./es-1U6boLvN.js";var u='# Introduction: how Claude Code works\n\nClaude Code is an **agentic coding tool**. You give it a goal in plain English; it reads your project, decides which steps to take, runs tools (read files, edit files, run shell commands, call external services), looks at the results and keeps going until the goal is met or it needs you. It runs in the terminal, IDE extensions, the desktop app and the web.\n\nThe word *agentic* matters: you are not asking for one answer, you are starting a **loop**.\n\n```flow\nloop\n```\n\n*Click any node for details. Drag to pan, scroll or use the controls to zoom.*\n\n## The loop in plain words\n\n1. **Context is assembled.** Your prompt plus the instruction files (`CLAUDE.md`, rules), auto memory, and the *names and descriptions* of skills and agents are loaded.\n2. **The model decides.** It answers or asks to use a tool (for example `Read`, `Edit`, `Bash`, or a tool from an MCP server).\n3. **Guard rails run.** `PreToolUse` hooks fire, then the permission system decides allow / ask / deny from your `settings.json` rules.\n4. **The tool runs** and its result goes back into context. `PostToolUse` hooks fire.\n5. **Repeat** until the model stops. A `Stop` hook can still say "not done yet".\n\n## The building blocks (what each file is for)\n\n| Block | One-line job | Lives in |\n|---|---|---|\n| Instructions | Tell Claude about your project | `CLAUDE.md`, `.claude/rules/` |\n| Settings | Control permissions, hooks, env, model | `.claude/settings.json` |\n| Skills | Reusable workflows loaded on demand | `.claude/skills/<name>/SKILL.md` |\n| Subagents | Specialists with their own context window | `.claude/agents/<name>.md` |\n| Hooks | Code that always runs at a lifecycle event | `settings.json` → `hooks` |\n| MCP | Connect external tools and data | `.mcp.json` |\n| Memory | Notes Claude saves for itself | `~/.claude/projects/.../memory/` |\n| Worktrees | Parallel sessions in separate checkouts | `--worktree`, `.worktreeinclude` |\n| Plugins | Bundle all of the above to share | `.claude-plugin/plugin.json` |\n\n**Instructions vs. hooks:** instructions *ask* Claude to behave a certain way; hooks and permissions *enforce* it. If something must always happen, use a hook or a permission rule, not a sentence in `CLAUDE.md`.\n\n## How to use this guide\n\n- **Start here → Installation.** Then work through the levels in order.\n- **101 · Basics**: instruction files, everyday commands, writing good prompts.\n- **201 · Intermediate**: settings and permissions, skills, subagents, hooks, MCP.\n- **301 · Advanced**: auto memory, worktrees, plugins and marketplaces, goal-driven and parallel work.\n- **Reference** has the key tables and the sample-project walkthrough.\n\n> Every topic follows the same four questions: **what it is for**, **where and when it is used**, **where to declare it**, and **a working example**.\n',d=`# Installation (step by step)

> **Recommended by Anthropic:** the *native installer*. The npm package installs the **same native binary**, so both work. This page uses npm as the main path because you asked for it, and shows the native installer as the fallback at the end.

**You will need:** a terminal (Terminal on macOS, any shell on Linux, PowerShell on Windows), an internet connection, and a Claude account (see step 5). Supported systems: macOS 13+, Windows 10 1809+, Ubuntu 20.04+, Debian 10+, Alpine 3.19+; 4 GB RAM.

## Step 1: Check for Node.js and npm

\`\`\`bash
node --version
npm --version
\`\`\`

The npm package requires **Node.js 18 or later**. On an older Node, npm prints an \`EBADENGINE\` warning and still installs, but treat it as a sign to upgrade.

> **Check the npm version too.** If \`npm --version\` starts with \`12\`, read *Troubleshooting → npm 12* below **before** installing.

## Step 2: Install (or upgrade) Node.js if needed

Install the current **LTS** (long-term support) release. Pick your system:

### macOS

Easiest: download the **LTS** installer from <https://nodejs.org> and run it. Or use nvm (a Node version manager):

\`\`\`bash
# 1. Get the current install command from https://github.com/nvm-sh/nvm (copy it from the README, it contains the latest version number)
# 2. Open a NEW terminal window, then:
nvm install --lts
nvm use --lts
\`\`\`

### Linux

Same as macOS: use your distribution's instructions on <https://nodejs.org/en/download>, or nvm:

\`\`\`bash
# After installing nvm from its README, in a new shell:
nvm install --lts
nvm use --lts
\`\`\`

### Windows

Download the **LTS** installer from <https://nodejs.org>, or in PowerShell (winget package id not verified against Anthropic docs):

\`\`\`powershell
winget install OpenJS.NodeJS.LTS
\`\`\`

Close and re-open the terminal, then verify again:

\`\`\`bash
node --version   # should print v18 or higher
npm --version
\`\`\`

## Step 3: Install Claude Code

\`\`\`bash
npm install -g @anthropic-ai/claude-code@latest
\`\`\`

- \`-g\` installs it globally so the \`claude\` command works anywhere.
- To upgrade later run the same command. Avoid \`npm update -g\`: it respects the old version range and may not reach the newest release.
- **Never use \`sudo npm install\`.** Claude Code updates itself without \`sudo\`, so an install that needed it cannot auto-update.

## Step 4: Verify

\`\`\`bash
claude --version
claude doctor
\`\`\`

\`claude --version\` prints a version number. \`claude doctor\` checks your installation and lists fixes (for example, if auto-update cannot run).

## Step 5: Authenticate

\`\`\`bash
cd your-project-folder
claude
\`\`\`

Claude Code opens a browser to log in. You need **one** of:

- a claude.ai **Pro, Max, Ultra, Team or Enterprise** plan (the free claude.ai plan does *not* include Claude Code), or
- a **Claude Console** account, or
- a supported cloud provider (Amazon Bedrock, Google Cloud, Microsoft Foundry).

If the \`ANTHROPIC_API_KEY\` environment variable is set and you approve it when asked, the login prompt is skipped.

## Troubleshooting

### \`claude: command not found\` / \`'claude' is not recognized\`

The folder that holds \`claude\` is not on your **PATH**. Open a **new** terminal first. If it persists, run \`npm config get prefix\` and make sure \`<prefix>/bin\` (macOS/Linux) or \`<prefix>\` (Windows) is on your PATH. The official page [Troubleshoot installation](https://code.claude.com/docs/en/troubleshoot-install) has a "Verify your PATH" section per shell.

### \`EACCES: permission denied\`

npm cannot write to its global folder. **Do not run with \`sudo\`.** Two safe options:

\`\`\`bash
# Option A (standard npm practice, not from the Claude docs): give npm a folder you own
mkdir -p ~/.npm-global
npm config set prefix ~/.npm-global
# then add ~/.npm-global/bin to PATH in ~/.zshrc or ~/.bashrc, open a new terminal, and re-run step 3
\`\`\`

\`\`\`bash
# Option B (Anthropic's recommended route): switch to the native installer (see below)
\`\`\`

### npm 12: \`Error: claude native binary not installed.\`

npm 12 and later skip install scripts by default, so the postinstall step that puts the binary in place does not run. Either switch to the native installer, or allow the step:

\`\`\`bash
npm --version                       # if 12.0.x, first: npm install -g npm@latest
npm config get allow-scripts        # note anything already listed; the next command REPLACES the value
npm config set "allow-scripts=@anthropic-ai/claude-code" --location=user
npm install -g @anthropic-ai/claude-code@latest
\`\`\`

### Auto-update fails

Run \`claude doctor\` and follow its suggestions, or run \`claude update\` from your shell.

## The native installer (Anthropic's recommended method)

\`\`\`bash
# macOS, Linux, WSL
curl -fsSL https://claude.ai/install.sh | bash
\`\`\`

\`\`\`powershell
# Windows PowerShell
irm https://claude.ai/install.ps1 | iex
\`\`\`

\`\`\`batch
:: Windows CMD
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
\`\`\`

It needs no Node.js at all and updates itself. If you switch from npm, uninstall the old package: \`npm uninstall -g @anthropic-ai/claude-code\`.

## Your first session

\`\`\`bash
cd my-project
claude
> /init
> explain the structure of this project
\`\`\`

\`/init\` writes a starter \`CLAUDE.md\` (next page).
`,f='# Big picture: files, scopes, and what is enforced\n\nRead this once before the 101 level. Every later page slots into the map below.\n\n## Your learning path\n\n```flow\nlearnpath\n```\n\n*Click a node. Each step adds one concept on top of the last.*\n\n## The core model\n\n- Some files only **persuade** the model. Others are **enforced** by the Claude Code client.\n- Anything that must never fail goes in the enforced group.\n\n```flow\nenforce\n```\n\n| Need | Use | Loads or runs | Enforced? |\n|---|---|---|---|\n| Facts true in every session | `CLAUDE.md` | session start | No |\n| Conventions for some paths | `rules/` with `paths:` | when a matching file is read, written or edited | No |\n| A repeatable procedure | `skills/<name>/SKILL.md` | when invoked or matched to the task | No |\n| Isolated side work | `agents/*.md` | when delegated, in its own context | Tool limits only |\n| Block or allow a tool call | `permissions` in `settings.json` | each tool call | **Yes** |\n| Run a check every time | `hooks` in `settings.json` | lifecycle events | **Yes** |\n\n## Every file, by scope\n\n### Project files (in the repo)\n\n| File or folder | Location | Commit? | Purpose | Loads or runs |\n|---|---|---|---|---|\n| `CLAUDE.md` | root or `.claude/` | yes | shared project instructions | session start |\n| `src/CLAUDE.md` | any subdirectory | yes | instructions for that part only | when Claude works there |\n| `CLAUDE.local.md` | project root | **no** (gitignore it) | personal project instructions | session start |\n| `AGENTS.md` | project root | yes | instructions shared with other coding agents | only if no CLAUDE file applies, or via `@AGENTS.md` |\n| `.claude/settings.json` | `.claude/` | yes | shared permissions, hooks, plugins | session start |\n| `.claude/settings.local.json` | `.claude/` | **no** (gitignore it) | personal project settings | session start |\n| `.claude/rules/` | `.claude/` | yes | organized instructions, optionally path-scoped | start, or on matching files |\n| `.claude/skills/` | `.claude/` | yes | reusable workflows | on invoke or match |\n| `.claude/agents/` | `.claude/` | yes | custom subagent definitions | on delegation |\n| `.claude/commands/` | `.claude/` | yes | older skill format, still works | on invoke |\n| `.claude/output-styles/` | `.claude/` | yes | response style definitions | when selected |\n| `.claude/workflows/` | `.claude/` | yes | workflow definitions | when run |\n| `.claude/agent-memory/` | `.claude/` | your call | persistent memory for subagents | by the subagent |\n| `.mcp.json` | project root | yes | shared MCP servers | session start, after approval |\n| `.worktreeinclude` | project root | yes | ignored files to copy into worktrees | at worktree creation |\n\n### Personal and organization scopes\n\n| Scope | Where | Holds |\n|---|---|---|\n| User | `~/.claude/` | your own `CLAUDE.md`, `settings.json`, `skills/`, `agents/`, `rules/` |\n| User MCP | `~/.claude.json` | personal MCP servers (managed by Claude Code) |\n| Auto memory | `~/.claude/projects/<project>/memory/` | notes Claude writes itself; local, never shared |\n| Managed | set by your organization | rules your own files cannot override, apart from narrow security exceptions |\n\n## Rules of thumb for each file\n\n- **`AGENTS.md`**\n  - Read by default only when no `CLAUDE.md`, `.claude/CLAUDE.md` or `CLAUDE.local.md` exists in the working directory or above. Needs v2.1.277+.\n  - Put `@AGENTS.md` inside `CLAUDE.md` so both load.\n- **`CLAUDE.local.md`**\n  - Nothing gitignores it for you: add it to `.gitignore`.\n  - Creating one also stops the default `AGENTS.md` load.\n  - A gitignored copy exists only in the worktree where you made it.\n- **`settings.local.json`**\n  - Claude Code keeps it out of git only when **it** writes the file. If you create it by hand, gitignore it.\n- **`settings.json`**\n  - It can run **hooks** and grant **permissions**, so review changes like code.\n  - Allow rules wait until each user trusts the folder.\n- **Hooks**\n  - Live in `settings.json`. Use them to run or block something every time.\n- **`.mcp.json`**\n  - Each user must approve its servers before they load.\n  - Keep secrets out; use `${VAR}`.\n- **`commands/`**\n  - Commands and skills are now one mechanism. Write new ones as skills.\n- **`.worktreeinclude`**\n  - Copies only files that match a pattern **and** are git-ignored.\n  - Expect it to copy secrets such as `.env`.\n\n## Three habits to carry through the whole guide\n\n1. **Check what loaded.** `/context all` lists loaded memory files; `/memory` opens them; `/status` shows setting sources.\n2. **Write checkable rules.** "Run `pytest -q` before committing", not "test your changes".\n3. **Match the tool to the stakes.** Nice-to-have → instruction. Must-happen → hook. Must-never → deny rule.\n\n> Next: **Installation**, then **101 · Basics**. The *Self-test* page at the end of Reference checks that it stuck.\n',p='# CLAUDE.md, CLAUDE.local.md, AGENTS.md and rules\n\nThese files are plain Markdown. Claude reads them at the start of a session so it follows the same guidance every time.\n\n> **Schema:** there is **no reserved syntax** and no required front matter in `CLAUDE.md`, `CLAUDE.local.md` or `AGENTS.md`. Write normal Markdown. Only two features are special: `@path` imports, and (for rule files) a `paths` front-matter field.\n\n```flow\nfiles\n```\n\n## CLAUDE.md\n\n**What it is for.** Persistent project instructions: language and framework, structure, coding conventions, how to build and test, tools in use. It is the single most important config file.\n\n**Where and when it is used.** Loaded at the start of every session. Files in directories *above* the working directory load at launch; `CLAUDE.md` files in *subdirectories* load on demand, when Claude works with files there.\n\n**Where to declare it.**\n\n| Scope | Path | Shared |\n|---|---|---|\n| Managed (IT) | macOS `/Library/Application Support/ClaudeCode/CLAUDE.md`, Linux `/etc/claude-code/CLAUDE.md`, Windows `C:\\Program Files\\ClaudeCode\\CLAUDE.md` | whole organization |\n| User | `~/.claude/CLAUDE.md` | only you, all projects |\n| Project | `./CLAUDE.md` **or** `./.claude/CLAUDE.md` (one is enough) | team, via git |\n| Subdirectory | `./src/CLAUDE.md` | team, loads when working there |\n\n**Tips.** Aim for **under 200 lines** per file; longer files cost context and reduce how well Claude follows them. Move topic-specific or path-specific material into rules. Run `/init` to generate a first draft from your codebase, then edit it. Run `/context all` in a new session to confirm which memory files loaded.\n\n**Imports.** `@path/to/file` pulls another file in (relative to the file containing the import, up to four hops deep). Imports inside code spans and fenced blocks are ignored, so write `` `@README.md` `` to mention a path without importing it.\n\n**Example** (`CLAUDE.md`):\n\n```markdown\n# Orders API\n\n- Python 3.12, FastAPI, SQLAlchemy 2\n- Follow PEP 8, use type hints\n- Run `pytest -q` before saying a task is done\n- Never edit files in `migrations/` by hand; run `alembic revision --autogenerate`\n\nSee @README.md for the overview and @docs/architecture.md for module layout.\n```\n\n## CLAUDE.local.md\n\n**What it is for.** *Your* project-specific preferences that the team should not see: sandbox URLs, local test data, personal shortcuts.\n\n**Where and when.** Project root, `./CLAUDE.local.md`. Loads alongside `CLAUDE.md`, every session.\n\n**Declare it.** Create the file, then **add it to `.gitignore`**:\n\n```bash\necho "CLAUDE.local.md" >> .gitignore\n```\n\n> In multiple git worktrees a gitignored `CLAUDE.local.md` exists only in the worktree where you made it. To share personal instructions across worktrees, keep the file in your home directory and import it from the project file, for example `@~/.claude/my-project-instructions.md`.\n\n**Example:**\n\n```markdown\n- My dev database is at postgresql://localhost:5433/orders_dev\n- Prefer `pytest -x -q` while iterating\n```\n\n## AGENTS.md\n\n**What it is for.** A cross-tool instruction file used by several AI coding agents. Claude Code can read it so a repo already set up for other tools works without changes.\n\n**Rules (requires Claude Code v2.1.277 or later):**\n\n| Your repository has | Claude reads |\n|---|---|\n| `AGENTS.md`, and no `CLAUDE.md`/`CLAUDE.local.md` in the working directory or above | `AGENTS.md` |\n| `AGENTS.md` **and** a `CLAUDE.md`/`CLAUDE.local.md` | `CLAUDE.md` files **only** |\n| `CLAUDE.md` that imports `AGENTS.md` | `CLAUDE.md`, with `AGENTS.md` included via the import |\n\n`~/.claude/CLAUDE.md`, managed `CLAUDE.md` and `.claude/rules/` files do *not* count as a project `CLAUDE.md`; they load alongside `AGENTS.md`. To change the default (for example, always read both), use the **Project instructions** setting in `/config`. Before v2.1.281, some sessions (such as Amazon Bedrock, or with telemetry disabled) could not load `AGENTS.md`: import it from `CLAUDE.md` there.\n\n```flow\nagentsmd\n```\n\n**Try it:** add only `AGENTS.md` and run `/context all`. Add `CLAUDE.local.md` and run it again: `AGENTS.md` disappears.\n\n**One source of truth for many tools** (`CLAUDE.md`):\n\n```markdown\n@AGENTS.md\n\n# Claude-specific\n- Use plan mode for changes that touch more than 3 files.\n```\n\n## Rules: `.claude/rules/`\n\n**What it is for.** Split a large `CLAUDE.md` into topic files, and make some rules apply **only to certain files**.\n\n**Where and when.** `.claude/rules/*.md` (project) or `~/.claude/rules/*.md` (personal). A rule **without** `paths` loads at session start. A rule **with** `paths` loads when Claude works on a matching file.\n\n**Syntax.** The only reserved key is `paths`, a list of globs, in YAML front matter:\n\n```markdown\n---\npaths:\n  - "src/api/**/*.ts"\n---\n\n# API rules\n- Validate every request body with zod.\n- Return `{ error: string }` on failure.\n```\n\n```flow\nrules\n```\n\n- No `paths` → loads at **session start**.\n- With `paths` → loads when Claude **reads, writes or edits** a matching file, e.g. `src/api/users.ts`.\n- A shell edit such as `sed -i` does **not** trigger it. Do not rely on a path rule for edits made through `Bash`.\n\nTypical layout:\n\n```text\n.claude/rules/\n├── coding-standards.md\n├── testing.md\n└── api-guidelines.md     # has the paths: front matter above\n```\n\n## How the files combine\n\n- Files from the working directory **and above** are **concatenated**, not overridden. More files means more text for Claude to weigh.\n- Subdirectory files (`src/CLAUDE.md`) load when Claude touches files there.\n- `@path` imports tidy a big file but **save no context**: the imported file loads with its parent. Maximum depth is four hops.\n- Target **under 200 lines** per `CLAUDE.md`.\n- Write **checkable** rules:\n\n| Vague | Checkable |\n|---|---|\n| "Test your changes" | "Run `pytest -q` before committing" |\n| "Keep code clean" | "Run `ruff check .` and fix every warning" |\n| "Be careful with the DB" | "Never edit `migrations/` by hand; run `alembic revision --autogenerate`" |\n\n- Debug with `/context all` (what loaded) and `/memory` (open the files).\n\nExample `CLAUDE.md` combining the pieces:\n\n```markdown\n@AGENTS.md\n\n## Commands\n- Test: `pytest -q`\n- Lint: `ruff check .`\n```\n\n## Which one do I use?\n\n| I want to... | Use |\n|---|---|\n| Share project guidance with the team | `CLAUDE.md` |\n| Keep my own project notes private | `CLAUDE.local.md` (gitignored) |\n| Support several AI tools from one file | `AGENTS.md` + `@AGENTS.md` import |\n| Keep instructions organized / path-specific | `.claude/rules/` |\n| Guarantee something happens | a **hook** or a **permission rule**, not an instruction |\n',m='# Everyday commands and workflow\n\nThe 101 loop is **Understand → Plan → Verify**. These are the commands and habits that go with each step. (Full command table: *Reference → Slash commands*.)\n\n## Understand\n\n| You type | What it does |\n|---|---|\n| `@src/app.py` | Points Claude at a specific file in your prompt |\n| `/init` | Drafts a starter `CLAUDE.md` for the project |\n| `/context` | Shows what is filling the context window (`/context all` also lists loaded memory files) |\n| `/clear` | Starts a fresh conversation with empty context. Use it between unrelated tasks, like opening a new ticket |\n| `/compact [focus]` | Summarizes the conversation to free space while continuing the same session |\n\n**Where and when.** Type them at the `>` prompt inside a running `claude` session. They are built-in commands, so there is nothing to declare.\n\n## Plan\n\n- **`Shift+Tab`** cycles the permission mode. One of the modes is **plan mode**, where Claude analyses and proposes a plan instead of editing.\n- **`/plan [description]`** has Claude write a plan before starting work.\n- **`/model`** and **`/effort`** pick the model and the effort level (`low` to `xhigh`, `max`, or `auto`). Set them at the start of a task. On the 5.5 models the default effort is `medium`.\n- Claude can interview you with its `AskUserQuestion` tool when your request is ambiguous. Ask it to: "ask me questions before you start".\n\n## Verify\n\n- **Test first:** ask for a failing test, then for the code that makes it pass.\n- **Show the output:** have Claude run the command and read the real output rather than claim success.\n- **`/code-review`:** a bundled skill that reviews your current diff before a human does.\n- **`/rewind`:** go back a step: restore the conversation and/or code to an earlier point (aliases `/checkpoint`, `/undo`).\n\n## Example session\n\n```text\n$ claude\n> /init\n> @src/orders/service.py add a refund method. Ask me what you need to know first.\n  (answer Claude\'s questions)\n> /plan\n> write a failing test for refunds in tests/test_refunds.py, then implement until it passes\n> /code-review\n> /clear\n```\n\n## Prompt habits that pay off\n\n1. One task per session; `/clear` between tasks.\n2. Name the files (`@file`).\n3. Say how success is checked ("run `pytest -q`").\n4. If a session gets long, `/compact` with a focus: `/compact keep the refund design decisions`.\n',h=`# Prompting with RICE

**RICE** is a simple checklist for a prompt: **R**ole, **I**nstruction, **C**ontext, **E**xample. It is a *useful structure*, not a guarantee: a well-structured prompt raises the odds of a good answer, but you still need to verify the result (run the tests, read the diff).

| Letter | Meaning | Ask yourself |
|---|---|---|
| **R**ole | Who Claude should act as | "Reviewer? Test writer? Migration engineer?" |
| **I**nstruction | The exact task and its limits | "What counts as done? What must not change?" |
| **C**ontext | Files, constraints, background | "Which files? Which versions? What did I already try?" |
| **E**xample | A sample of the desired output | "What would a good result look like?" |

## Weak prompt

\`\`\`text
fix the tests
\`\`\`

Which tests? What is failing? May Claude change the tests, or only the code? Claude has to guess.

## Improved prompt (RICE)

\`\`\`text
Role: You are a careful Python backend engineer.

Instruction: Make tests/test_refunds.py pass. Change only src/orders/refunds.py.
Do not edit any test. Run \`pytest -q tests/test_refunds.py\` and show me the final output.

Context: The failure is "KeyError: currency" in refund_total(). Orders are stored as
dicts (see @src/orders/models.py). We support EUR and USD only.

Example: A refund of order {"total": 10.0, "currency": "EUR"} should return
{"refund": 10.0, "currency": "EUR"}.
\`\`\`

## Where RICE lives in Claude Code

- **Role** often belongs in a [subagent](#/learn/claude-code/22-agents) or skill (the system prompt of a reviewer agent), so you don't repeat it.
- **Context** that is true for every task belongs in \`CLAUDE.md\`; use \`@file\` for the rest.
- **Instruction** with a *verifiable end state* is what \`/goal\` is built for (see 301).
- **Example** can be a file in a skill folder (\`examples/\`) that \`SKILL.md\` references.

## Common mistakes

- Putting a rule the model must obey in prose only: use a hook or permission rule instead.
- Asking for several unrelated things in one prompt: split them across sessions.
- No success check: always say how to prove it works.
`,g='# settings.json, settings.local.json, permissions and precedence\n\n**What it is for.** `settings.json` is where Claude Code\'s *behavior* is configured: which tools it may run without asking (permissions), hooks, environment variables, the default model, enabled plugins and more. Unlike `CLAUDE.md`, these are **enforced by Claude Code**, not suggestions to the model.\n\n**Where and when.** Read at startup and re-read when files change. Settings from several files are combined using the precedence rules below.\n\n## Where to declare it\n\n| Scope | File | Affects | Commit to git? |\n|---|---|---|---|\n| User | `~/.claude/settings.json` | you, every project | no |\n| Shared project | `.claude/settings.json` | everyone in the project | **yes** |\n| Project local | `.claude/settings.local.json` | you, this project only | no. Claude Code keeps it out of git when *it* creates the file; if you create it by hand, add it to `.gitignore` |\n| Managed | `managed-settings.json` / MDM / server-managed | your whole organization | n/a, deployed by admins |\n\n## Precedence (highest first)\n\n1. **Managed settings**: nothing below can override them (a few security keys are special: a *stricter* value from a lower level can still apply).\n2. **Command line**: `--settings <file-or-json>`, one session only.\n3. **Project local**: `.claude/settings.local.json`\n4. **Shared project**: `.claude/settings.json`\n5. **User**: `~/.claude/settings.json`\n\nA single value such as `model` is taken from the highest level that sets it. **Lists are merged, not replaced**: `permissions.allow` from all files combine, so adding a local permission never removes the team\'s. (Model-related keys such as `fallbackModel` and `modelPicker` have their own rules.) Environment variables are not a level in this stack; for pairs like `ANTHROPIC_MODEL` and `model` the docs decide per pair.\n\n```flow\nprecedence\n```\n\n## How merging really works\n\n- **Single values** (like `model`): the highest level that sets it wins.\n- **Lists** (like `permissions.allow`): **merged** across all files. A local file cannot remove a team allow rule by listing fewer.\n- **Deny wins**: if any level denies a command, it is blocked, even if another level allows it.\n- **Trust gate**: allow rules in a committed `.claude/settings.json` apply only after each user **trusts the folder**. A new teammate may still see prompts.\n- **Review `settings.json` like code**: it can run hooks and grant permissions.\n\n## Permissions\n\n`permissions` holds three rule lists, evaluated as **deny → ask → allow**:\n\n```json\n{\n  "permissions": {\n    "allow": ["Bash(npm run test *)", "Bash(npm run lint)", "Read(./src/**)"],\n    "ask":   ["Bash(git push *)"],\n    "deny":  ["Read(./.env)", "Read(./secrets/**)"],\n    "defaultMode": "default"\n  }\n}\n```\n\n```flow\npermissions\n```\n\nRule format is `Tool` or `Tool(specifier)`. Examples: `Bash(npm run build)` matches exactly that command; `Read(./.env)` matches reading `.env`. `defaultMode` accepts the permission modes (`default`, `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`).\n\nUse `/permissions` to view and edit rules interactively.\n\n## Example: a shared project file\n\n`.claude/settings.json`:\n\n```json\n{\n  "$schema": "https://json.schemastore.org/claude-code-settings.json",\n  "permissions": {\n    "allow": ["Bash(npm test)", "Bash(npm run lint)"],\n    "deny": ["Read(./.env)"]\n  },\n  "env": { "NODE_ENV": "development" },\n  "hooks": {\n    "PostToolUse": [\n      { "matcher": "Edit|Write",\n        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" }] }\n    ]\n  }\n}\n```\n\n`.claude/settings.local.json` (yours only: adds to, never replaces, the team\'s allow list):\n\n```json\n{\n  "permissions": { "allow": ["Bash(docker compose up *)"] }\n}\n```\n\n> The `$schema` line gives editor autocomplete and validation.\n\n## Common keys (see Reference → Keys for the table)\n\n`permissions`, `env`, `hooks`, `model`, `effortLevel`, `enabledPlugins`, `extraKnownMarketplaces`, `autoMemoryEnabled`, `claudeMdExcludes`, `disableAllHooks`, `statusLine`, `worktree`, `disableBundledSkills`, `skillOverrides`.\n\n## Check what loaded\n\nRun `/status` (the *Setting sources* line) and `/config` to inspect and change settings. Run `/doctor` for a setup checkup.\n',ee='# Skills and commands\n\n**What a skill is for.** A reusable workflow or body of knowledge you do not want to re-explain every time ("review code", "write a release note", "deploy"). Claude sees only each skill\'s **name and description** at session start; the full `SKILL.md` loads **only when the skill is used**. That keeps context small.\n\n**Where and when it is used.** Two ways to trigger:\n\n- **You:** type `/skill-name` (for example `/code-review`).\n- **Claude:** automatically, when your request matches the skill\'s `description`.\n\n## Where to declare it\n\n| Scope | Path | Loads in |\n|---|---|---|\n| Enterprise | managed settings directory | all users where deployed |\n| Personal | `~/.claude/skills/<name>/SKILL.md` | all your projects |\n| Project | `.claude/skills/<name>/SKILL.md` | this repo (commit it) |\n| Nested | `<subdir>/.claude/skills/<name>/SKILL.md` | sessions in/below that folder |\n| Plugin | `<plugin>/skills/<name>/SKILL.md` | where enabled, as `/plugin-name:skill-name` |\n\n```flow\nskillload\n```\n\nA skill is a **folder**: `SKILL.md` plus any scripts, reference files and examples.\n\n```text\n.claude/skills/release-notes/\n├── SKILL.md\n├── scripts/collect-commits.sh\n└── templates/notes.md\n```\n\n## `SKILL.md` front matter (all fields optional; `description` recommended)\n\n`name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context` (`fork`), `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility`. Full table in *Reference → Keys*. Unknown field names are silently ignored, so spelling matters.\n\n- `name` defaults to the folder name, which becomes the command name.\n- `disable-model-invocation: true` → only you can run it (good for risky actions like deploy).\n- `user-invocable: false` → only Claude uses it (background knowledge).\n\n## Example\n\n`.claude/skills/code-review/SKILL.md`:\n\n```markdown\n---\ndescription: Review the current diff for bugs, security issues and weak error handling\ndisable-model-invocation: true\nallowed-tools: Read Grep Bash(git diff *)\n---\n\n## Current changes\n!`git diff HEAD`\n\n## Instructions\n1. List correctness bugs first, with file and line.\n2. Then security issues, then error handling.\n3. Suggest the smallest fix for each. Do not edit files.\n```\n\nThe `` !`git diff HEAD` `` line is **dynamic context injection**: Claude Code runs the command and puts its output into the skill *before* Claude sees it. Run it with `/code-review`.\n\n## Commands folder (older format)\n\n`.claude/commands/review.md` still works and is invoked as `/review`. Custom commands were **merged into skills**: prefer `.claude/skills/review/SKILL.md`. Command files support the same front matter except `name` and `paths`. **If a skill and a command share a name, the skill wins.** You do not need to migrate old commands.\n\n## Deep dive: why deterministic scripts matter\n\nInstructions in prose are interpreted by a model each time, so results can vary. A **script** inside the skill folder does the same thing every run.\n\n| | Prose instructions | Bundled script |\n|---|---|---|\n| Repeatable | approximately | yes |\n| Testable | hard | run it, assert the output |\n| Token use | model reasons through every step | model calls the script and reads a short result |\n| Best for | judgement, review, writing | counting, parsing, formatting, API calls, file conversion |\n\n**Pattern:** let the script do the mechanical work; let Claude do the judgement.\n\n```markdown\n---\ndescription: Summarize test failures\n---\nRun `${CLAUDE_SKILL_DIR}/scripts/failures.sh` and explain the top 3 causes.\n```\n\n(`${CLAUDE_SKILL_DIR}` expands to the folder containing `SKILL.md`. For plugin skills it is the skill\'s subfolder, not the plugin root.)\n\n**When plain instructions are enough:** the task is judgement-based, short, changes often, or has no mechanical step. Do not add a script just to have one.\n\n## Measure whether a skill helps\n\nThe 301 cheat sheet\'s habits: compare against a **no-skill baseline**, change **one thing** at a time, read the failures (and check the judge too). `claude plugin eval` does this for skills shipped in a plugin, repeating each run with no plugin loaded. `skill-creator` can also run evals.\n',te='# Agents and subagents\n\n**What it is for.** A **subagent** is a specialist that Claude delegates a task to. It works in **its own context window**, with its own instructions and tool list, and returns only its result to the main conversation. This keeps the main conversation clean and lets you split big jobs among specialists (reviewer, researcher, tester).\n\n**Where and when it is used.** Claude delegates automatically when a task matches the subagent\'s `description`, or you ask for it by name. Built-in subagent types include `general-purpose`, `Explore` and `Plan`.\n\n## Where to declare it\n\n| Path | Scope |\n|---|---|\n| `.claude/agents/<name>.md` | this project (commit it); higher priority |\n| `~/.claude/agents/<name>.md` | all your projects |\n| `<plugin>/agents/<name>.md` | where the plugin is enabled |\n\nOne Markdown file = one subagent. The front matter configures it; the body is its **system prompt**. `/agents` only prints a reminder to ask Claude to create/manage subagents or edit these folders directly.\n\n## Front matter fields\n\n| Field | Required | Meaning |\n|---|---|---|\n| `name` | yes | unique id (≤256 chars). Hooks receive it as `agent_type` |\n| `description` | yes | **when** Claude should delegate to it |\n| `tools` | no | allow-list, e.g. `Read, Grep, Bash`. Omitted = inherits all tools available to subagents |\n| `disallowedTools` | no | tools removed from the list |\n| `model` | no | `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit` |\n| `permissionMode` | no | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan` (ignored for plugin subagents) |\n| `maxTurns` | no | stop after N agentic turns |\n| `skills` | no | skills preloaded (full content) into the subagent |\n| `mcpServers` | no | extra MCP servers for this subagent |\n| `hooks` | no | hooks active only while it runs (ignored for plugin subagents) |\n| `memory` | no | `user`, `project` or `local`: persistent memory across sessions |\n| `background` | no | always run in the background |\n| `effort` | no | effort level while active |\n| `isolation` | no | `worktree`: run in a temporary git worktree |\n| `color` | no | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan` |\n| `initialPrompt` | no | auto-submitted first turn when run as the main session agent (`--agent`) |\n\n```flow\nsubagent\n```\n\n## Example\n\n`.claude/agents/code-reviewer.md`:\n\n```markdown\n---\nname: code-reviewer\ndescription: Reviews diffs for bugs and security issues. Use proactively after code changes.\ntools: Read, Grep, Glob, Bash\nmodel: sonnet\ncolor: blue\n---\n\nYou are a senior reviewer. Run `git diff`, read the changed files, and report:\n1. correctness bugs  2. security issues  3. missing tests.\nBe specific: file, line, fix. Do not modify files.\n```\n\nUse it: "use the code-reviewer agent on my changes", or let Claude pick it.\n\n## Tool access and isolation\n\n- **"Do not edit files" is only a request.** If `Bash` is in `tools`, the agent can still write (`echo > file`). To enforce read-only, drop `Bash` or add a `PreToolUse` hook.\n- **Least privilege:** give a reviewer only read tools (`Read, Grep, Glob`). It cannot edit what it cannot reach.\n- **Context isolation:** the subagent\'s reading and searching never fill your main context; you receive its summary.\n- **File isolation:** `isolation: worktree` gives it its own checkout so parallel agents cannot collide.\n- Hooks from your settings also run inside subagents, with `agent_id` and `agent_type` in the input.\n\n## When to use one\n\n| Use a subagent when... | Don\'t when... |\n|---|---|\n| the task reads a lot but the answer is short (research, audit) | the task is a quick one-file edit |\n| you want a different model, tool list or permission level | you need back-and-forth with the user |\n| tasks are independent and can run in parallel | steps depend heavily on each other |\n\nRelated: **`claude agents`** opens agent view, a screen for all your background sessions; **`/background`** detaches the current session; **`/tasks`** lists background work; **`/batch`** fans a large change out to one background subagent per unit, each in its own worktree. Cheat-sheet habit: *stop for approval after the plan* before fan-out.\n',_='# Hooks (deep dive)\n\n**What it is for.** Hooks run *your* code automatically at specific points in Claude Code\'s lifecycle: format after an edit, block a dangerous command, notify when done, check that tests pass before Claude stops. They are **deterministic**: unlike an instruction in `CLAUDE.md`, they always run.\n\n**Where and when.** Configured in JSON under the `hooks` key. There is **no hooks folder**; keep your scripts anywhere (commonly `.claude/hooks/`) and reference them.\n\n## Where to declare it\n\n| Location | Scope | Shareable |\n|---|---|---|\n| `~/.claude/settings.json` | all your projects | no |\n| `.claude/settings.json` | one project | yes (commit) |\n| `.claude/settings.local.json` | one project | no |\n| managed policy settings | organization | admin-controlled |\n| plugin `hooks/hooks.json` | while plugin enabled | with the plugin |\n| skill or subagent front matter | while that skill/agent is active | with the file |\n\nHook entries **merge** across levels. Use `/hooks` to view them.\n\n## Three levels of nesting\n\n```json\n{\n  "hooks": {\n    "PreToolUse": [                          // 1. EVENT\n      {\n        "matcher": "Bash",                   // 2. MATCHER GROUP (filter)\n        "hooks": [                           // 3. HANDLER(S)\n          {\n            "type": "command",\n            "if": "Bash(rm *)",\n            "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh"\n          }\n        ]\n      }\n    ]\n  }\n}\n```\n\n(Remove the `//` comments in real JSON.)\n\n## Events and when each fires\n\n```flow\nhooks\n```\n\n| Cadence | Event | Fires |\n|---|---|---|\n| Session | `SessionStart` | session begins/resumes |\n| | `SessionEnd` | session ends |\n| | `Setup` | `--init-only`, or `--init`/`--maintenance` with `-p` |\n| Turn | `UserPromptSubmit` | prompt submitted, before Claude processes it |\n| | `UserPromptExpansion` | a typed command expands into a prompt |\n| | `Stop` | Claude finishes responding |\n| | `StopFailure` | turn ended by an API error |\n| | `Interrupt` | an interrupt ends the turn |\n| Tool loop | `PreToolUse` | before a tool runs; **can block** |\n| | `PermissionRequest` | a call needs a permission decision |\n| | `PermissionDenied` | auto mode denied a call |\n| | `PostToolUse` | after a tool succeeds |\n| | `PostToolUseFailure` | after a tool fails |\n| | `PostToolBatch` | after a parallel batch resolves |\n| Agents/tasks | `SubagentStart`, `SubagentStop` | subagent spawned / finished |\n| | `TaskCreated`, `TaskCompleted`, `TeammateIdle` | task and agent-team events |\n| Context | `PreCompact`, `PostCompact` | around compaction |\n| | `InstructionsLoaded` | a CLAUDE.md or rule file loads |\n| Environment | `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged` | config / cwd / dir / watched file changes |\n| | `WorktreeCreate`, `WorktreeRemove` | worktree created (replaces git behaviour) / removed |\n| Other | `Notification`, `MessageDisplay`, `PreSkillShellCommand`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult` | see docs |\n\n## Matchers\n\n| Matcher value | Evaluated as |\n|---|---|\n| `"*"`, `""` or omitted | match everything |\n| letters, digits, `_`, `-`, spaces, `,`, `|` only | exact name, or a list: `Edit|Write` |\n| any other character | JavaScript regex, **unanchored** (`^Edit$` for exact) |\n\nWhat the matcher tests depends on the event: tool name for tool events; `startup/resume/clear/compact/fork` for `SessionStart`; agent type for `SubagentStart/Stop`; `manual/auto` for compaction; MCP tools are named `mcp__<server>__<tool>` so `mcp__memory__.*` matches a whole server. `UserPromptSubmit`, `Stop` and several others have **no matcher** (a matcher there is ignored).\n\nNarrow further with **`if`** on a handler, using permission-rule syntax: `"Bash(git *)"`, `"Edit(*.ts)"`. One rule per handler. The `if` filter on Bash is best-effort: use permissions to *enforce* a policy.\n\n## Handler types\n\n`command` (shell), `http` (POST), `mcp_tool`, `prompt` (single-turn LLM check) and `agent` (a verifying subagent, experimental). Common fields: `type`, `if`, `timeout`, `statusMessage`, `once`. Command extras: `command`, `args` (exec form, no shell), `async`, `asyncRewake`, `shell`, `onFailure`.\n\n## How commands execute and what they receive\n\nThe command gets **JSON on stdin**:\n\n```json\n{\n  "session_id": "abc123",\n  "cwd": "/home/me/project",\n  "permission_mode": "default",\n  "hook_event_name": "PreToolUse",\n  "tool_name": "Bash",\n  "tool_input": { "command": "npm test" },\n  "tool_use_id": "toolu_01..."\n}\n```\n\nMatching hooks run **in parallel**. Handlers run from the current directory with Claude Code\'s environment; `${CLAUDE_PROJECT_DIR}` points at the project root (it stays on the session\'s start directory even inside a worktree). On macOS/Linux a hook has no controlling terminal.\n\n## Exit codes and output\n\n| Result | Meaning |\n|---|---|\n| exit **0** | success; JSON printed on stdout is applied |\n| exit **2** | **blocking error**: on blockable events the action stops and **stderr is shown to Claude** |\n| any other code | non-blocking error; the action proceeds |\n\nPrint one JSON object on exit 0 for structured control (for example a `PreToolUse` decision). Exit 2 blocks `PreToolUse`; some events (`WorktreeCreate`) fail on *any* non-zero. Check the docs\' "Exit code 2 behavior per event" table for each event.\n\n## Example 1: format after edits\n\n`.claude/hooks/format.sh` (`chmod +x`):\n\n```bash\n#!/usr/bin/env bash\nf=$(jq -r \'.tool_input.file_path // empty\')\n[ -n "$f" ] && npx prettier --write "$f" >/dev/null 2>&1\nexit 0\n```\n\n`.claude/settings.json`:\n\n```json\n{\n  "hooks": {\n    "PostToolUse": [\n      { "matcher": "Edit|Write",\n        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" }] }\n    ]\n  }\n}\n```\n\n## Example 2: block `rm -rf`\n\n`.claude/hooks/block-rm.sh`:\n\n```bash\n#!/usr/bin/env bash\ncmd=$(jq -r \'.tool_input.command\')\nif echo "$cmd" | grep -qE \'rm +-[a-z]*r[a-z]*f\'; then\n  echo "Blocked: recursive force delete. Ask the user first." >&2\n  exit 2\nfi\nexit 0\n```\n\n```json\n{ "hooks": { "PreToolUse": [ { "matcher": "Bash",\n  "hooks": [ { "type": "command", "if": "Bash(rm *)", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh" } ] } ] } }\n```\n\n### Guardrail, not a security boundary\n\nString matching is easy to evade. The `rm` and `git push` guards miss `git -C . push`, a script that calls `git push`, or `sh -c "..."` wrappers. Use them to stop honest mistakes. For hard limits combine them with `deny` rules, and write down every bypass you find in the *Self-test* exercises.\n\nSame pattern for pushes:\n\n```bash\n#!/usr/bin/env bash\ncmd=$(jq -r \'.tool_input.command // empty\')\nif [[ "$cmd" == *"git push"* ]]; then\n  echo "Blocked: push by hand after review." >&2\n  exit 2\nfi\n```\n\n## Example 3: a `Stop` hook as "definition of done"\n\nA `Stop` hook can stop Claude from finishing until your check passes. It receives `stop_hook_active` (true when Claude is already continuing because of a stop hook) and may return `{"decision":"block","reason":"..."}`. Claude Code caps this at 8 consecutive continuations. For a plain "keep going until X" use **`/goal`**, which is a built-in shortcut for a session-scoped prompt-based Stop hook.\n\n`.claude/hooks/tests-pass.sh`:\n\n```bash\n#!/usr/bin/env bash\ninput=$(cat)\n# already continuing because of this hook? let Claude stop to avoid a loop\n[ "$(echo "$input" | jq -r \'.stop_hook_active\')" = "true" ] && exit 0\nif ! out=$(npm test --silent 2>&1); then\n  jq -n --arg r "Tests still fail:\\n$(echo "$out" | tail -20)" \'{decision:"block", reason:$r}\'\nfi\nexit 0\n```\n\n```json\n{ "hooks": { "Stop": [ { "hooks": [ { "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/tests-pass.sh", "timeout": 120 } ] } ] } }\n```\n\nUse sparingly: it adds a test run to every turn.\n\n## Security\n\n- **Command hooks run with your full user permissions.** Review and test every hook before adding it, including ones you copy from others.\n- Hooks from settings files are held back until you accept the **workspace trust** dialog for the folder. In `-p`/SDK mode there is no dialog, so review a repo\'s `.claude/settings.json` before scripting `claude -p` over it.\n- Quote variables (`"$VAR"`), use absolute paths (`${CLAUDE_PROJECT_DIR}/...`), reject `..` in paths, skip `.env`, `.git/` and key files, and validate input.\n- `disableAllHooks` turns hooks off; managed hooks cannot be disabled from outside managed settings.\n\n## Using hooks efficiently\n\n- Narrow with `matcher` **and** `if` so scripts don\'t spawn on every call.\n- Format only the **edited file** (from `tool_input.file_path`), not the whole repo.\n- Use `"async": true` for slow side-effects (notifications, test runs) that shouldn\'t block Claude.\n- Keep scripts fast and quiet; set a `timeout`.\n- Prefer permissions to enforce policy, hooks to add behaviour.\n',v='# MCP and `.mcp.json`\n\n**What it is for.** The **Model Context Protocol (MCP)** is a standard way to connect AI apps to external tools and data: a database, GitHub, a ticket system, Slack. An *MCP server* exposes tools; Claude Code is the *client*. Tools appear to Claude like built-in ones, named `mcp__<server>__<tool>`.\n\n**Where and when.** Servers connect when a session starts. `/mcp` shows connected servers, handles sign-in (OAuth), and can `reconnect`, `enable` or `disable` a server.\n\n## Where to declare it (three scopes)\n\n| Scope | Stored in | Loads in | Shared with team |\n|---|---|---|---|\n| `local` (the **default**) | `~/.claude.json`, under the project\'s path | this project only | no |\n| `project` | **`.mcp.json`** in the project root | this project | **yes**, via git |\n| `user` | `~/.claude.json` | all your projects | no |\n\n```flow\nmcpscope\n```\n\nIf the same server name exists in several places, Claude Code connects once, using the highest-precedence definition (local → project → user → plugin → claude.ai connectors). Entries are **not** merged field by field. `~/.claude.json` is managed by Claude Code; don\'t hand-edit it.\n\n> **Security:** for a project-scoped server from `.mcp.json`, Claude Code asks you to **review and approve it** before first use, because it connects Claude to external tools. `claude mcp reset-project-choices` resets your answers.\n\n## Add a server (CLI)\n\n```bash\n# remote HTTP server, shared with the team (writes .mcp.json)\nclaude mcp add --transport http --scope project github https://example.com/mcp\n\n# local stdio server (note the -- separator)\nclaude mcp add --transport stdio --scope project airtable \\\n  --env AIRTABLE_API_KEY=\'${AIRTABLE_API_KEY}\' -- npx -y airtable-mcp-server\n\nclaude mcp list\nclaude mcp get github\nclaude mcp add-json <name> \'<json>\'\n```\n\n## `.mcp.json` format\n\nThere is **no `$schema` required**. The top-level key is `mcpServers`; each server is an object:\n\n| Field | Applies to | Meaning |\n|---|---|---|\n| `type` | all | `stdio`, `http`, `sse`, or `ws`. A `url` with **no** `type` is a configuration error (read as stdio) |\n| `command`, `args`, `env` | stdio | program to run, its arguments, environment |\n| `url`, `headers` | http / sse / ws | endpoint and request headers |\n| `oauth` | remote | pre-configured OAuth (`clientId`, `callbackPort`, …) |\n\n**Environment variable expansion** works in `command`, `args`, `env`, `url` and `headers`: `${VAR}` or `${VAR:-default}`. This is how you commit the file without committing secrets.\n\n```json\n{\n  "mcpServers": {\n    "api-server": {\n      "type": "http",\n      "url": "${API_BASE_URL:-https://api.example.com}/mcp",\n      "headers": { "Authorization": "Bearer ${API_KEY}" }\n    },\n    "airtable": {\n      "type": "stdio",\n      "command": "npx",\n      "args": ["-y", "airtable-mcp-server"],\n      "env": { "AIRTABLE_API_KEY": "${AIRTABLE_API_KEY}" }\n    }\n  }\n}\n```\n\n(The package names above are examples, not recommendations: check any MCP server before you run it, since it executes with your permissions.)\n\n## Controlling MCP in settings\n\n- `enableAllProjectMcpServers`, `enabledMcpjsonServers`, `disabledMcpjsonServers` decide which `.mcp.json` servers load.\n- Permission rules name MCP tools as `mcp__<server>__<tool>`. Deny and ask rules also accept globs in the tool-name position, e.g. `"deny": ["mcp__*"]`; a deny rule can match a parameter: `mcp__github__create_pull_request(repo:acme-private*)`.\n- `claude --strict-mcp-config --mcp-config file.json` loads only the servers you pass.\n\n## When to use MCP vs. other options\n\n| Need | Use |\n|---|---|\n| a live system (DB, issue tracker, browser) | MCP server |\n| a repeatable workflow of instructions | a skill |\n| deterministic reaction to an event | a hook |\n| all of the above, packaged for sharing | a plugin |\n',y='# Auto memory\n\n**What it is for.** Claude can **save notes for itself** as it works: project facts, debugging findings, your preferences, so the next session starts smarter. You do not write these; Claude does.\n\n**Where and when.** Stored per project under your home directory, never in the repo. At session start Claude Code loads the **first 200 lines or 25 KB of `MEMORY.md`**, whichever comes first. Other topic files are read when relevant.\n\n```flow\nmemoryload\n```\n\n## Where it lives\n\n```text\n~/.claude/projects/<project>/memory/\n├── MEMORY.md          # index/summary, loaded at session start\n├── debugging.md       # topic file, read when relevant\n└── architecture.md\n```\n\nThe memory for a repository can be shared across its **git worktrees on the same machine**.\n\n## Declare / control it\n\n- `/memory`: toggle auto memory, open memory files and `CLAUDE.md` files for editing.\n- Setting `autoMemoryEnabled` (`true`/`false`). The toggle saves it to `~/.claude/settings.json`; to switch it off for one project put it in that project\'s settings:\n\n```json\n{ "autoMemoryEnabled": false }\n```\n\n- `autoMemoryDirectory` changes where memory is stored.\n- Subagents can keep their own memory with the `memory:` front matter field (`user`, `project`, `local`).\n\n## CLAUDE.md vs. auto memory\n\n| `CLAUDE.md` | Auto memory |\n|---|---|\n| instructions **you** write | notes **Claude** saves |\n| shared through git | local to your machine |\n| loaded every session (keep < 200 lines) | first 200 lines / 25 KB of `MEMORY.md` |\n\nAuto memory does **not** replace shared project instructions. Anything the team must follow belongs in `CLAUDE.md`.\n\n## Example\n\nTell Claude: "remember that integration tests need `docker compose up db` first". Open `/memory` to see the entry it saved. If something is wrong, edit or delete the line: these are plain Markdown files.\n',b='# Git worktrees and `.worktreeinclude`\n\n## What a git worktree is\n\nA **git worktree** is a second (third, fourth...) working directory for the **same repository**, each on its own branch, sharing one `.git` history. Instead of switching branches in one folder, you have a folder per branch.\n\n```bash\ngit worktree add ../project-feature-a -b feature-a   # plain git, no Claude involved\n```\n\n## How Claude Code uses them\n\n**Purpose:** run several Claude sessions in parallel without their edits colliding.\n\n```bash\nclaude --worktree feature-auth      # or: claude -w feature-auth\n```\n\n- Creates `.claude/worktrees/feature-auth/` on a new branch **`worktree-feature-auth`** and starts Claude in it.\n- No name → Claude picks one (e.g. `bright-running-fox`). Re-using a name re-opens that worktree.\n- Add `.claude/worktrees/` to `.gitignore`.\n- You can also say "work in a worktree" mid-session (the `EnterWorktree` tool).\n- **Subagents** get one with `isolation: worktree` in their front matter; `/batch` gives every parallel unit its own.\n- A worktree is a fresh checkout: install dependencies there.\n- **Shared with the main checkout:** the `.git` directory, project-scope plugins, and "don\'t ask again" permission approvals (saved to the *main* checkout\'s `.claude/settings.local.json`). Untracked skills/agents/commands are read through from the main checkout.\n- Hooks: `${CLAUDE_PROJECT_DIR}` stays at the directory the session started in. A `WorktreeCreate` hook can **replace** the git logic entirely (non-git version control).\n- Settings under `worktree`: `baseRef` (`"fresh"` = branch from `origin/<default-branch>`, `"head"` = from your current local `HEAD`), `symlinkDirectories`, `sparsePaths`.\n\n> **Warning:** if you remove a worktree with `git worktree remove` and later reuse its name, Claude Code overwrites the `worktree-<name>` branch without checking for unmerged commits. Push or merge first.\n\n## `.worktreeinclude`\n\n**The problem.** A worktree is a fresh checkout, so **git-ignored** files such as `.env.local` are missing.\n\n**What it is for.** Lists which ignored files to **copy** into each new worktree.\n\n```flow\nworktree\n```\n\n**Where.** `.worktreeinclude` in the **project root**. It sits at the same level as `CLAUDE.md`.\n\n**Syntax.** Exactly `.gitignore` syntax: one pattern per line, `#` comments, `!` negation, `**` globs. There are **no other reserved words and no schema**.\n\n**Rules and limits.**\n\n- A file is copied only if it **matches a pattern here AND is git-ignored**. Tracked files are never duplicated.\n- Applies to worktrees Claude Code creates with git: `--worktree`, subagent worktrees, and parallel sessions in the desktop app.\n- A pattern starting with `**/` inside a directory that is ignored *as a whole* is copied only if that directory itself matches, or the first name after `**/` is one of the directory\'s path names (see the docs for the exact rule).\n- It copies files; it does not install dependencies or run setup.\n\n**Example:**\n\n`.worktreeinclude`\n\n```gitignore\n# secrets and local config that git ignores\n.env\n.env.local\nconfig/secrets.json\n```\n\n`.gitignore` (must already ignore them):\n\n```gitignore\n.env\n.env.local\nconfig/secrets.json\n.claude/worktrees/\n```\n\n> **Expect it to copy secrets** such as `.env`. That is the point, but the copies live in every worktree. Delete worktrees you no longer use.\n\n> Do not put real secrets in files you commit. `.worktreeinclude` itself is safe to commit: it lists names, not contents.\n\n## When to use it\n\nParallel sessions on different branches, `/batch` fan-outs, or letting a subagent experiment safely. For one branch at a time you don\'t need any of this.\n',x='# Plugins\n\n**What it is for.** A **plugin** bundles skills, subagents, hooks, MCP servers (and, for "mods", a JavaScript hooks module) into **one installable unit** with updates. Skills, agents, hooks and MCP all work *without* a plugin; use one when you want to **package and share** a setup, or install someone else\'s with one command.\n\n**Where and when.** Enabled plugins are part of **every** session, not just ones where you use them: each auto-invocable skill/agent/command contributes its name and description to context every turn; plugin MCP servers run alongside the session; plugin hooks fire. What a plugin runs, it runs **as you**: review before installing.\n\n## Anatomy\n\n```flow\nplugin\n```\n\n```text\nmy-first-plugin/\n├── .claude-plugin/\n│   └── plugin.json          # manifest (only this goes in .claude-plugin/)\n├── skills/hello/SKILL.md    # → /my-first-plugin:hello\n├── agents/reviewer.md\n├── hooks/hooks.json\n└── .mcp.json\n```\n\n`plugin.json` fields: `name` (required, no spaces, becomes the prefix on every skill and agent), `description`, `version` (optional), `author` (`name` required inside it; `email`, `url` optional).\n\n```json\n{\n  "name": "my-first-plugin",\n  "description": "A greeting plugin to learn the basics",\n  "version": "1.0.0",\n  "author": { "name": "Your Name" }\n}\n```\n\n`skills/hello/SKILL.md`:\n\n```markdown\n---\nname: hello\ndescription: Greet the user with a friendly message\ndisable-model-invocation: true\n---\n\nGreet the user warmly and ask how you can help them today.\n```\n\n## Develop and test (no marketplace needed)\n\n```bash\nclaude plugin validate ./my-first-plugin     # checks manifest and skill front matter\nclaude --plugin-dir ./my-first-plugin        # load for ONE session; repeat the flag for several\n# in the session:  /my-first-plugin:hello\n```\n\n`claude plugin eval` runs your test cases **with and without** the plugin and scores the difference, so you can check it really changes Claude\'s behavior (needs git 2.31+).\n\n## Install and manage\n\n```text\n/plugin                                              # menu: Discover, Installed, Marketplaces\n/plugin install commit-commands@claude-plugins-official\n```\n\n```bash\nclaude plugin list\nclaude plugin details my-first-plugin\nclaude plugin disable my-first-plugin      # stop it without uninstalling\n```\n\nAn install id is `<plugin-name>@<marketplace-name>`. Install scope can be user, project or local. Claude Code adds **Anthropic\'s official marketplace** (`claude-plugins-official`) the first time you start an interactive session (unless blocked by managed policy). Plugins there show a **Context cost** estimate before you install.\n\n## Enable plugins for a team\n\nIn `.claude/settings.json`, `enabledPlugins` turns plugins on and `extraKnownMarketplaces` registers marketplaces so teammates get prompted. (See *Reference → Keys*.)\n\n## Moving a `.claude/` setup into a plugin\n\nCopy `skills/`, `agents/`, hooks and `.mcp.json` into the plugin root. Names gain the plugin prefix (`/my-plugin:hello`) so two plugins can each have a `hello` skill. Hooks in plugins live in `hooks/hooks.json`.\n',S='# Marketplaces\n\n**What it is for.** A **marketplace** is a *catalog*, not a store: a directory or git repo with `.claude-plugin/marketplace.json` that lists plugins and where to fetch each one. Create your own so a group you choose (your team, your company) can install your skills and plugins and keep receiving updates.\n\n**Where and when.** Registered once with `/plugin marketplace add`; then plugins install by name. The repo can be **private**.\n\n```flow\nmarketplace\n```\n\n## 1. Create the marketplace\n\n```bash\nmkdir -p my-marketplace/.claude-plugin my-marketplace/plugins\ncp -r my-first-plugin my-marketplace/plugins/\nclaude plugin validate ./my-marketplace/plugins/my-first-plugin\n```\n\n`my-marketplace/.claude-plugin/marketplace.json` (required: `name`, `owner`, `plugins`):\n\n```json\n{\n  "name": "my-marketplace",\n  "description": "Plugins for my team",\n  "owner": { "name": "Your Name" },\n  "plugins": [\n    {\n      "name": "my-first-plugin",\n      "source": "./plugins/my-first-plugin",\n      "description": "A greeting plugin to learn the basics"\n    }\n  ]\n}\n```\n\nEach plugin entry needs `name` and `source`; `description` is what users see in `/plugin`.\n\n```bash\nclaude plugin validate ./my-marketplace\n```\n\n## 2. Hosting skills (and agents, hooks, MCP) in it\n\nA marketplace lists **plugins**, so to distribute a *skill* you wrap it in a plugin: put `skills/<name>/SKILL.md` inside a plugin directory under `plugins/`, and list that plugin. One plugin can hold one skill or twenty.\n\n## 3. Choose a `source` per plugin\n\n| Source | Use when | Value |\n|---|---|---|\n| relative path | plugin lives inside the marketplace repo | `"./plugins/my-first-plugin"` |\n| `github` | plugin is its own GitHub repo | `{ "source": "github", "repo": "your-org/my-first-plugin" }` |\n| `git-subdir` | plugin is a subfolder of another repo | `{ "source": "git-subdir", "url": "your-org/monorepo", "path": "tools/my-first-plugin" }` |\n| `url`, `archive`, `npm`, `command` | other hosts, zip over HTTPS, npm package, built by a command | see *Plugin sources* in the docs; pin with `ref` or `sha` |\n\n**Rules that trip people up:**\n- Relative paths start at the marketplace root (the folder that *contains* `.claude-plugin/`); no `..`.\n- The entry `name` and the `name` inside the plugin\'s `plugin.json` must match.\n- Release: change the plugin\'s `version` (or omit `version` to use the commit); users only get a new copy when the computed version changes.\n\n## 4. Host it and install from it\n\n```bash\ngit init && git add . && git commit -m "marketplace"   # push to GitHub/GitLab/...\n```\n\n| Where hosted | Users add it with |\n|---|---|\n| GitHub | `/plugin marketplace add your-org/my-marketplace` |\n| other git host | `/plugin marketplace add https://gitlab.example.com/team/plugins.git` |\n| a hosted `marketplace.json` | `/plugin marketplace add https://plugins.example.com/marketplace.json` |\n| shared directory | `/plugin marketplace add /Volumes/shared/claude-plugins` |\n| local (testing) | `claude plugin marketplace add ./my-marketplace` |\n\nThen:\n\n```bash\nclaude plugin install my-first-plugin@my-marketplace\nclaude plugin list\n```\n\nRun the skill: `/my-first-plugin:hello`.\n\n## Share automatically with a team\n\nCommit to `.claude/settings.json`:\n\n```json\n{\n  "extraKnownMarketplaces": {\n    "my-marketplace": { "source": { "source": "github", "repo": "your-org/my-marketplace" } }\n  },\n  "enabledPlugins": { "my-first-plugin@my-marketplace": true }\n}\n```\n\nOnly honored from a repo\'s settings after the person accepts the workspace trust dialog.\n\n> **Not the same thing:** Anthropic\'s website *Claude Marketplace* (claude.com/marketplace) is not a marketplace you add with `/plugin marketplace add`.\n',C='# Advanced workflows (301)\n\nThe 301 cheat sheet\'s themes are **Context · Proof · Skills · Agents · Efficiency**. This page turns each into concrete practice.\n\n## Context: keep instructions true and small\n\n- **Audit in three lists:** *untrue* (no longer correct), *dead* (nothing uses it), *unowned* (nobody maintains it). Delete from the first two; assign an owner to the third.\n- **`/doctor prompt-audit [path]`** audits your instruction files (CLAUDE.md, CLAUDE.local.md, AGENTS.md, plus rules, skills, commands, subagents and output styles). Requires v2.1.283 or later.\n- **Give every rule a value, an owner and a date**, e.g. in `docs/rules.md`.\n- **`.claude/rules/` with `paths`** → context by path, so rules load only where they apply.\n\n## Proof: make "done" checkable\n\n- **Pin, then break:** write a test that pins current behaviour, make the change, and check the test fails when it should. Test the tests.\n- **`/goal <condition>`**: Claude keeps working turn after turn until a model confirms the condition holds. State the **end state, the proof, and a limit**:\n\n```text\n/goal all tests in tests/auth pass, `npm run lint` is clean, and no files outside src/auth changed; stop after 20 turns\n```\n\n- **Held-back data:** keep some examples out of what Claude sees and compare on them last.\n- **`PostToolUse` hook** to check each edit\'s result; **`Stop` hook** as the definition of done (see Hooks).\n\n## Skills: treat them like code\n\n- Measure a **no-skill baseline** first: what does the skill actually add?\n- Change **one thing** at a time; keep or revert.\n- Read the **failures**, and check the judge (the grader) too.\n- **`claude plugin eval`** gates shared plugins: repeats each case with no plugin loaded and scores the difference.\n\n## Agents: delegate with control\n\n- Define a **builder** and a **reviewer** under `.claude/agents/`.\n- **Stop for approval after the plan**, before fan-out.\n- **`/batch <instruction>`** (bundled skill): researches the codebase, splits the work into 5-30 independent units, shows a plan, and after approval spawns one background subagent per unit, each in its own **worktree**; each runs tests and opens a PR or reports. Needs a git repo (or a `WorktreeCreate` hook).\n- **`/loop [interval] [prompt]`** (bundled skill): repeat a prompt while the session is open. **Include a stop rule** in the prompt, e.g. `/loop 5m check if the deploy finished; stop once it succeeds`.\n- **`claude agents`** shows all background sessions; **`/background`** detaches the current one; **`/tasks`** lists background work.\n\n## Efficiency: spend tokens on purpose\n\n| Habit | Why |\n|---|---|\n| `/model` and `/effort` at the start | effort trades cost/latency for depth. `medium` is the default on the 5.5 models |\n| Plan with a stronger model, build with a cheaper one | "Opus, then Sonnet" |\n| `/clear` between tasks | "new ticket": no stale context |\n| `/context` | see what is loaded and what is wasting space |\n| `/compact [focus]` | continue a long session with a summary |\n| Scripts in skills | deterministic work costs no reasoning tokens |\n\n## Other 301 habits\n\n- `` !`command` `` in a skill injects live command output.\n- `/btw <question>` asks a side question without adding to the conversation.\n- `/rewind` undoes conversation and/or code changes.\n- `/fewer-permission-prompts` scans your transcripts and proposes an allow-list for common read-only commands.\n',w='# Reference: keys, front matter and syntax\n\nWhere a file has **no reserved words or schema**, that is stated. Everything here was checked against code.claude.com/docs on the date shown on the *Sources* page.\n\n## `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`\n\n| Item | Detail |\n|---|---|\n| Format | plain Markdown. **No front matter, no reserved words, no schema** |\n| `@path/to/file` | import another file. Relative to the importing file; max 4 hops deep; skipped inside code spans and fenced blocks; spaces in paths need `\\ `; on Windows use forward slashes |\n| Size guidance | under ~200 lines per file |\n| Excluding files | `claudeMdExcludes` setting |\n\n## `.claude/rules/*.md`\n\n| Key | Meaning |\n|---|---|\n| `paths` | YAML list of globs. Rule loads only when Claude works on a matching file. Omit = loads at session start |\n\n## `settings.json` (selected keys)\n\n| Key | Type | Purpose |\n|---|---|---|\n| `$schema` | string | editor autocomplete/validation |\n| `permissions.allow` / `ask` / `deny` | string[] | rules like `Bash(npm run *)`, `Read(./.env)`. Lists **merge** across files |\n| `permissions.defaultMode` | string | `default`, `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions` |\n| `permissions.additionalDirectories` | string[] | extra directories Claude may work in |\n| `env` | object | environment variables for every session |\n| `hooks` | object | event → matcher groups → handlers (see Hooks) |\n| `disableAllHooks` | bool | turn hooks (and custom status line) off |\n| `model` | string | default model |\n| `effortLevel` | string | default effort for models without a saved level |\n| `enabledPlugins` | object | `"plugin@marketplace": true/false` |\n| `extraKnownMarketplaces` | object | name → `{ source: {...}, autoUpdate? }` |\n| `autoMemoryEnabled` / `autoMemoryDirectory` | bool / string | auto memory on/off, storage location |\n| `claudeMdExcludes` | string[] | skip specific CLAUDE.md files |\n| `enableAllProjectMcpServers`, `enabledMcpjsonServers`, `disabledMcpjsonServers` | | which `.mcp.json` servers load |\n| `statusLine` | object | custom status line command |\n| `outputStyle` | string | output style by name |\n| `language` | string | preferred response language |\n| `agent` | string | run the main thread as a named subagent |\n| `worktree.baseRef` / `symlinkDirectories` / `sparsePaths` | | worktree creation behaviour |\n| `disableBundledSkills`, `skillOverrides` | | turn bundled skills off / override visibility |\n| `cleanupPeriodDays` | number | how long transcripts are kept |\n| `includeGitInstructions` | bool | built-in git/PR instructions in context |\n\nThe full list is the *Settings reference* page (hundreds of keys, incl. managed-only ones).\n\n## `SKILL.md` front matter (all optional)\n\n| Field | Meaning |\n|---|---|\n| `name` | command name; defaults to folder name |\n| `description` | what/when. Recommended. Listing text is cut at 1,536 chars with `when_to_use` |\n| `when_to_use` | extra trigger phrases |\n| `argument-hint`, `arguments` | autocomplete hint; named positional args |\n| `disable-model-invocation` | `true` = only you can run it |\n| `user-invocable` | `false` = only Claude uses it |\n| `allowed-tools`, `disallowed-tools` | tools pre-approved / denied while active |\n| `model`, `effort` | override for the turn |\n| `context`, `agent`, `background` | `context: fork` runs in a subagent; `agent` picks its type |\n| `hooks` | hooks scoped to the skill |\n| `paths` | globs that activate the skill |\n| `shell` | `bash` or `powershell` for `` !`...` `` blocks |\n| `metadata`, `license`, `compatibility` | free-form data / spec fields |\n\nUnknown fields are ignored without error. Substitutions include `${CLAUDE_SKILL_DIR}` and `${CLAUDE_PROJECT_DIR}`.\n\n## Subagent front matter\n\n`name`*, `description`*, `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `effort`, `isolation`, `color`, `initialPrompt` (\\* required). Details on the *Agents* page.\n\n## `.mcp.json`\n\n| Key | Meaning |\n|---|---|\n| `mcpServers` | object: server name → config |\n| `type` | `stdio`, `http`, `sse`, `ws` |\n| `command`, `args`, `env` | stdio server |\n| `url`, `headers` | remote server |\n| `oauth` | pre-configured OAuth |\n| `${VAR}`, `${VAR:-default}` | expansion in `command`, `args`, `env`, `url`, `headers` |\n\n## `.worktreeinclude`\n\n**`.gitignore` syntax only.** No reserved words, no schema. A file is copied only if it matches a pattern **and** is git-ignored.\n\n## Hooks (summary)\n\nEvents: see *Hooks*. Handler `type`: `command`, `http`, `mcp_tool`, `prompt`, `agent`. Common handler fields: `type`, `if`, `timeout`, `statusMessage`, `once`. Matcher: `*`/empty = all; letters/digits/`_`/`-`/space/`,`/`|` = exact list; anything else = unanchored JavaScript regex. Exit `0` = ok, `2` = block, other = non-blocking error.\n\n## `plugin.json` and `marketplace.json`\n\n| File | Keys |\n|---|---|\n| `.claude-plugin/plugin.json` | `name` (required), `description`, `version`, `author{name,email?,url?}` (more in the manifest reference) |\n| `.claude-plugin/marketplace.json` | `name`, `owner`, `plugins[]` required; `description` optional. Each plugin: `name`, `source` required; `description` |\n',T="# Reference: slash commands and bundled skills\n\nTwo kinds of `/` entries exist and they behave differently:\n\n- **Built-in commands** run fixed logic inside Claude Code.\n- **Bundled skills** are prompt-based: they give Claude detailed instructions and let it orchestrate the work with its tools. They are marked **Skill** in the official commands reference. They can be turned off with `disableBundledSkills`.\n\n## The ones you asked about\n\n| Command | Type | What it does |\n|---|---|---|\n| `/btw [question]` | built-in | side question about the session without adding to the conversation |\n| `/tasks` | built-in | view and manage background work in this session (alias `/bashes`) |\n| `/background [prompt]` | built-in | detach the session to run as a background agent; monitor with `claude agents` (alias `/bg`) |\n| `/goal [condition\\|clear]` | built-in | keep working across turns until the condition is met |\n| `/doctor [prompt-audit [path]]` | **bundled skill** | setup checkup; `prompt-audit` (v2.1.283+) audits instruction files. Alias `/checkup` |\n| `/loop [interval] [prompt]` | **bundled skill** | repeat a prompt while the session is open; omit the interval and Claude self-paces. Alias `/proactive` |\n| `/batch <instruction>` | **bundled skill** | parallel large-scale change: 5-30 units, one background subagent + worktree each |\n| `/compact [instructions]` | built-in | summarize the conversation to free context, same session continues |\n| `/compress` | **does not exist** | ❌ not in the official commands reference. Use **`/compact`** |\n| `/clear [name]` | built-in | new conversation with empty context (aliases `/reset`, `/new`) |\n| `/rewind` | built-in | rewind conversation and/or code to an earlier point (aliases `/checkpoint`, `/undo`) |\n\n## Other commands used in this guide\n\n| Command | Type | Purpose |\n|---|---|---|\n| `/init` | built-in | create a starter `CLAUDE.md` |\n| `/context [all]` | built-in | context-usage grid; `all` lists memory files |\n| `/memory` | built-in | edit CLAUDE.md files, toggle auto memory |\n| `/plan [open\\|description]` | built-in | plan before editing |\n| `/model [model]`, `/effort [level\\|auto\\|status]` | built-in | pick model / effort |\n| `/mcp` | built-in | manage MCP servers and sign-in |\n| `/plugin` | built-in | manage plugins and marketplaces |\n| `/hooks` | built-in | view hook configuration |\n| `/permissions` | built-in | manage allow/ask/deny rules |\n| `/config`, `/status` | built-in | settings UI / status tab |\n| `/agents` | built-in | prints a reminder to ask Claude or edit `.claude/agents/` |\n| `/skills` | built-in | list available skills |\n| `/code-review [level] [--fix] [--comment] [target]` | **bundled skill** | review a diff/PR. `/review` is an alias |\n| `/simplify [target]` | **bundled skill** | cleanup review of changed code and apply fixes |\n| `/debug [description]` | **bundled skill** | enable debug logging and troubleshoot |\n| `/run` | **bundled skill** | launch and drive your app to see a change working |\n| `/fewer-permission-prompts` | **bundled skill** | propose an allow-list from your transcripts |\n| `/ship`, `/steward` | **bundled skill** | commit/push, watch a PR |\n| `/claude-api` | **bundled skill** | Claude API / SDK help and migration |\n| `/security-review` | built-in | security review of the branch diff |\n| `/schedule` | built-in | cloud scheduled tasks |\n\nShell-level commands (typed in your normal terminal, not inside a session): `claude`, `claude doctor`, `claude update`, `claude agents`, `claude mcp ...`, `claude plugin ...` (`validate`, `install`, `list`, `details`, `disable`, `eval`, `marketplace add`), `claude --worktree <name>`, `claude --plugin-dir <path>`.\n\nKeyboard: `Shift+Tab` cycles permission mode (including plan mode).\n",E="# Reference: useful bundled skills and plugins\n\n## Bundled skills (ship inside Claude Code, no install)\n\nVerified in the commands reference. Turn them off with `disableBundledSkills`.\n\n| Skill | What it improves |\n|---|---|\n| `/doctor` | Finds install, settings, extension and `CLAUDE.md` problems and proposes fixes. `prompt-audit` finds untrue/dead/unowned instructions |\n| `/code-review` | Reviews a diff or PR *before* a human does (levels `low`…`max`, `--fix`, `--comment`) |\n| `/simplify` | Cleans up changed code for reuse, simplification and efficiency, then applies fixes |\n| `/batch` | Parallel large refactors: plan → approval → one subagent + worktree per unit |\n| `/loop` | Repeats a prompt on an interval or self-paced (polling, babysitting) |\n| `/debug` | Turns on debug logging and diagnoses a session problem |\n| `/run` | Launches and drives your app to prove a change works beyond passing tests |\n| `/fewer-permission-prompts` | Builds an allow-list from your own transcripts |\n| `/ship`, `/steward` | Commit/push work; watch a PR and push fixes |\n| `/claude-api` | Claude API / SDK reference, migration, caching, tool-use help |\n\n## Plugins\n\n- **Installed from a marketplace**, never bundled in the binary. Anthropic's official marketplace is `claude-plugins-official`, added automatically the first time you open an interactive session (unless blocked by policy).\n- **Verified in the docs:** `commit-commands@claude-plugins-official`: git commit workflow commands (`/commit`, `/commit-push-pr`).\n- **Other official-marketplace plugins seen in a real installation** (descriptions come from that installation's own listing, *not* from a docs page: treat as **unverified** and check the **Context cost** shown in `/plugin` before installing):\n\n| Plugin | What it adds |\n|---|---|\n| `commit-commands` | commit, commit-push-pr, clean_gone |\n| `code-review` | PR code-review skill |\n| `claude-md-management` | audit and improve `CLAUDE.md` |\n| `frontend-design` | design guidance for building UI |\n| `skill-creator` | create, test and benchmark skills |\n| `agent-sdk-dev` | Agent SDK app scaffolding and verification |\n\nCheck what a plugin adds before and after install: **Marketplaces** tab (context cost), **Installed** tab (\"Not used recently\"), `claude plugin details <name>`. Disable without uninstalling: `claude plugin disable <name>`.\n",D=`# Project setup walkthrough

We build a small project, **orders-api**, and add **every component** from this guide. Run the commands in a terminal. File contents are short on purpose.

\`\`\`flow
project
\`\`\`

*Click a node: it shows the path, scope, and when it loads.*

## The finished tree (annotated)

\`\`\`text
orders-api/
├── CLAUDE.md                       # [project, committed] loads every session
├── CLAUDE.local.md                 # [you only, gitignored] loads every session
├── AGENTS.md                       # [project] shared with other tools; imported by CLAUDE.md
├── .mcp.json                       # [project, committed] MCP servers; asks approval on first use
├── .worktreeinclude                # [project] gitignored files to copy into new worktrees
├── .gitignore                      # ignores CLAUDE.local.md, .env, settings.local.json, worktrees
├── .env                            # [gitignored] copied into worktrees by .worktreeinclude
├── src/
│   └── api/
│       └── CLAUDE.md               # [subdirectory] loads when Claude works in src/api/
└── .claude/
    ├── settings.json               # [project, committed] permissions, hooks, plugins
    ├── settings.local.json         # [you only, gitignored] personal permissions
    ├── rules/
    │   ├── testing.md              # no paths → loads every session
    │   └── api.md                  # paths: src/api/** → loads when matching files are used
    ├── skills/
    │   └── code-review/SKILL.md    # name+description at start; body when invoked
    ├── agents/
    │   └── code-reviewer.md        # own context window; used on delegation
    ├── hooks/
    │   └── format.sh               # script referenced from settings.json
    └── worktrees/                  # created by \`claude --worktree\` (gitignored)

~/.claude/                          # YOUR personal config, all projects
├── CLAUDE.md   settings.json   skills/   agents/   rules/
└── projects/<project>/memory/MEMORY.md   # auto memory, local only
~/.claude.json                      # managed by Claude Code (account, local/user MCP)
\`\`\`

## Step by step

**1. Create the project and start Claude**

\`\`\`bash
mkdir orders-api && cd orders-api && git init
claude
\`\`\`

**2. \`CLAUDE.md\`**: type \`/init\`, review, then keep it short:

\`\`\`markdown
@AGENTS.md
# Orders API
- Python 3.12, FastAPI. Run \`pytest -q\` before finishing.
\`\`\`

**3. \`AGENTS.md\`** (shared with other tools):

\`\`\`markdown
- Use type hints. Follow PEP 8.
\`\`\`

**4. \`CLAUDE.local.md\` and \`.gitignore\`**

\`\`\`bash
echo "- My DB: postgresql://localhost:5433/orders_dev" > CLAUDE.local.md
printf "CLAUDE.local.md\\n.env\\n.claude/settings.local.json\\n.claude/worktrees/\\n" >> .gitignore
\`\`\`

**5. Rules**

\`\`\`bash
mkdir -p .claude/rules src/api
printf -- "- Every new function gets a pytest test.\\n" > .claude/rules/testing.md
cat > .claude/rules/api.md <<'EOF'
---
paths:
  - "src/api/**/*.py"
---
- Validate request bodies with pydantic models.
EOF
echo "# API layer: routes only, no business logic" > src/api/CLAUDE.md
\`\`\`

**6. \`settings.json\` + hook**

\`\`\`bash
mkdir -p .claude/hooks
cat > .claude/hooks/format.sh <<'EOF'
#!/usr/bin/env bash
f=$(jq -r '.tool_input.file_path // empty')
[ -n "$f" ] && ruff format "$f" >/dev/null 2>&1
exit 0
EOF
chmod +x .claude/hooks/format.sh
cat > .claude/settings.json <<'EOF'
{
  "permissions": { "allow": ["Bash(pytest *)"], "deny": ["Read(./.env)"] },
  "hooks": { "PostToolUse": [ { "matcher": "Edit|Write",
    "hooks": [ { "type": "command", "command": "\${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" } ] } ] }
}
EOF
echo '{ "permissions": { "allow": ["Bash(docker compose up *)"] } }' > .claude/settings.local.json
\`\`\`

(\`jq\` and \`ruff\` must be installed; swap in your own tools.)

**7. Skill and agent**

\`\`\`bash
mkdir -p .claude/skills/code-review .claude/agents
cat > .claude/skills/code-review/SKILL.md <<'EOF'
---
description: Review the current diff for bugs, security issues and missing tests
disable-model-invocation: true
---
## Changes
!\`git diff HEAD\`
List bugs, then security issues, then missing tests. Do not edit files.
EOF
cat > .claude/agents/code-reviewer.md <<'EOF'
---
name: code-reviewer
description: Reviews diffs for bugs and security issues. Use after code changes.
tools: Read, Grep, Glob, Bash
model: sonnet
---
You are a senior reviewer. Run git diff and report file, line and fix. Do not modify files.
EOF
\`\`\`

**8. MCP**

\`\`\`bash
claude mcp add --transport http --scope project docs https://example.com/mcp   # replace with a real server
\`\`\`

This writes \`.mcp.json\`. Teammates are asked to approve it on first use.

**9. Worktrees**

\`\`\`bash
printf ".env\\n" > .worktreeinclude
echo "SECRET=demo" > .env
git add -A && git commit -m "setup"
claude --worktree feature-refunds     # new branch worktree-feature-refunds, .env copied in
\`\`\`

**10. Memory and plugin**

- In a session, say "remember that tests need \`docker compose up db\`", then \`/memory\` to see the saved entry.
- Package the skill and agent as a plugin (see *Plugins*) and publish it from a marketplace (see *Marketplaces*).

**11. Verify it all loaded**

\`\`\`text
/context all     # memory files and rules
/hooks           # your PostToolUse hook
/mcp             # servers
/skills          # code-review
/doctor          # overall checkup
\`\`\`

## Scope cheat table

| File | Scope | Shared via git | Loads |
|---|---|---|---|
| \`CLAUDE.md\`, \`AGENTS.md\`, rules without \`paths\` | project | yes | session start |
| \`CLAUDE.local.md\`, \`settings.local.json\` | you + this project | no | session start |
| \`src/api/CLAUDE.md\`, rules with \`paths\` | subtree | yes | on demand |
| \`settings.json\`, \`.mcp.json\` | project | yes | session start (MCP asks approval) |
| skills / agents | project | yes | description at start; body on use |
| \`~/.claude/*\` | all your projects | no | session start |
| auto memory | you, this repo | no | first 200 lines / 25 KB of \`MEMORY.md\` |
`,O='# Practice exercises and self-test\n\nReading a cheat sheet is not learning it. Do these in a **scratch repo** and write down what actually happens.\n\n## Exercises (in guide order)\n\n### 1. Instructions (101)\n\n- [ ] Add only `AGENTS.md`. Start `claude`, run `/context all`, confirm it loaded.\n- [ ] Add `CLAUDE.local.md`. Run `/context all` again. Expected: `AGENTS.md` is **gone**.\n- [ ] Add `@AGENTS.md` as the first line of `CLAUDE.md`. Expected: both load.\n- [ ] Scope a rule to `src/api/**`, then change a matching file with `sed -i`. Expected: the rule stays **unloaded**.\n\n```markdown\n---\npaths:\n  - "src/api/**/*.py"\n---\n- Validate every request body with a Pydantic model.\n```\n\n### 2. Settings and permissions (201)\n\n- [ ] Deny `Read(./.env)`, then ask Claude to get the value another way. Note **what stops it and what does not**.\n- [ ] Put an allow rule in user settings and the same command in a project deny. Expected: blocked.\n\n```json\n{ "permissions": { "allow": ["Bash(pytest *)"], "deny": ["Read(./.env)", "Read(./.env.*)"] } }\n```\n\n### 3. Hooks (201)\n\n- [ ] Install the `git push` guard below. Then try to get past it. **Write down every bypass you find.**\n\n```bash\n#!/usr/bin/env bash\ncmd=$(jq -r \'.tool_input.command // empty\')\nif [[ "$cmd" == *"git push"* ]]; then\n  echo "Blocked: push by hand after review." >&2\n  exit 2\nfi\n```\n\n- Hint: `git -C . push` slips past string matching. Treat this as a guardrail, not a security boundary.\n\n### 4. Agents and skills (201)\n\n- [ ] Create a `test-triage` agent with "Do not edit files" and `Bash` in its tools. Ask it to write a file. Expected: it can.\n- [ ] Remove `Bash` from `tools:`. Retry. Expected: it cannot.\n- [ ] Create `.claude/skills/review-rag/SKILL.md`, run it as `/review-rag`.\n\n### 5. MCP and worktrees (201 and 301)\n\n- [ ] Add a `.mcp.json` with `${DOCS_TOKEN}`. Start Claude. Expected: an approval prompt.\n- [ ] Start `claude --worktree` **without** `.worktreeinclude`. Check for `.env`. Then add the file and repeat.\n\n## Self-test: answer without looking\n\n1. A user setting allows a command and the project setting denies it. What happens?\n2. Why can a committed `permissions.allow` rule still prompt a new teammate?\n3. When does an instruction belong in a hook instead of `CLAUDE.md`?\n4. Why does splitting `CLAUDE.md` into imports not reduce context use?\n5. Why does `AGENTS.md` stop loading after you add `CLAUDE.local.md`?\n6. Why can "Do not edit files" in an agent still be broken?\n7. What two conditions must hold for `.worktreeinclude` to copy a file?\n\n## Answers\n\n- **1.** Blocked. Deny wins, and list rules merge across files.\n- **2.** Allow rules apply only after that person **trusts the folder**.\n- **3.** When it must happen, or be blocked, regardless of what the model decides.\n- **4.** Imported files load **together** with the file that imports them. Imports tidy, they do not save.\n- **5.** `CLAUDE.local.md` counts as an applicable project instruction file, so the default `AGENTS.md` fallback no longer fires. Add `@AGENTS.md` to load both.\n- **6.** It is only a request. `Bash` can still write, so only tool limits or a hook enforce it.\n- **7.** The file matches a pattern **and** is git-ignored.\n',k=`# Sources and verification

The official documentation at **code.claude.com/docs** is the source of truth; where it disagrees with the study inputs, the docs won. Checked: 23 December 2026. Docs change quickly: re-check anything version-specific.

## Conflicts between the inputs and the docs

| Input said | Docs say | Handled |
|---|---|---|
| \`/compress\` exists (task brief) | not a command | marked as non-existent; use \`/compact\` |
| npm is the main install path | the **native installer** is the recommended method; the npm package installs the same binary | npm kept as main path, native installer documented as the recommendation |
| "Node 18" minimum | confirmed (older Node: \`EBADENGINE\` warning, install still completes) | kept |
| (not in the inputs) npm 12 | npm 12 skips postinstall by default → \`claude native binary not installed\` | added the npm 12 fix, as your brief asked |
| \`AGENTS.md\` v2.1.277 | confirmed; plus: before v2.1.281 some sessions (Bedrock, telemetry off) could not load it | added |
| Video: "Claude Code is \`clot\`", "\`cloud.md\`", "\`workree include\`", etc. | speech-to-text errors | corrected to \`claude\`, \`CLAUDE.md\`, \`.worktreeinclude\` |
| Video: \`.claude/commands/\` as a folder to use | merged into skills; still works; **skill wins** on a name clash | documented |
| Cheat sheet "default on 5.5 models: medium" | confirmed for Opus 5.5 / Sonnet 5.5 / Haiku 5.5 family default effort | kept |

## Unverified or deliberately limited

- **Official-marketplace plugin list** beyond \`commit-commands\` came from an installed copy, not a docs page (see *Reference → Plugins*).
- **winget package id** \`OpenJS.NodeJS.LTS\` and the **nvm** install route are standard but are not from Anthropic docs. nvm's version number is intentionally not given: copy the current command from its README.
- **\`~/.npm-global\` prefix** fix for \`EACCES\` is standard npm practice, not from the Claude docs (which point to native-installer fallback).
- The **settings keys** table is a selection; the reference documents many more.
- **Cheat-sheet-only items** not separately checked against a docs page: \`AskUserQuestion\` behaviour details, "Opus, then Sonnet" as a recommendation (a habit, not a documented rule), "held-back data", "pin, then break" (practices, not features).
- **RICE** is a prompting mnemonic, not an Anthropic feature.
- Version numbers in this guide (v2.1.277, v2.1.281, v2.1.283, v2.1.295, v2.1.327, and npm 12) are copied from the docs as of the check date.

## Inputs reviewed

\`docs/input/Claude-code-cheatsheet.jpeg\`, \`Claude-code-301-cheatsheet.jpeg\`, \`claude-code-topics-content.md\`, \`claude-code-topics-detailed-content-transcript.txt\`. No secrets, internal URLs or company-specific material were found. The cheat-sheet screenshots (which contain a desktop menu bar) are **not** published; their content is re-typed.

## Documentation pages used

- Setup: <https://code.claude.com/docs/en/setup>
- Troubleshoot installation: <https://code.claude.com/docs/en/troubleshoot-install>
- Memory (CLAUDE.md, AGENTS.md, rules, auto memory): <https://code.claude.com/docs/en/memory>
- Settings: <https://code.claude.com/docs/en/settings>, reference: <https://code.claude.com/docs/en/settings-reference>
- Permissions: <https://code.claude.com/docs/en/permissions>
- Skills: <https://code.claude.com/docs/en/skills>
- Subagents: <https://code.claude.com/docs/en/sub-agents>
- Hooks: <https://code.claude.com/docs/en/hooks>
- MCP: <https://code.claude.com/docs/en/mcp>
- Worktrees: <https://code.claude.com/docs/en/worktrees>
- Plugins: <https://code.claude.com/docs/en/plugins>, create: <https://code.claude.com/docs/en/plugins/create>
- Marketplaces: <https://code.claude.com/docs/en/plugin-marketplaces>, host: <https://code.claude.com/docs/en/plugins/host-marketplace>
- Commands: <https://code.claude.com/docs/en/commands>
- Goal: <https://code.claude.com/docs/en/goal>
- Interactive mode / permission modes: <https://code.claude.com/docs/en/interactive-mode>, <https://code.claude.com/docs/en/permission-modes>
`,A=`# Hardware requirements and architectures

*Specs and prices as of 31 December 2026. Sources on the last page. Ceilings here are arithmetic, not benchmarks.*

**One sentence to hold on to:** memory **capacity** decides whether a model runs. Memory **bandwidth** caps how fast it generates. Compute mostly decides how fast it reads your prompt.

\`\`\`flow
llm-capbw
\`\`\`

## Two architectures

- **Discrete:** CPU and GPU are separate chips with **separate memory**. Examples: RTX, Radeon.
- **Unified:** CPU and GPU share **one memory pool**. Examples: Apple silicon, DGX Spark, Ryzen AI Max.
- Everything else (PCIe, NVLink-C2C, CUDA, ROCm) is a detail of how these two work.

## 1. Discrete GPU + CPU

\`\`\`flow
llm-discrete
\`\`\`

- **Two memory pools**
  - VRAM on the card: fast (about 450 to 1,800 GB/s) but small (8 to 32 GB on consumer cards). Fixed at purchase.
  - System RAM: large and upgradeable but slow (DDR5 dual channel, about 96 GB/s).
- **The PCIe link** is the only road between them.
  - What it is: a serial bus on the motherboard. A GPU normally uses 16 lanes (x16).
  - Standard per-direction rates: PCIe 4.0 x16 is about 32 GB/s, PCIe 5.0 x16 about 64 GB/s.
  - That is roughly 15 to 50 times slower than VRAM itself.
- **When the model fits in VRAM, PCIe is almost idle.** It carries the one-time load, then only tokens and small activations.
- **When it does not fit, you "offload layers"** (llama.cpp \`-ngl\`; Ollama and LM Studio "offload to CPU").
  - Layers in RAM run on the CPU at RAM speed, or their weights cross PCIe every token.
  - Either way that fraction runs at RAM or PCIe speed, not VRAM speed.

\`\`\`flow
llm-pcie
\`\`\`

### Worked example: a 40 GB model on an RTX 5090

- The 5090 has 32 GB, so about 28 GB of weights go to VRAM and 12 GB spill to DDR5.
- **Times add, not bandwidths.**

\`\`\`text
t_vram = 28 GB / 1792 GB/s = 0.0156 s
t_ram  = 12 GB /   96 GB/s = 0.1250 s
ceiling = 1 / (0.0156 + 0.125) = about 7.1 tok/s
\`\`\`

- The 30% of weights in RAM take **89%** of the time.
- The model "looks like" it should reach 1792 / 40 = 45 tok/s. It cannot, because it does not fit.

\`\`\`flow
llm-spill
\`\`\`

### Multi-GPU on consumer cards

- Consumer cards have no NVLink. Layers are split across cards (pipeline split) and activations hop over PCIe.
- It adds **capacity**, not single-user speed: one token still passes through the cards in turn.
- Example: 42 GB across two RTX 3090s (936 GB/s each) has a ceiling near 936 / 42 = 22 tok/s, not 44.

## 2. Unified memory

- **No VRAM, no PCIe between CPU and GPU.** Both processors address the same physical memory.
- **Why it matters:** the model's size, not raw compute, is usually the binding constraint. A single pool of 128 GB or more lets big models load at all.
- **The trade-off:** bandwidth per pool is usually lower than top discrete VRAM.

### 2a. Apple silicon

\`\`\`flow
llm-apple
\`\`\`

- **Memory on the package.** LPDDR5X chips sit next to the SoC with a very wide interface. Short distance plus wide bus gives high bandwidth at low power. The cost: RAM is soldered and cannot be upgraded.
- **One address space.** A buffer the CPU allocates has the same address for the GPU. No copy RAM to PCIe to VRAM: the GPU just gets a pointer.
- **Hardware coherency.** The fabric and shared system cache keep all processors consistent. Software does not manage transfers.
- **Bandwidth grows with tier** because bigger chips have wider memory interfaces.

| Chip (Mac Studio, 2026) | Memory options | Bandwidth |
|---|---|---|
| M5 Max, 32-core GPU | 36 GB | 460 GB/s |
| M5 Max, 40-core GPU | 48, 64, 128 GB | 614 GB/s |
| M5 Ultra | 96, 256, 512 GB | 1.2 TB/s |

- **Not all memory is GPU memory.** macOS keeps some for the system and limits how much the GPU can wire down by default. The limit is a software policy and can be raised, but check the current setting for your macOS version.
- **Software:** Metal, with MLX or llama.cpp on top. CUDA-only libraries do not run.

### 2b. NVIDIA DGX Spark (GB10) and NVLink-C2C

\`\`\`flow
llm-spark
\`\`\`

- **What it is:** a 20-core Arm CPU (10 Cortex-X925 + 10 Cortex-A725) and a Blackwell GPU in one package, sharing 128 GB of LPDDR5x at 273 GB/s.
- **NVLink-C2C** ("chip-to-chip") is NVIDIA's on-package link between the CPU and GPU dies.
  - **Coherent:** each side can cache and access the other's memory, so there are no explicit copies.
  - **Not the same as NVLink:** classic NVLink links GPUs to each other across cards. C2C links dies inside one package.
  - **How fast:** NVIDIA's Grace Hopper documentation gives 900 GB/s total bidirectional bandwidth, about **7x** a PCIe 5.0 x16 link. I did not find a published figure for the GB10 in the Spark, so do not assume the same number.
- **Clustering is separate.** Two Sparks connect over ConnectX-7 (200 Gb/s) networking, not NVLink.
- **Strengths:** capacity, CUDA and the full NVIDIA stack, a dev box that matches data center software.
- **Weakness:** 273 GB/s caps decode. A 40 GB model has a ceiling near 6.8 tok/s.
- **Price (NVIDIA US marketplace, 25 Dec 2026):** $6,950 for 128 GB / 4 TB. It launched at $3,999 and rose twice because of memory costs. A 64 GB model also exists.

### 2c. AMD Ryzen AI Max+ 395 (Strix Halo)

\`\`\`flow
llm-strix
\`\`\`

- 16 Zen 5 cores, a Radeon 8060S GPU (40 CUs) and an NPU on one package, sharing up to 128 GB of LPDDR5X-8000 on a 256-bit bus.
- **Bandwidth:** about 256 GB/s theoretical. This is derived from the interface; measured is lower.
- **GPU share of memory depends on the OS:** Windows allows up to 96 GB; a third-party guide reports about 112 GB on Linux with kernel parameters.
- **Software:** ROCm or Vulkan. No CUDA.
- **Price:** AMD's own Ryzen AI Halo developer box is $4,000 (TechPowerUp review). Other mini PCs use the same chip.
- **Why buy it:** the cheapest route to 128 GB on x86. Decode is slow, like the Spark.

## 3. Bandwidth ladder

\`\`\`flow
llm-ladder
\`\`\`

- Read it top to bottom: every step down is where a token gets slower.
- A spilled layer drops from VRAM speed to RAM speed, and PCIe is the narrowest part of the road.

## 4. Capacity versus bandwidth

- **Capacity** answers: *will it load?*
- **Bandwidth** answers: *how fast will it generate?*
- The two are in tension. The biggest pools have lower bandwidth than the fastest small ones.

Ceilings are \`bandwidth / model size\` for a dense model at batch 1. They are **not benchmarks**; real decode is often 60 to 85% of the ceiling.

| Hardware | Memory (GB) | Bandwidth (GB/s) | 20 GB model | 40 GB model |
|---|---|---|---|---|
| RTX 5090 | 32 | 1,792 | 90 | does not fit |
| RTX PRO 6000 | 96 | 1,792 | 90 | 45 |
| RTX 4090 | 24 | 1,008 | 50 | does not fit |
| RTX 3090 | 24 | 936 | 47 | does not fit |
| Radeon AI PRO R9700 | 32 | 640 | 32 | does not fit |
| Radeon RX 9070 XT | 16 | 640 | does not fit | does not fit |
| Apple M5 Ultra | 96 to 512 | 1,200 | 60 | 30 |
| Apple M5 Max (40-core GPU) | 48 to 128 | 614 | 31 | 15 |
| DGX Spark | 128 | 273 | 14 | 7 |
| Ryzen AI Max+ 395 | up to 128 | 256 | 13 | 6 |

The table is produced by \`compare.py\` in the sizing page and the numbers match.

## 5. The 128 GB comparison

- A "128 GB" label hides how different these four routes are.
- Discrete cards reach 128 GB only by **pooling**: layers split across cards over PCIe. That is not one coherent pool, and cross-card traffic taxes every token.

| | Apple Mac Studio M5 Max | DGX Spark | Ryzen AI Max+ 395 | 4x RTX 5090 (pooled) |
|---|---|---|---|---|
| Memory | 128 GB unified | 128 GB unified | 128 GB unified | 4 x 32 GB GDDR7 |
| Bandwidth | 614 GB/s | 273 GB/s | ~256 GB/s | 1,792 GB/s per card |
| CPU-GPU link | on-die fabric | NVLink-C2C | on-package | PCIe per card |
| Software | Metal, MLX | CUDA | ROCm, Vulkan | CUDA |
| Verified price | check apple.com | $6,950 | $4,000 (AMD box) | 4 x ~$7,000 GPUs alone |

- **RTX 5090 street price:** $6,999.99 at Newegg on the date checked, against a $1,999 launch MSRP. A memory shortage inflated 2026 GPU prices.
- **RTX PRO 6000 (96 GB):** about $17,000 on trackers (lowest seen $16,999).
- **Mac Studio M5 Max 128 GB:** I could not verify the exact US price. Sources conflict, so check Apple.

## 6. Reading the table

- **Cheapest 128 GB box:** Strix Halo.
- **Fastest decode at 128 GB:** Apple (614 GB/s, more than 2x Spark or Strix Halo).
- **Fastest if it fits in one card:** RTX, by far, but only 32 GB per card.
- **Best software ecosystem:** NVIDIA (CUDA), then Apple for inference, then AMD.

**Try it:** \`Sizing math\` has the script. Change the bandwidth and model size and compare against your own \`llama-bench\` run.
`,j=`# Inference fundamentals

What happens between typing a prompt and getting the next token, and why the hardware cares. This page builds the mental model. The next page, [Building an engine](#/learn/inference/02b-engine-walkthrough), implements the first steps in C++ and CUDA.

## What is inference?

- **Inference** is using a trained model on new input to produce a prediction.
- **For a causal LLM** the prediction is a **score for every possible next token**. You pick one, append it, and run the model again.
- **Training** adjusts the weights from examples and an objective. **Inference** keeps the weights fixed.
- **Loading a model file is only the start.** The file does not execute itself.

\`\`\`flow
llm-engine-parts
\`\`\`

*Click a node. Four things make a running model.*

| Part | What it is | Changes when? |
|---|---|---|
| **Architecture** | The blueprint: which operations, in what order, with what shapes | Never, for a model family |
| **Weights** | Learned numbers the operations use (\`model.safetensors\`) | Only in training |
| **Activations** | Temporary values produced for this prompt as it flows through | Every request |
| **Inference engine** | The program that loads weights, implements the architecture, manages memory and runs the operations | When you swap engines |

- **Predicts a token, not a word.** A token can be a word, part of one, punctuation or a byte piece.
- **The engine can change the numbers** if it changes precision, operation order or sampling. Its job is to run the intended computation correctly and efficiently.

### The chef analogy

\`\`\`flow
llm-chef
\`\`\`

- **Training is culinary school:** the chef learns. That learning is the weights.
- **Inference is cooking a meal** from new ingredients with what was learned.
- **The engine is the kitchen:** equipment, space and process. A better kitchen serves more meals, faster, with less waste.
- **Where it breaks down:** the real program follows exact numerical operations. You need the blueprint **and** the weights. A raw weight file cannot run like an executable, and an empty architecture has nothing learned to apply.

## Why an inference engine at all?

Even with the weight file in hand you still need code to:

1. **Read** the tensor metadata and place the weights where computation can use them.
2. **Tokenize:** turn text into the token IDs this model expects.
3. **Run the operations** in the model's exact order, with the right tensor shapes.
4. **Keep intermediate values** and, soon, the attention KV cache in memory.
5. **Choose a next token** and translate its ID back to text.

- **Serving adds more:** latency for one prompt, throughput across prompts, and GPU memory use.
- **That is why the engine matters** even when the model is already trained. llama.cpp, vLLM and the others on the [engines page](#/learn/inference/05-engines) are different answers to these problems.

## The whole trip

\`\`\`flow
llm-trip
\`\`\`

\`\`\`text
text prompt
  -> tokenizer -> token IDs
  -> embedding lookup -> hidden vectors
  -> 16 Transformer layers -> final hidden vector
  -> output scores for vocabulary tokens
  -> choose next token ID -> tokenizer decode -> text
\`\`\`

*The loop at the bottom is generation: the new token is appended and the trip runs again.*

### The shapes, for Llama 3.2 1B Instruct

| Stage | Shape | Note |
|---|---|---|
| Token IDs | \`[T]\` | \`T\` = number of prompt tokens |
| Embeddings | \`[T, 2048]\` | hidden width 2048 |
| Inside each of 16 layers | \`[T, 2048]\` | attention then MLP, width preserved |
| Final RMSNorm | \`[T, 2048]\` | |
| Vocabulary scores (logits) | \`[T, 128256]\` | 128,256 vocabulary entries |

- **Logits are scores, not words.** Greedy decoding takes the largest with \`argmax\`. Other strategies may not.
- **Only the last row matters when generating.** The model can compute scores at every prompt position, but an engine applies the final norm and LM head only to the last row, because that row predicts the first response token. It saves a lot of work.
- **Order matters.** RMSNorm, Q/K/V projections, RoPE, masked attention, residual additions and the MLP are **not** interchangeable.

### Inside one decoder layer

\`\`\`flow
llm-layer
\`\`\`

- **Sixteen of these** run in sequence. Each has its own weights.
- **Grouped-query attention:** 32 query heads share 8 key/value heads, so each KV head serves 4 query heads. This is what shrinks the KV cache.
- **Residual adds** carry the layer input forward so each block only has to learn a correction.
- **Attention scores** are scaled by \`1 / sqrt(64) = 0.125\` for 64-wide heads.

## Why C++ and CUDA?

- **Speed, and visibility of the hardware.** C++ handles the host side: file loading, tokenizer, allocations, kernel launches. CUDA expresses numerical work for an NVIDIA GPU. See [Hardware](#/learn/inference/01-hardware) for CUDA versus ROCm.
- **LLM work is mostly matrix multiplication** and other operations over huge arrays, which gives a GPU plenty of parallel work.
- **Not every GPU task beats the CPU.** Moving data between CPU memory and GPU memory costs time, so:
  - Load the large, mostly fixed weights to VRAM **once**.
  - Keep intermediate activations in VRAM between operations.
  - Send only small inputs, such as token IDs, each request.

\`\`\`flow
llm-hostdev
\`\`\`

| Term | Meaning |
|---|---|
| **Host** | The CPU and its RAM. Opens files, parses metadata, tokenizes, schedules work |
| **Device** | The GPU and its VRAM. Holds tensors; CUDA kernels do the math |
| **Kernel** | A function launched on the GPU and run by many lightweight threads at once |


## Prefill and decode

An autoregressive LLM generates text in **two phases**. They stress different parts of the hardware.

\`\`\`flow
llm-phases
\`\`\`


| Phase | What happens | Usual limit |
|---|---|---|
| **Prefill** | All prompt tokens are processed in parallel | Compute (matrix-matrix multiplication) |
| **Decode** | One token per step, per sequence | Memory bandwidth |

- **Prefill** produces the first token and fills the KV cache. It decides **time to first token (TTFT)**. Each layer keeps its K and V values for every prompt position.
- **Decode** repeats until the answer ends. It decides the **tokens per second** you feel while reading. Each step appends one token and **reuses the cached K and V** instead of recomputing the whole prompt.

## Why decode is bandwidth-bound

- For each new token a dense model reads nearly **all of its weights**.
- At batch size 1 each weight is used about once per token.
- A matrix-vector product on FP16 does about 2 FLOPs per 2 bytes read: roughly **1 FLOP per byte**.
- A modern GPU can do far more than one FLOP in the time it takes to fetch a byte, so it **waits on memory**.
- That is why bandwidth, not compute, sets the decode ceiling.

## Batching

- With B concurrent requests, **one read of the weights serves B tokens**.
- Total throughput rises with B until compute, KV cache bandwidth or memory capacity becomes the limit.
- **Single user:** you are at B = 1, so bandwidth rules.
- **Many users:** batching raises aggregate tok/s, which is why vLLM and SGLang exist (continuous batching).
- Per-user speed usually falls a little as B grows.

## KV cache

- **What:** keys and values stored for every past token, in every layer, so they are not recomputed.
- **Why it matters:** it grows with **context length** and with **concurrent users**.

\`\`\`flow
llm-kv
\`\`\`

- **Grouped-query attention (GQA)** uses fewer KV heads than query heads, which shrinks the cache. Llama 3.1 8B and Llama 3.3 70B both use 8 KV heads.
- **Long context** also adds KV reads to each decode step, so speed falls as context grows.
- **KV cache can be quantized** (for example to 8-bit), separately from the weights.

## Dense versus mixture of experts (MoE)

- **Dense:** every weight is read per token.
- **MoE:** only the **active experts** are read per token, so decode can be fast.
- **But all experts must still fit in memory.** That is why an MoE model can decode fast and still need a large machine.

## Where each hardware part matters

| Concern | Limited by |
|---|---|
| Will it load? | Memory capacity |
| Decode tok/s | Memory bandwidth |
| Prefill, TTFT | Compute |
| Concurrent users | Capacity (KV) and bandwidth |

## Causal masking

- **Rule:** when predicting the next token, a position may use tokens at that position or **earlier**. It must not see later text.
- **During prefill** the mask is applied to the attention scores so the whole prompt can be processed in parallel without leaking the future.
- **RoPE does not do this.** It injects position information; the causal mask handles permission separately.

## Sampling: from scores to a token

- **Greedy:** \`argmax\` of the logits. Deterministic.
- **Sampling:** temperature, top-k, top-p and similar rules choose among high-scoring tokens. The same prompt can then give different text.
- **The engine's role:** produce the logits faithfully. How you choose from them is a separate, cheap step.

## Where to go next

- **Follow the code, in order:**
  - [Load, embed, normalize, rotate](#/learn/inference/02b-engine-walkthrough): weights, embedding gather, RMSNorm and RoPE kernels.
  - [Projections, attention, feed-forward, first token](#/learn/inference/02c-engine-attention-mlp): Q/K/V with cuBLAS, causal softmax, SwiGLU, the LM head.
  - [Decode, KV cache, batching, paging](#/learn/inference/02d-engine-decode-batching): token-by-token generation and serving many requests.
- **Size a model:** [Sizing math](#/learn/inference/03-sizing).
`,M=`# Building an engine: load, embed, normalize, rotate

A worked path through the first four steps of a small inference engine written in C++ and CUDA. It targets **one model**, Llama 3.2 1B Instruct, so shapes are fixed and the code stays readable. It is a teaching engine, not a vLLM replacement.

- **Read it as a map.** Each section is one milestone: load the weights, gather embeddings, normalize, rotate Q and K.
- **Concepts first** are on [Inference fundamentals](#/learn/inference/02-fundamentals).
- **CUDA snippets** below come from the author's notes. They were not compiled here; the arithmetic around them was, in the script at the end.
- **Later milestones** continue on [projections, attention, feed-forward](#/learn/inference/02c-engine-attention-mlp) and [decode, KV cache, batching](#/learn/inference/02d-engine-decode-batching).

\`\`\`flow
llm-layer
\`\`\`

*The decoder layer every milestone is heading toward. Steps 1 (RMSNorm) and 3 (RoPE) are written here.*

## Milestone 1: load the weights

### The model in numbers

| Setting | Value |
|---|---|
| Hidden size | 2048 |
| Layers | 16 |
| Query heads / KV heads | 32 / 8, head size 64 |
| MLP width | 8192 |
| Vocabulary | 128,256 |
| RMSNorm epsilon | 1e-5 |
| RoPE theta | 500,000 |
| Stored dtype | BF16 |
| Tied embeddings | **true**, per the model's \`config.json\` |

- **Tied embeddings matter for a loader.** When \`tie_word_embeddings\` is true, the output layer (\`lm_head\`) reuses the embedding table. The printed architecture still shows an \`lm_head\` linear layer, but the file may hold **no separate \`lm_head.weight\`**. Print the header and check before you look for one. *(Config values read from a public mirror of the model's \`config.json\`; confirm against the file you download.)*
- **The architecture tells you** the operations, shapes and types. **It does not tell you** the order of operations, or the dtype. For the dtype, read the model card or config: BF16.

### What a BF16 number is

| Format | Sign | Exponent | Fraction | Max magnitude |
|---|---|---|---|---|
| FP32 | 1 | 8 | 23 | about 3.4 x 10^38 |
| BF16 | 1 | 8 | 7 | about 3.4 x 10^38 |

- **Same exponent width** means the same range. BF16 has fewer fraction bits, so it represents fewer distinct values and rounds more coarsely.
- **Half the memory** of FP32 for weights.
- **Engines often compute in FP32** for reductions and arithmetic, then round the stored result back to BF16. The kernels below do exactly that.

### The SafeTensors file

\`\`\`flow
llm-safetensors
\`\`\`

- **Header size:** 8 bytes, an unsigned 64-bit little-endian integer.
- **JSON header:** one key per tensor name. Each value has:
  - \`dtype\`: the stored data type
  - \`shape\`: the dimensions
  - \`data_offsets\`: \`[start, end)\` of that tensor's bytes, relative to the start of the data section
- **Tensor data:** the raw bytes, back to back.
- **Tensor names** are worth printing once. Each of the 16 layers has **9 tensors**: \`q_proj\`, \`k_proj\`, \`v_proj\`, \`o_proj\`, \`gate_proj\`, \`up_proj\`, \`down_proj\` and two RMSNorm weights.

### The loading steps

\`\`\`flow
llm-load
\`\`\`

| Step | Detail |
|---|---|
| **Open** | \`std::ifstream\` with \`ios::binary\`, so no byte is translated. Text mode can rewrite line endings and corrupt offsets |
| **Header size** | \`.read(&size, 8)\` into a \`uint64_t\` |
| **JSON text** | \`.read\` that many bytes into a \`std::string\` pre-sized with \`\\0\`. The file pointer is already at the header start |
| **Parse** | \`json::parse\`. Loop the header with a structured binding. Take \`data_offsets[0]\` into an \`unordered_map<string, uint64_t>\` and track the **max end offset** |
| **Tensor data** | One \`.read\` of \`max_offset\` bytes into a \`vector<char>\` |
| **To the GPU** | \`cudaMalloc\` one block, then \`cudaMemcpy\` host to device |
| **Pointers** | \`base + offset\` for each tensor, stored in a struct |

- **Why read the header at all:** you cannot keep reading the file during inference (far too slow). You need sizes and offsets to copy everything once, and names to find tensors later.
- **Why the max offset:** the header size is known, but the size of the raw weights is not until you have seen every tensor's end.
- **Pass the weights struct by reference** into the loader, because the rest of the program needs it.

### Hashmap versus struct

| Approach | Cost in the hot loop | Verdict |
|---|---|---|
| Hashmap of name to pointer | Build a string, hash it, look it up, **for every tensor in every layer in every step** | Fine for loading, slow for inference |
| Struct with typed pointers and 16-element arrays | One array index | Do the work once at load time |

- **Why a struct is safe here:** the engine targets one architecture, and the header was printed to learn the names.
- **Trade-off:** this loader does not infer a generic architecture from a checkpoint.

### Host memory and device memory

- **Host:** DRAM next to the CPU, plus small, fast on-chip cache.
- **Device:** VRAM on the GPU, plus small, fast on-chip memory.
- **The GPU cannot read host DRAM directly** in this model of the program, so data is copied: CPU DRAM to GPU VRAM.
- **On the CPU** you compute the element count and multiply by the element size to get bytes.
- **On the GPU** you \`cudaMalloc\` space and \`cudaMemcpy\` into it. The pattern mirrors \`malloc\` and \`memcpy\` in C.

\`\`\`flow
llm-hostdev
\`\`\`

## Milestone 2: embedding gather

- **Goal:** turn token IDs into the activation vectors the layers need.
- **Token IDs are labels, not magnitudes.** ID 9906 is not "close to" 9907 in any useful sense. Use the ID as an **address** into the embedding table.
- **The table:** \`[128256, 2048]\` BF16. One row per token. The values were learned in training, so inference just **selects rows**.

\`\`\`text
token IDs = [2, 0]

embedding table              activations after the gather
row 0: [0.1 0.2 0.3 0.4]     row 0: [0.9 1.0 1.1 1.2]   <- table row 2
row 1: [0.5 0.6 0.7 0.8]     row 1: [0.1 0.2 0.3 0.4]   <- table row 0
row 2: [0.9 1.0 1.1 1.2]
\`\`\`

- **No multiplication.** That is why it is called a lookup or **gather**.
- **Shapes:** IDs \`[T]\`, table \`[128256, 2048]\`, activations \`[T, 2048]\`.
- **Where the table lives:** it was copied to the GPU once at startup. \`weights.embed_tokens = base + offsets["model.embed_tokens.weight"]\`. Never copy it per prompt.

### Host setup (prefill)

\`\`\`cpp
int *token_id_gpu = nullptr;
cudaMalloc(&token_id_gpu, token_ids.size() * sizeof(int));
cudaMemcpy(token_id_gpu, token_ids.data(),
           token_ids.size() * sizeof(int), cudaMemcpyHostToDevice);

__nv_bfloat16 *activations_gpu;
cudaMalloc(&activations_gpu, token_ids.size() * 2048 * sizeof(__nv_bfloat16));

launchEmbeddingGather(token_id_gpu, weights.embed_tokens,
                      activations_gpu, token_count);
\`\`\`

- **Cheap copy:** a prompt's IDs are a few integers. The weights are gigabytes.
- **Weights versus activations:** the table holds fixed learned weights. The activation buffer holds prompt-dependent working values and changes every prompt.
- **Current engine:** later versions keep shared scratch buffers instead of allocating per call. The kernel is the same.

### What a kernel is

- A normal C++ function runs on the CPU as one instruction stream.
- A **CUDA kernel** is launched once and run by **many threads** at the same time, each on a small independent piece of work.
- **Embedding gather is an ideal first kernel:** every output value is independent. One thread per output value, no coordination. This is called *embarrassingly parallel*.

\`\`\`flow
llm-gather
\`\`\`

### The kernel

\`\`\`cpp
__global__ void embeddingGatherKernel(const __nv_bfloat16 *embed_tokens,
                                      __nv_bfloat16 *activations_gpu,
                                      const int *token_id_gpu,
                                      int token_count)
{
    const int index = blockIdx.x * blockDim.x + threadIdx.x;   // unique per thread
    const int total_values = token_count * 2048;
    if (index >= total_values) return;                         // extra threads exit

    int token_position = index / 2048;                         // row in the prompt
    const int hidden_index = index % 2048;                     // column
    const int token_id = token_id_gpu[token_position];         // which table row
    activations_gpu[index] = embed_tokens[token_id * 2048 + hidden_index];
}
\`\`\`

| Piece | Meaning |
|---|---|
| \`__global__\` | Launched from the host, runs on the GPU |
| \`threadIdx.x\`, \`blockIdx.x\`, \`blockDim.x\` | Position in the block, position of the block in the grid, threads per block |
| \`index\` | The flattened position this thread owns |
| bounds check | The launcher rounds blocks up, so the last block can contain threads with nothing to do. Without the check they would read or write past the buffer |
| \`token_position\` versus \`token_id\` | Position is where the token sits in the prompt. ID is which vocabulary row to fetch |

- **Flatten and unflatten:** memory is flat. Division gives the row, modulo gives the column. Index 4099 is position 2, column 3.
- **Hard-coded 2048:** right for this model. A general engine reads it from the config.

### The launcher

\`\`\`cpp
const int threads_per_block = 256;
const int blocks = (total_values + threads_per_block - 1) / threads_per_block;
embeddingGatherKernel<<<blocks, threads_per_block>>>(embed_tokens, activations_gpu,
                                                     token_id_gpu, token_count);
\`\`\`

- **Ceiling division:** 2,050 values need 9 blocks, launching 2,304 threads, 254 of them idle. The bounds check covers them.
- **256 is a normal starting block size,** not a magic one. Tune later. Correctness and a clear mapping first.
- **Launches are asynchronous.** \`cudaGetLastError()\` reports whether the launch was accepted. A later \`cudaDeviceSynchronize()\` waits and can surface an execution error.
- **Why a separate launcher:** \`main\` can say "run the gather" without the CUDA details, launch geometry stays beside its kernel, and streams or tuning can change later.

### Why it runs well

- **Almost no math:** one BF16 read and one BF16 write per value. It is a memory-movement kernel.
- **Coalesced access:** adjacent threads read adjacent values of one row. Because 256 divides 2048, a block stays inside one row. The hardware combines those reads into few memory transactions.
- **What it does not do:** the same token gets the same raw row wherever it appears. Context comes later, from attention.

## Milestone 3: RMSNorm

- **Where:** first operation inside each layer (and again before the MLP, and once at the end). It runs **independently for each token's vector**, so input and output are both \`[T, 2048]\`.
- **It does not** look up IDs or copy the table.

### The formula

\`\`\`text
mean_square = (x[0]^2 + x[1]^2 + ... + x[D-1]^2) / D
inverse_rms = 1 / sqrt(mean_square + eps)
y[j]        = x[j] * inverse_rms * g[j]          D = 2048, eps = 1e-5
\`\`\`

- **What becomes 1:** the vector's **root mean square**, before the learned scale. Individual values can still be above 1. It does not subtract the mean.
- **\`g\`:** one learned weight per column, the same for every token in this layer. Each layer has its own \`input_layernorm\` and \`post_attention_layernorm\` weights, plus a final norm.
- **\`eps\`:** prevents division by zero.
- **Example** with \`x = [1, 2, 3, 4, 5]\` and \`g\` all 1: mean square 11, RMS 3.3166, output about \`[0.302, 0.603, 0.905, 1.206, 1.508]\`.
- **Direction:** dividing by one scalar keeps direction. A different learned \`g[j]\` per column can change it. Read RMSNorm from the formula, not from an analogy.

| | LayerNorm | RMSNorm |
|---|---|---|
| Subtracts the mean | yes | no |
| Needs | sum and sum of squares | **sum of squares** |
| Learned scale | yes | yes |

- **Why normalize:** deep stacks of layers benefit from each projection seeing a controlled input scale. Implement it because Llama expects it.

### The parallelism problem

- Every output needs the sum of **all 2048 squares** for its token, so threads must cooperate. Embedding gather needed no cooperation.
- **Mapping:** one **block per token**, 1,024 threads per block, each thread handling **two** values.

\`\`\`cpp
rmsNormKernel<<<token_count, 1024>>>(input, output, norm_weights);
\`\`\`

\`\`\`flow
llm-rmsnorm
\`\`\`

### The kernel, step by step

\`\`\`cpp
const int tid  = threadIdx.x;
const int base = blockIdx.x * 2048;
const float x0 = __bfloat162float(input[base + tid]);
const float x1 = __bfloat162float(input[base + tid + 1024]);

__shared__ float partial[1024];
partial[tid] = x0 * x0 + x1 * x1;
__syncthreads();

for (int i = blockDim.x / 2; i > 0; i >>= 1) {
    if (tid < i) partial[tid] += partial[tid + i];
    __syncthreads();
}

if (tid == 0) partial[0] = rsqrtf(partial[0] / 2048.0f + 1.0e-5f);
__syncthreads();

const float inverse_rms = partial[0];
output[base + tid]        = __float2bfloat16(x0 * inverse_rms * __bfloat162float(norm_weights[tid]));
output[base + tid + 1024] = __float2bfloat16(x1 * inverse_rms * __bfloat162float(norm_weights[tid + 1024]));
\`\`\`

| Step | What it does |
|---|---|
| Two loads | Thread \`tid\` reads columns \`tid\` and \`tid + 1024\` of its token |
| \`__shared__\` | Memory visible to every thread in the block |
| FP32 partials | Convert BF16 to FP32 so the sum loses less precision |
| \`__syncthreads()\` | Block-wide **barrier**: all threads finish writing before anyone reads a neighbor. Threads continue afterward; it is not a join |
| Tree reduction | Halve the number of live sums each round: 512, 256, ... 1. **Ten rounds**, not 1,023 serial additions |
| Barrier in every round | Otherwise thread 0 could read \`partial[256]\` before it was updated |
| Thread 0 | Compute \`rsqrtf\` (1 / sqrt) once for the token |
| All threads | Multiply by \`inverse_rms\` and the learned weight, write BF16 |

- **Tree reduction picture:** with eight numbers: four pair-adds, then two, then one. Three rounds instead of seven serial steps.
- **Errors:** \`launchRmsNorm\` returns \`cudaGetLastError()\`, which catches launch problems. Execution errors appear at a later synchronize.
- **Assumption:** 1,024 threads per block is the usual hardware maximum. Check your device.

## Milestone 4: RoPE (rotary position embedding)

- **Problem:** an embedding row is the same wherever a token occurs, but order matters. Attention needs position information.
- **Idea:** **rotate** the query and key vectors by an angle that depends on position.
- **Which vectors:** the **Q and K activations** produced by the projections, not the learned weights. **V is not rotated.**

\`\`\`text
hidden states -> RMSNorm -> Q, K, V projections
              -> rotate Q and K with RoPE (V untouched)
              -> Q.K scores -> causal mask -> softmax -> weights x V
\`\`\`

### The two-number picture

Position \`p\` gives a pair \`(x0, x1)\` the angle \`p * omega\`. Ordinary 2D rotation:

\`\`\`text
x0' = x0 * cos(p*omega) - x1 * sin(p*omega)
x1' = x0 * sin(p*omega) + x1 * cos(p*omega)
\`\`\`

- **Position 0** has angle 0, so nothing changes. Positions are **zero-based**.
- **Each pair has its own frequency** \`omega\`.

### Why the dot product sees relative distance

\`\`\`text
(R(m*w) q) . (R(n*w) k) = q^T R(m*w)^T R(n*w) k = q^T R((n - m)*w) k
\`\`\`

- \`R(a)^T = R(-a)\`, so the score depends on the **offset** \`n - m\`, even though each vector was rotated by its **absolute** position.
- **Worked numbers:** \`q = (2, 1)\` at position 2, \`k = (3, 4)\` at position 5, \`omega = 0.1\`. Rotated: \`q' = (1.7615, 1.3774)\`, \`k' = (0.7150, 4.9486)\`, dot 8.0758. Shift both positions by the same amount and the dot is unchanged (the script below checks this).
- **That 8.0758 is one pair's contribution.** A full head sums all 32 pairs, divides by \`sqrt(64)\`, applies the causal mask, then softmax.
- **RoPE does not replace the causal mask.** Note the example compares a query at 2 with a key at 5, which a causal model would mask as the future.

### A real head: 32 pairs, half split

\`\`\`text
head = [q0 q1 ... q31 | q32 q33 ... q63]
pairs: (q0,q32) (q1,q33) ... (q31,q63)
\`\`\`

- **Not adjacent pairs.** Llama's layout pairs index \`i\` with \`i + 32\`. The kernel uses \`second_index = first_index + head_size / 2\`.
- **Results go back to the same two slots.** Tiny check: head \`[2, 5, 3, 7]\` at position 3 with frequencies 0.1 and 0.01 becomes \`[1.024, 4.788, 3.457, 7.147]\`.

\`\`\`flow
llm-rope
\`\`\`

### The real frequencies

\`\`\`text
omega_i = 1 / (theta ^ (2i / head_size))        theta = 500000, head_size = 64, i = 0..31
angle(position, i) = position * omega_i
wavelength = 2*pi / omega                        (in token positions)
\`\`\`

- **Pair 0** has omega 1 and turns fast. **Pair 31** is about 3 x 10^-6 and barely turns.
- **Large frequency, short wavelength.** The 0.1 and 0.01 in the examples are for learning the math, not this model's values.

### Llama 3 frequency scaling

\`\`\`flow
llm-ropescale
\`\`\`

| Original wavelength | Scaled frequency | Pairs here |
|---|---|---|
| under 2048 | unchanged | 0 to 14 |
| 2048 to 8192 | blend: \`(1 - s) * omega/32 + s * omega\`, \`s = (8192/wavelength - 1) / 3\` | 15 to 17 |
| over 8192 | \`omega / 32\` | 18 to 31 |

- **Values join smoothly** at both boundaries (\`s = 1\` at 2048, \`s = 0\` at 8192).
- **It is model configuration,** not part of RoPE in general. The config's values: factor 32, low factor 1, high factor 4, original context 8192.
- **Table size:** this engine builds tables for 2,048 positions. A long-context formula does not by itself make it support long prompts.

### Precomputed tables

- **Why:** the same position and pair are reused across heads and layers. Compute \`cos\` and \`sin\` once on the CPU.
- **Shape:** \`[max_positions, 32]\`, FP32, copied to the GPU once.
- **Caller's job:** position IDs must be in range. The launcher checks pointers and shapes, not every position ID.

### The kernel, from one thread's view

- **One thread owns one pair,** writes two BF16 values in place, and never needs a barrier.
- **\`projection_size\` is not \`head_size\`:** it is a token's whole Q or K width. Q is 32 x 64 = 2048 (1,024 pairs per token). K is 8 x 64 = 512 (256 pairs).

\`\`\`cpp
const int work_index = blockIdx.x * blockDim.x + threadIdx.x;
const int pairs_per_head  = head_size / 2;
const int pairs_per_token = projection_size / 2;
if (work_index >= token_count * pairs_per_token) return;

const int token_index   = work_index / pairs_per_token;
const int pair_in_token = work_index % pairs_per_token;
const int head_index    = pair_in_token / pairs_per_head;
const int pair_index    = pair_in_token % pairs_per_head;

const int first_index  = token_index * projection_size + head_index * head_size + pair_index;
const int second_index = first_index + pairs_per_head;

const int position    = position_ids[token_index];
const int table_index = position * pairs_per_head + pair_index;
const float c = cos_table[table_index], s = sin_table[table_index];

const float x0 = __bfloat162float(input[first_index]);
const float x1 = __bfloat162float(input[second_index]);
input[first_index]  = __float2bfloat16(x0 * c - x1 * s);
input[second_index] = __float2bfloat16(x0 * s + x1 * c);
\`\`\`

- **Example:** \`work_index = 33\` on Q is token 0, head 1, pair 1, rotating columns 65 and 97.
- **FP32 in the middle,** BF16 at the ends, as in RMSNorm.
- **Apply it to the Q and K projection outputs,** never to the normalized hidden states.
- **Decode:** the same kernel runs with each sequence's **absolute** position in the cache.

## Check the arithmetic (runnable)

This script reproduces the numbers above: a SafeTensors header round trip, parameter counts, the gather's index math, the RMSNorm tree reduction, the RoPE examples, and the frequency regimes. It needs only Python. It does not test CUDA code.

\`\`\`python
import math
import struct

# ---- SafeTensors header: build a tiny file in memory and parse it the way the loader does
import json
header = {"a": {"dtype": "BF16", "shape": [2, 3], "data_offsets": [0, 12]},
          "b": {"dtype": "BF16", "shape": [4], "data_offsets": [12, 20]}}
raw = json.dumps(header).encode()
blob = struct.pack("<Q", len(raw)) + raw + bytes(20)
(hsize,) = struct.unpack("<Q", blob[:8])
parsed = json.loads(blob[8:8 + hsize])
offsets = {k: v["data_offsets"][0] for k, v in parsed.items()}
max_offset = max(v["data_offsets"][1] for v in parsed.values())
print("header bytes:", hsize, "| start offsets:", offsets, "| tensor data bytes:", max_offset)
print("tensor data begins at byte", 8 + hsize, "and the file is", len(blob), "bytes")

# ---- Llama 3.2 1B shapes
D, L, HEADS, KV, HD, FFN, V = 2048, 16, 32, 8, 64, 8192, 128256
per_layer = D * D + D * (KV * HD) * 2 + D * D + 3 * D * FFN + 2 * D
total = V * D + L * per_layer + D
print(f"tensors per layer: 9 | params per layer: {per_layer:,} | total (tied head): {total:,}")
print(f"bf16 size: {total * 2 / 1e9:.2f} GB | untied head would add {V * D:,} params")
print("Q heads per KV head:", HEADS // KV, "| attention scale 1/sqrt(64) =", 1 / math.sqrt(HD))

# ---- embedding gather: flat thread index -> (position, column) -> table row
tokens = [9906, 0, 128255]
T = len(tokens)
for index in (0, 2047, 2048, 4099):
    pos, col = divmod(index, D)
    print(f"index {index:>5}: position {pos}, hidden {col}, reads table[{tokens[pos]}*{D}+{col}] = flat {tokens[pos] * D + col}")
total_values = T * D
threads_per_block = 256
blocks = (2050 + threads_per_block - 1) // threads_per_block
print("ceil-div example: blocks", blocks, "threads", blocks * threads_per_block, "extra", blocks * threads_per_block - 2050)

# ---- RMSNorm: direct formula vs the kernel's 1024-thread tree reduction
x = [1, 2, 3, 4, 5]
ms = sum(v * v for v in x) / len(x)
print("rms example:", [round(v / math.sqrt(ms), 3) for v in x], "| sqrt(mean square) =", round(math.sqrt(ms), 4))

import random
random.seed(0)
vec = [random.uniform(-3, 3) for _ in range(D)]
partial = [vec[t] ** 2 + vec[t + 1024] ** 2 for t in range(1024)]
i, rounds = 512, 0
while i > 0:
    for t in range(i):
        partial[t] += partial[t + i]
    i //= 2
    rounds += 1
direct = sum(v * v for v in vec)
print("tree reduction rounds:", rounds, "| matches direct sum:", math.isclose(partial[0], direct, rel_tol=1e-12))
inv = 1 / math.sqrt(direct / D + 1e-5)
print("rms after scaling (weights = 1):", round(math.sqrt(sum((v * inv) ** 2 for v in vec) / D), 6))

# ---- RoPE: worked examples
def rot(a, b, ang):
    return a * math.cos(ang) - b * math.sin(ang), a * math.sin(ang) + b * math.cos(ang)

q = rot(2, 1, 2 * 0.1)
k = rot(3, 4, 5 * 0.1)
print("q' =", tuple(round(v, 4) for v in q), "k' =", tuple(round(v, 4) for v in k), "dot =", round(q[0] * k[0] + q[1] * k[1], 4))
# relative-position property: shifting both positions leaves the dot product unchanged
def dot_at(m, n, w=0.1):
    a, b = rot(2, 1, m * w), rot(3, 4, n * w)
    return a[0] * b[0] + a[1] * b[1]
print("dot(2,5) =", round(dot_at(2, 5), 6), "| dot(7,10) =", round(dot_at(7, 10), 6), "(same offset 3)")

p0 = rot(2, 3, 3 * 0.1)
p1 = rot(5, 7, 3 * 0.01)
print("half-split head [2,5,3,7] at position 3 ->", [round(v, 3) for v in (p0[0], p1[0], p0[1], p1[1])])

# ---- RoPE: which thread owns which pair (Q projection = 2048 wide)
proj, head_size = 2048, 64
pairs_per_head, pairs_per_token = head_size // 2, proj // 2
work = 33
tok, pit = divmod(work, pairs_per_token)
head, pair = divmod(pit, pairs_per_head)
base = tok * proj + head * head_size
print(f"work_index {work}: token {tok}, head {head}, pair {pair} -> columns {base + pair} and {base + pair + pairs_per_head}")
print("pairs per token: Q", proj // 2, "K", 512 // 2)

# ---- RoPE frequencies with Llama 3 scaling
theta, factor, low, high, orig = 500000.0, 32.0, 1.0, 4.0, 8192
low_wl, high_wl = orig / low, orig / high
regimes = {"unchanged": [], "blended": [], "divided by 32": []}
scaled = []
for i in range(32):
    w = 1 / theta ** (2 * i / head_size)
    wl = 2 * math.pi / w
    if wl < high_wl:
        w2, r = w, "unchanged"
    elif wl > low_wl:
        w2, r = w / factor, "divided by 32"
    else:
        s = (orig / wl - low) / (high - low)
        w2, r = (1 - s) * w / factor + s * w, "blended"
    regimes[r].append(i)
    scaled.append(w2)
print("pair 0: omega", 1.0, "| pair 31: omega", f"{1 / theta ** (62 / 64):.3e}")
for r, idx in regimes.items():
    print(f"  {r:<14} pairs {idx[0]}..{idx[-1]} ({len(idx)})" if idx else f"  {r}: none")
print("angle at position 2047 for pair 0 and pair 31:", f"{2047 * scaled[0]:.1f}", f"{2047 * scaled[31]:.4f}")
\`\`\`

\`\`\`text
header bytes: 130 | start offsets: {'a': 0, 'b': 12} | tensor data bytes: 20
tensor data begins at byte 138 and the file is 158 bytes
tensors per layer: 9 | params per layer: 60,821,504 | total (tied head): 1,235,814,400
bf16 size: 2.47 GB | untied head would add 262,668,288 params
Q heads per KV head: 4 | attention scale 1/sqrt(64) = 0.125
index     0: position 0, hidden 0, reads table[9906*2048+0] = flat 20287488
index  2047: position 0, hidden 2047, reads table[9906*2048+2047] = flat 20289535
index  2048: position 1, hidden 0, reads table[0*2048+0] = flat 0
index  4099: position 2, hidden 3, reads table[128255*2048+3] = flat 262666243
ceil-div example: blocks 9 threads 2304 extra 254
rms example: [0.302, 0.603, 0.905, 1.206, 1.508] | sqrt(mean square) = 3.3166
tree reduction rounds: 10 | matches direct sum: True
rms after scaling (weights = 1): 0.999998
q' = (1.7615, 1.3774) k' = (0.715, 4.9486) dot = 8.0758
dot(2,5) = 8.075764 | dot(7,10) = 8.075764 (same offset 3)
half-split head [2,5,3,7] at position 3 -> [1.024, 4.788, 3.457, 7.147]
work_index 33: token 0, head 1, pair 1 -> columns 65 and 97
pairs per token: Q 1024 K 256
pair 0: omega 1.0 | pair 31: omega 3.014e-06
  unchanged      pairs 0..14 (15)
  blended        pairs 15..17 (3)
  divided by 32  pairs 18..31 (14)
angle at position 2047 for pair 0 and pair 31: 2047.0 0.0002
\`\`\`

- **Parameters:** 1,235,814,400 with tied embeddings, about 2.47 GB in BF16. An untied head would add 262,668,288.
- **Tree reduction:** 10 rounds, equal to the direct sum.
- **RoPE:** the dot product is the same at positions (2, 5) and (7, 10).
- **Frequency regimes:** 15, 3 and 14 pairs.

## Recap

\`\`\`text
Tokenizer creates IDs.
IDs are addresses. Embedding gather selects one learned 2048-value row per ID.
RMSNorm: one block per token, shared-memory tree reduction, inverse RMS times a learned scale.
RoPE: one thread per pair, half-split pairs, cos/sin tables, applied to Q and K only.
Weights load once to the GPU; only small inputs cross the link per request.
\`\`\`

- **Next:** [projections, attention, feed-forward and the first token](#/learn/inference/02c-engine-attention-mlp), then [decode, the KV cache, batching and paging](#/learn/inference/02d-engine-decode-batching).
- **Sizing and memory:** [Sizing math](#/learn/inference/03-sizing).
`,N=`# Building an engine: projections, attention, feed-forward, first token

The second half of one decoder layer, then the whole stack, then a prediction. It continues [Building an engine: load, embed, normalize, rotate](#/learn/inference/02b-engine-walkthrough) and ends with the model's first next-token guess. The same model, Llama 3.2 1B Instruct, and the same caveat apply: CUDA snippets are from the author's notes and were not compiled here; the arithmetic was run (see the end).

- **Where we are:** embedding gather produced \`[T, 2048]\` hidden vectors, and layer 0's input RMSNorm produced \`normalized_gpu\`, also \`[T, 2048]\`.
- **What this page adds:** Q/K/V projections with cuBLAS, attention scores, the causal mask, softmax, value mixing, the output projection and residual, the SwiGLU feed-forward network, 16 layers, the LM head, and argmax.
- **Next page:** [decode, the KV cache, batching and paging](#/learn/inference/02d-engine-decode-batching).

\`\`\`flow
llm-layer
\`\`\`

*The layer this page finishes. Steps 2, 4, 5, 7 and 8 are new here.*

## Milestone 5: Q, K and V projections

\`\`\`flow
llm-qkv
\`\`\`

### What the three projections make

\`\`\`text
normalized hidden states X [T, 2048]
  |- learned Wq -> queries Q [T, 2048] -> 32 heads x 64
  |- learned Wk -> keys    K [T,  512] ->  8 heads x 64
  \`- learned Wv -> values  V [T,  512] ->  8 heads x 64
\`\`\`

- **Weights versus activations:** \`Wq\`, \`Wk\`, \`Wv\` are fixed learned matrices (\`weights.w_q[layer]\` and so on). Q, K and V are **activations**, new for every prompt.
- **Names are roles,** not literal meanings:
  - **Query:** what a token is looking for.
  - **Key:** what it can be matched on.
  - **Value:** the information mixed into the output after scoring.
- **Not literal:** a Q coordinate is not an English question. The projections are learned numerical transformations.
- **Why not compare raw embeddings?** A dot product of raw embeddings measures one kind of similarity. Separate Q and K projections let the model learn **how to ask** and **how to be found**.
- **Directional:** the score for query \`i\` looking at key \`j\` need not equal the score for query \`j\` looking at key \`i\`. The causal mask makes that direction matter.
- **No bias:** these linear layers have \`bias=False\`, and the helper adds none.

### What a projection is

For one normalized vector \`x\` of 2,048 values, each output coordinate is a dot product with **one row** of the weight matrix:

\`\`\`text
q[o] = sum over h = 0..2047 of x[h] * Wq[o, h]        (same form for k and v)
\`\`\`

For all \`T\` tokens, row-major:

\`\`\`text
Q = X x Wq^T     X [T, 2048]   Wq [2048, 2048]   Q [T, 2048]
K = X x Wk^T     X [T, 2048]   Wk [ 512, 2048]   K [T,  512]
V = X x Wv^T     X [T, 2048]   Wv [ 512, 2048]   V [T,  512]
\`\`\`

- **Each token row is independent** at this stage. No token looks at another yet.
- **Toy example:** \`x = [2, 1]\`. A query matrix with rows \`[1, 0]\` and \`[0, 2]\` gives \`q = [2, 2]\`. A key matrix with rows \`[1, 1]\` and \`[1, -1]\` gives \`k = [3, 1]\` for the **same token**. Different matrices choose different learned combinations of the input features.

### Why 32 query heads but 8 K and V heads

\`\`\`text
Q token row: [Q head 0 | Q head 1 | ... | Q head 31]     2048 = 32 x 64
K token row: [K head 0 | ... | K head 7]                   512 =  8 x 64
V token row: [V head 0 | ... | V head 7]                   512 =  8 x 64
\`\`\`

\`\`\`flow
llm-gqa
\`\`\`

- **Grouped-query attention (GQA):** four neighboring query heads share one K head and one V head. \`kv_head = query_head / 4\`.
- **The projection only makes differently sized buffers.** It does not copy a K or V head four times.
- **Benefit:** fewer K/V values to store, which matters as soon as the KV cache exists.

### The host side: buffers and three calls

\`\`\`cpp
q_bytes  = token_count * HIDDEN_SIZE * sizeof(__nv_bfloat16);   // HIDDEN_SIZE = 2048
kv_bytes = token_count * KV_DIM      * sizeof(__nv_bfloat16);   // KV_DIM = 512
cudaMalloc(&q_gpu, q_bytes);
cudaMalloc(&k_gpu, kv_bytes);
cudaMalloc(&v_gpu, kv_bytes);

projectBf16RowMajor(handle, normalized_gpu, weights.w_q[0], q_gpu, T, 2048, 2048);
projectBf16RowMajor(handle, normalized_gpu, weights.w_k[0], k_gpu, T, 2048,  512);
projectBf16RowMajor(handle, normalized_gpu, weights.w_v[0], v_gpu, T, 2048,  512);
\`\`\`

- **With \`T = 3\`:** Q holds 3 x 2048 BF16 values, K and V hold 3 x 512 each.
- **No CPU round trip:** input, weights and outputs are all in VRAM.
- **Check every returned status.** The real code does.

### Why cuBLAS

- **Each output needs a sum over 2,048 inputs,** across \`T\` tokens and hundreds or thousands of columns. That is a large matrix multiplication, not a one-thread-per-value job.
- **\`cublasGemmEx\`** computes \`C = alpha * op(A) * op(B) + beta * C\`. Here \`alpha = 1\`, \`beta = 0\`.
- **Precision:** BF16 inputs, \`CUBLAS_COMPUTE_32F\` accumulation, BF16 output. The result is rounded when stored, so the pipeline is not FP32 end to end.

### The row-major versus column-major puzzle

- **Your buffers are row-major:** a token's features sit side by side.
- **Classic cuBLAS assumes column-major.** You avoid physically transposing big buffers by noticing that the same bytes, read column-major, are the transpose.

\`\`\`flow
llm-cublas
\`\`\`

\`\`\`text
want          Y [T, O] = X [T, H] x W^T           H = 2048, O = 2048 (Q) or 512 (K, V)
same bytes    flat Y  = column-major Y^T [O, T]
so compute    Y^T = W x X^T        cuBLAS gets W as A (OP_T) and X as B (OP_N)
call          (m, n, k) = (O, T, 2048)   lda = 2048   ldb = 2048   ldc = O
\`\`\`

- **Leading dimension** is the distance in **elements** between adjacent columns in cuBLAS's view. It is not a byte count.
- **The flags describe cuBLAS's view,** which is why reading them without the storage layout feels backward.
- **The script at the end** checks this equivalence on a small matrix.

### RoPE, then on to attention

- \`launchRope\` runs on \`q_gpu\` (width 2048) and \`k_gpu\` (width 512), both with head size 64. **\`v_gpu\` is untouched.** RoPE changes Q and K **in place**.
- **Keep straight:**

\`\`\`text
Wq / Wk / Wv = fixed learned weight matrices
Q / K / V    = prompt-dependent activations made by matrix multiplication
Q, K         = rotated by RoPE before token-to-token scores
V            = mixed later with attention probabilities, never rotated
\`\`\`

## Milestone 6: finishing self-attention

\`\`\`flow
llm-attn
\`\`\`

\`\`\`text
Q and K -> scaled token-to-token scores
        -> causal mask -> stable softmax -> attention probabilities
probabilities and V -> one weighted value mixture per query head
32 head outputs -> concatenate -> learned output projection
old hidden state + attention update -> new hidden state
\`\`\`

- **This completes the attention sublayer,** not the whole layer. The post-attention norm, MLP and second residual come next.
- **Why attention:** a token pulls in information from **itself and earlier tokens** (never later ones). "I just clean windows" versus "I just downloaded Windows": surrounding words change what a token refers to.
- **Learned, not hand-written:** a head may learn a useful relation, but nobody designates a "Windows meaning head".

### The math for one query head

For query head \`h\`, \`g = h / 4\` is its K/V head:

\`\`\`text
S[i,j]    = dot(rotated_Q_h[i], rotated_K_g[j]) / sqrt(64) + mask[i,j]
mask[i,j] = 0 if j <= i, else -infinity
P[i,j]    = exp(S[i,j] - row_max) / sum over k of exp(S[i,k] - row_max)
head_out[i] = sum over j of P[i,j] * V_g[j]
\`\`\`

- **Order:** dot product, scale by \`1/8\`, **then** mask. Never add a finite mask value before scaling, and never let a future entry into the row max.
- **Negative scores are fine.** Softmax is used because attention needs non-negative weights that sum to 1 **across the allowed keys of each query row**, not because negatives are meaningless.
- **Why scale by \`1/sqrt(64)\`:** a sum of 64 products grows with width. Without scaling, softmax becomes too sharp and concentrates on one key.
- **Output:** each head gives \`[T, 64]\`. Thirty-two of them placed side by side give \`[T, 2048]\`.

### A worked three-token example

Pretend these scores are already scaled. Rows are queries, columns are keys:

\`\`\`text
before masking               after masking
        k0  k1  k2                   k0   k1   k2
q0       1   4   3           q0       1  -inf -inf
q1       2   1   5           q1       2    1  -inf
q2       0   1   2           q2       0    1    2
\`\`\`

Stable softmax per row:

\`\`\`text
q0 -> [1.000, 0.000, 0.000]
q1 -> [0.731, 0.269, 0.000]
q2 -> [0.090, 0.245, 0.665]
\`\`\`

- **Query 1:** subtract the row max 2, exponentiate \`[0, -1, -inf]\` to \`[1, 0.3679, 0]\`, divide by 1.3679.
- **The mask is permission to see;** the probability is **how much it contributes** among the allowed tokens.
- **Mix values:** with \`V0 = [10, 0]\`, \`V1 = [0, 20]\`, \`V2 = [5, 5]\`, query 1 gets \`0.731 * V0 + 0.269 * V1 + 0 * V2 = [7.31, 5.38]\`.
- **Teaching numbers,** not model output. Real heads have 64 values, 32 query heads and BF16 rounding.

### Shapes and buffers

| Buffer | Shape | Contents |
|---|---|---|
| \`q_gpu\` | \`[T, 32, 64]\` = \`[T, 2048]\` | Rotated queries |
| \`k_gpu\` | \`[T, 8, 64]\` = \`[T, 512]\` | Rotated keys |
| \`v_gpu\` | \`[T, 8, 64]\` = \`[T, 512]\` | Unrotated values |
| \`attention_scores_gpu\` | \`[32, T, T]\` | Scores, then masked scores, then probabilities, **in one allocation** |
| \`attention_output_gpu\` | \`[T, 2048]\` | 32 head outputs, concatenated by where each is written |
| \`output_projection_gpu\` | \`[T, 2048]\` | After \`Wo\`, ready for the residual |

- **Every Q head has its own score matrix.** Sharing K/V shrinks K/V data; it does not force four query heads to look at the same token.
- **Score memory is \`32 x T x T\`:** at \`T = 2048\`, BF16 scores take \`32 x 2048^2 x 2 = 268,435,456\` bytes, or 256 MiB. This simple prefill path materializes them. Optimized attention can avoid that.

### Step 1: scaled Q.K scores with cuBLAS

- **Per query head \`h\`:** point at \`q + h * 64\` and K head \`h / 4\` (\`k + (h / 4) * 64\`). That selects the **head offset** but not the token stride, which stays 2048 for Q and 512 for K.
- **\`alpha = 1 / sqrt(HEAD_DIM)\`** applies the \`/ 8\`. \`beta = 0\`.
- **Flags:** \`CUBLAS_OP_T\` for K, \`CUBLAS_OP_N\` for Q. \`lda = KV_DIM\`, \`ldb = HIDDEN_SIZE\` keep the full token strides. \`ldc = T\` makes each head's \`[T, T]\` block contiguous.
- **Precision:** FP32 accumulation, BF16 stored.

### Step 2: the causal mask

\`\`\`cpp
key_token   = score_index % token_count;
query_token = (score_index / token_count) % token_count;
// when key_token > query_token, write -infinity
\`\`\`

- **One thread per score element,** indexing \`[head, query, key]\`.
- **The diagonal stays valid,** so every row has at least one finite entry and softmax is always defined.
- **Not symmetric:** position 2 can use position 0, but not the other way round. RoPE encodes position; the mask enforces one-way information flow.

### Step 3: stable softmax, one row per block

- **One block per \`(query head, query row)\`,** 256 threads. Thread \`t\` visits keys \`t\`, \`t + 256\`, and so on, so rows longer than 256 work.
- **Two reductions in shared memory:** the row **max**, then the sum of \`exp(score - max)\`.
- **Then** each thread writes \`exp(score - max) / sum\` back into the same buffer.
- **Why subtract the max:** the result is unchanged, because the same constant leaves every ratio alone, and large scores cannot overflow \`exp\`.
- **Precision:** FP32 reductions, BF16 probabilities. A stored row can sum to approximately, not exactly, 1. \`exp(-inf) = 0\`, so future positions get zero probability.
- **Order matters:** mask before softmax. Reversed, it would be wrong.

### Step 4: mix V with the probabilities

\`\`\`text
head_output [T, 64] = P [T, T] x V_(h/4) [T, 64]
\`\`\`

- **Per head, another cuBLAS call.** Future positions contribute nothing because their probabilities are zero.
- **Values are never rotated.** Q and K choose what to take; V is what is taken.
- **Strides:** V token stride 512, probability rows stride \`T\`, destination token stride 2048.
- **No concatenate kernel:** pointing \`output_head\` at \`attention_output_gpu + h * 64\` writes each head beside its neighbors:

\`\`\`text
token i output row = [head 0: 64 values | head 1: 64 values | ... | head 31: 64 values]
\`\`\`

### Step 5: output projection and residual

\`\`\`text
attention_update = attention_output x Wo^T      [T, 2048]
activations_gpu += output_projection_gpu        (residualAddKernel, in place)
\`\`\`

- **\`Wo\` is learned,** mixes features across heads, and outputs the incoming width so the two can be added.
- **The residual kernel:** one thread per hidden value, BF16 to float, add, round to BF16.
- **Which old vector?** This is a **pre-norm** layer. RMSNorm made \`normalized_gpu\` for Q/K/V, but the skip path is the **original layer input** in \`activations_gpu\`. Adding to the normalized copy would compute something else.
- **The \`delta-x\` picture:** the attention path computes an update, and the residual adds it to what was already there.

### The order in \`prefill\`

\`\`\`text
embedding gather        -> activations_gpu
RMSNorm                 -> normalized_gpu
Wq, Wk, Wv              -> q_gpu, k_gpu, v_gpu
RoPE                    -> rotates q_gpu and k_gpu in place
scores (cuBLAS)         -> attention_scores_gpu
causal mask             -> future scores = -inf
stable softmax          -> same buffer holds probabilities
mix V (cuBLAS)          -> attention_output_gpu
Wo                      -> output_projection_gpu
residual add            -> activations_gpu updated
\`\`\`

## Milestone 7: feed-forward network and the first token

\`\`\`flow
llm-mlp
\`\`\`

### Where it fits

\`\`\`text
a    = h + Attention(RMSNorm(h))           after the attention residual
x    = RMSNorm(a)                          second, post-attention norm
gate = x x W_gate^T                        2048 -> 8192
up   = x x W_up^T                          2048 -> 8192
m    = SiLU(gate) * up                     elementwise, still 8192
down = m x W_down^T                        8192 -> 2048
next = a + down                            second residual
\`\`\`

- **Every token position** runs this sequence, then the next layer repeats it with **different weights**. Layers 0 to 15 each have their own.

### Why a feed-forward network

- **Attention is a round of information exchange** between allowed positions. The FFN is the next round: each position applies learned processing to **its own** updated vector. It does no new mixing between positions.
- **Its input still carries context,** because attention already put earlier-token information into each hidden vector.
- **One matrix multiply over all rows** is just a fast way to apply the same weights to each row independently.
- **Weights are read, not adjusted.** A different token gives different gate and up values with the same fixed weights.

### Building up from one perceptron

- **A perceptron:** weighted sum of inputs plus a bias, then a decision. Toy: \`score = 1.5 * x0 + 0.25 * x1 - 1\`. With \`x = [1, 2]\` the score is 1, so "urgent". The \`-1\` is a **bias** shifting the boundary.
- **A matrix multiplication** computes thousands of different weighted sums of the same input at once. That is a **linear projection**. These Llama projections produce features, not booleans, and have **no bias**.
- **Why nonlinearity:** two linear layers in a row collapse into one. SiLU and the product of two branches let the MLP express what a single projection cannot.
- **Gate and up are parallel:** both read the same normalized \`x\`. Neither feeds the other.

### Shapes

| Item | Shape | Purpose |
|---|---|---|
| \`activations_gpu\` after attention residual | \`[T, 2048]\` | Kept for the second skip connection |
| \`normalized_gpu\` | \`[T, 2048]\` | Post-attention norm output, read by both branches |
| \`W_gate\`, \`W_up\` | \`[8192, 2048]\` each | Two learned views of the same input |
| \`gate_gpu\`, \`up_gpu\` | \`[T, 8192]\` each | One value per token and intermediate feature |
| \`gate_gpu\` after SwiGLU | \`[T, 8192]\` | \`SiLU(gate) * up\`, written over the gate values |
| \`W_down\` | \`[2048, 8192]\` | Mixes back to hidden width |
| \`output_projection_gpu\` | \`[T, 2048]\` | MLP update for the residual |

- **"Up" means more features,** not copying or padding. **"Down"** mixes 8,192 values back to 2,048 with learned weights; it does not discard positions.
- **The outer shape is unchanged,** which is why the result can enter the next layer.

### SiLU and the gate

\`\`\`text
sigmoid(g) = 1 / (1 + e^(-g))
SiLU(g)    = g * sigmoid(g)
output[j]  = SiLU(gate[j]) * up[j]
\`\`\`

\`\`\`text
gate             = [ 2,      -2,       0]
up               = [ 3,       4,       5]
SiLU(gate)       = [ 1.7616, -0.2384,  0]
SiLU(gate) * up  = [ 5.2848, -0.9536,  0]
\`\`\`

- **\`sigmoid\` is between 0 and 1. \`SiLU\` need not be:** it can be negative or above 1. So "gate" is an analogy, not a binary switch.
- **\`*\` here is elementwise,** not a dot product. The result stays 8,192 values.
- **SiLU is smooth,** which helped training. Inference only evaluates it.

### The code

**Locating each layer's weights** (once, at load):

\`\`\`cpp
weights.mlp_gate_proj[layer] = reinterpret_cast<__nv_bfloat16 *>(
    base + offsets.at(prefix + ".mlp.gate_proj.weight"));
weights.mlp_up_proj[layer]   = reinterpret_cast<__nv_bfloat16 *>(
    base + offsets.at(prefix + ".mlp.up_proj.weight"));
weights.mlp_down_proj[layer] = reinterpret_cast<__nv_bfloat16 *>(
    base + offsets.at(prefix + ".mlp.down_proj.weight"));
\`\`\`

**Normalize, then both branches** (scratch \`gate_gpu\` and \`up_gpu\` are allocated before the layer loop and reused):

\`\`\`cpp
launchRmsNorm(activations_gpu, normalized_gpu, weights.post_attn_layernorms[layer], token_count);
projectBf16RowMajor(cublas_handle, normalized_gpu, weights.mlp_gate_proj[layer],
                    gate_gpu, token_count, HIDDEN_SIZE, INTERMEDIATE_SIZE);
projectBf16RowMajor(cublas_handle, normalized_gpu, weights.mlp_up_proj[layer],
                    up_gpu, token_count, HIDDEN_SIZE, INTERMEDIATE_SIZE);
\`\`\`

- **Which buffer survives:** \`activations_gpu\` keeps the hidden state for the second residual. \`normalized_gpu\` is a separate output.
- **Same helper as Q/K/V:** its last three arguments are token count, input width, output width.

**SwiGLU kernel, one thread per value:**

\`\`\`cpp
const size_t index = static_cast<size_t>(blockIdx.x) * blockDim.x + threadIdx.x;
if (index >= value_count) return;
const float g = __bfloat162float(gate[index]);
const float u = __bfloat162float(up[index]);
gate[index] = __float2bfloat16((g / (1.0f + expf(-g))) * u);
\`\`\`

- **In place:** after this, \`gate_gpu\` holds \`SiLU(gate) * up\`. \`up_gpu\` is read only.
- **256 threads per block,** enough blocks to cover \`T x 8192\`. No thread needs another's values.

**Down projection and the second residual:**

\`\`\`cpp
launchSwiGlu(gate_gpu, up_gpu, token_count, INTERMEDIATE_SIZE);
projectBf16RowMajor(cublas_handle, gate_gpu, weights.mlp_down_proj[layer],
                    output_projection_gpu, token_count, INTERMEDIATE_SIZE, HIDDEN_SIZE);
launchResidualAdd(activations_gpu, output_projection_gpu, token_count, HIDDEN_SIZE);
\`\`\`

- **\`output_projection_gpu\` is reused:** it held the attention projection, already added to \`activations_gpu\`, so it is free for the MLP output.
- **The residual adds to the hidden state from before the second norm,** not to that norm's output.

### Repeat for all 16 layers

\`\`\`cpp
for (int layer = 0; layer < N_LAYERS; ++layer) {
    // input norm -> Q/K/V -> RoPE -> causal GQA -> output projection
    // attention residual -> post-attention norm -> gate/up -> SwiGLU
    // down projection -> MLP residual
}
\`\`\`

- **Same sequence of operations, different weights:** \`weights.w_q[layer]\`, \`post_attn_layernorms[layer]\`, \`mlp_gate_proj[layer]\` and so on select that layer's tensors.
- **Scratch buffers are reused** because only the finished \`activations_gpu\` passes to the next layer. Its shape stays \`[T, 2048]\`; its contents change each layer.
- **Nothing is chosen between layers.**

### From the final hidden vector to scores

\`\`\`flow
llm-logits
\`\`\`

\`\`\`cpp
const __nv_bfloat16 *last_hidden =
    activations_gpu + static_cast<size_t>(token_count - 1) * HIDDEN_SIZE;
launchRmsNorm(last_hidden, normalized_gpu, weights.norm, 1);
\`\`\`

- **Only the last prompt row predicts the first response token.** Causal attention already let it see the whole prompt. Passing \`1\` to the norm skips the other rows, so the engine does not compute vocabulary scores for every prompt position.
- **The LM head** is \`[128256, 2048]\`: one 2,048-weight row per vocabulary token. Its dot product with the normalized last row gives **128,256 logits**:

\`\`\`text
logit[token_id] = sum over feature = 0..2047 of normalized_last_hidden[feature] * LM_head[token_id, feature]
\`\`\`

- **Weight tying:** the loader uses \`lm_head.weight\` if the file has it, otherwise it points \`weights.lm_head\` at \`weights.embed_tokens\`. The same table then scores outputs and embeds inputs. Do not assume every checkpoint stores a separate head. This matches the config's \`tie_word_embeddings: true\` noted on the previous page.

\`\`\`cpp
cublasGemmEx(cublas_handle, CUBLAS_OP_T, CUBLAS_OP_N,
             VOCAB_SIZE, 1, HIDDEN_SIZE,
             &alpha, weights.lm_head, CUDA_R_16BF, HIDDEN_SIZE,
             normalized_gpu, CUDA_R_16BF, HIDDEN_SIZE,
             &beta, logits_gpu, CUDA_R_32F, VOCAB_SIZE,
             CUBLAS_COMPUTE_32F, CUBLAS_GEMM_DEFAULT);
\`\`\`

- **BF16 in, FP32 out.** Logits are stored as FP32.
- **Logits are scores, not probabilities.** A logit of 5 is not "50%". Higher ranks ahead of lower for this one prediction.

### Argmax returns an ID, not a score

\`\`\`text
token ID:   0     1     2     3     4
logit:     0.4  -1.1   3.7   2.0  -0.3          argmax -> 2 (the index, not 3.7)
\`\`\`

- **\`argmaxKernel\`:** one block of 256 threads. Each scans indices \`thread\`, \`thread + 256\`, ... (501 entries each for 128,256 logits) keeping its best value and ID.
- **Then a shared-memory reduction** halves the candidate count each round:

\`\`\`cpp
for (int stride = THREADS / 2; stride > 0; stride >>= 1) {
    if (thread < stride) {
        const float other_value = best_values[thread + stride];
        const int   other_index = best_indices[thread + stride];
        if (other_value > best_values[thread] ||
            (other_value == best_values[thread] && other_index < best_indices[thread])) {
            best_values[thread]  = other_value;
            best_indices[thread] = other_index;
        }
    }
    __syncthreads();
}
\`\`\`

- **Exact ties pick the smaller ID,** so argmax is deterministic. Near-ties are not resolved, and small numerical differences can flip them.
- **Thread 0 writes the winning ID,** a single integer copied back to the CPU, then \`tokenizer.decode({id})\` gives text. One token can be a word, part of one, punctuation or a byte piece.
- **No vocabulary softmax is needed.** Exponentiating and dividing by one positive sum preserves the order of finite logits, so the largest logit is also the most probable token. Attention's softmax has a different job: weights for mixing values.
- **This is greedy selection.** The video ends after **one** predicted token. Looping comes next.

## Keep these distinctions straight

- **\`Wo\` is a weight matrix.** Its output plus the residual is what enters the second norm.
- **The FFN adds no cross-token mixing.** Its input already contains context from attention.
- **Gate and up read the same normalized vector.** SiLU is applied to gate, then the two are multiplied.
- **Residuals add to the hidden state before the norm,** in both sublayers.
- **A layer preserves width 2,048;** all 16 have their own weights.
- **The LM head makes logits; argmax picks the ID; the tokenizer makes text.**

## Check the arithmetic (runnable)

This script reproduces the numbers on this page: the projection toy, the row-major versus column-major equivalence, the attention example, SwiGLU, and argmax behavior. It needs Python and NumPy, and does not test CUDA code.

\`\`\`python
import math
import numpy as np

# ---- projection example (one token) and the row-major / column-major trick
x = np.array([2.0, 1.0])
print("q =", np.array([[1, 0], [0, 2]]) @ x, "| k =", np.array([[1, 1], [1, -1]]) @ x)

T, H, O = 3, 4, 2                       # small stand-ins for T, 2048, O
X = np.arange(T * H, dtype=np.float32).reshape(T, H)
W = np.arange(O * H, dtype=np.float32).reshape(O, H) / 10
want = X @ W.T                          # Y [T, O] = X * W^T, row-major
# cuBLAS sees the same flat bytes as column-major matrices:
A = np.frombuffer(W.tobytes(), dtype=np.float32).reshape((H, O), order="F")   # W read col-major is [H, O] = W^T
Bm = np.frombuffer(X.tobytes(), dtype=np.float32).reshape((H, T), order="F")  # X read col-major is [H, T] = X^T
C = A.T @ Bm                            # OP_T on A, OP_N on B: W [O,H] x X^T [H,T] = Y^T [O,T]
flat = np.asfortranarray(C).tobytes(order="F")
print("cuBLAS column-major result equals row-major X*W^T:", np.array_equal(np.frombuffer(flat, dtype=np.float32).reshape(T, O), want))

# ---- GQA head mapping and buffer sizes
print("kv head for query heads 0,3,4,31:", [h // 4 for h in (0, 3, 4, 31)])
print("score bytes at T=2048:", 32 * 2048 ** 2 * 2, "=", 32 * 2048 ** 2 * 2 // 2 ** 20, "MiB")

# ---- attention worked example
S = np.array([[1, 4, 3], [2, 1, 5], [0, 1, 2]], dtype=float)
mask = np.triu(np.ones((3, 3), dtype=bool), k=1)
S = np.where(mask, -np.inf, S)
P = np.exp(S - S.max(axis=1, keepdims=True))
P /= P.sum(axis=1, keepdims=True)
print("softmax rows:\\n", np.round(P, 3))
V = np.array([[10, 0], [0, 20], [5, 5]], dtype=float)
print("query 1 mixed value:", np.round(P[1] @ V, 2))

# ---- SwiGLU
g = np.array([2.0, -2.0, 0.0]); u = np.array([3.0, 4.0, 5.0])
silu = g / (1 + np.exp(-g))
print("SiLU(gate):", np.round(silu, 4), "| SiLU(gate)*up:", np.round(silu * u, 4))
perc = 1.5 * 1 + 0.25 * 2 - 1.0
print("perceptron score:", perc)

# ---- argmax, softmax preserves order, tie rule
logits = np.array([0.4, -1.1, 3.7, 2.0, -0.3])
sm = np.exp(logits - logits.max()); sm /= sm.sum()
print("argmax:", int(logits.argmax()), "| same after softmax:", int(sm.argmax()))
best = (-math.inf, 10 ** 9)
for i, v in enumerate([1.0, 3.0, 3.0]):
    if v > best[0] or (v == best[0] and i < best[1]):
        best = (v, i)
print("tie picks smaller ID:", best[1], "| entries per thread for vocab 128256 / 256 threads:", 128256 / 256)
\`\`\`

\`\`\`text
q = [2. 2.] | k = [3. 1.]
cuBLAS column-major result equals row-major X*W^T: True
kv head for query heads 0,3,4,31: [0, 0, 1, 7]
score bytes at T=2048: 268435456 = 256 MiB
softmax rows:
 [[1.    0.    0.   ]
 [0.731 0.269 0.   ]
 [0.09  0.245 0.665]]
query 1 mixed value: [7.31 5.38]
SiLU(gate): [ 1.7616 -0.2384  0.    ] | SiLU(gate)*up: [ 5.2848 -0.9536  0.    ]
perceptron score: 1.0
argmax: 2 | same after softmax: 2
tie picks smaller ID: 1 | entries per thread for vocab 128256 / 256 threads: 501.0
\`\`\`

- **Row-major trick:** \`True\` means reading the same flat bytes as column-major and computing \`W x X^T\` gives exactly \`X x W^T\`.
- **Attention:** the masked softmax rows and the mixed value \`[7.31, 5.38]\` match the text.
- **SwiGLU:** \`[5.2848, -0.9536, 0]\` matches.
`,P=`# Building an engine: decode, the KV cache, batching and paging

From one predicted token to a full response, then to many requests sharing one model. It continues [projections, attention, feed-forward, first token](#/learn/inference/02c-engine-attention-mlp). Same model and same caveats: CUDA snippets come from the author's notes and were not compiled here; the arithmetic was run.

- **Versions matter.** The video-era code (one request, contiguous cache) and the current code (shared page pool, batching, direct paged attention) are described separately. The token timeline is the same in both.
- **Two ideas to hold:** a processed token is not the same as a predicted token, and batching shares **model computation** while every row keeps its own request identity, positions and history.

## Milestone 8: prefill, decode and the KV cache

### Two phases of one generation

- **Prefill:** process all prompt tokens at once, with one row per token. Causal attention still stops a position from using a later one.
- **Decode:** repeatedly process the **latest generated token** to predict another. For one sequence there is one new input token per iteration, and it still goes through every layer.
- **Two meanings of "decode":** \`Tokenizer::decode\` turns IDs into text. The inference \`decode\` function runs a transformer forward pass. Different things.

\`\`\`text
Prompt:                      [A, B, C]
Prefill processes:            [A, B, C]      -> predicts D
First decode processes:               D      -> predicts E
Second decode processes:                E    -> predicts F
\`\`\`

| Completed operation | Tokens processed and cached | Latest predicted ID | Next input position |
|---|---|---|---|
| Prefill | A, B, C | D | 3 |
| Decode D | A, B, C, D | E | 4 |
| Decode E | A, B, C, D, E | F | 5 |

- **Predicting \`D\` only selects an integer.** \`D\` still needs its own embedding and forward pass before it can predict \`E\`.
- **Positions are zero-based.** Cache length counts processed tokens, so it is also the position of the next token to process. The latest predicted ID is one step ahead of the cache.

\`\`\`flow
llm-decode-loop
\`\`\`

### Why earlier positions can be reused

Without a cache you would rerun the whole growing prefix:

\`\`\`text
forward(A, B, C)       -> D
forward(A, B, C, D)    -> E
forward(A, B, C, D, E) -> F
\`\`\`

- **That repeats** embeddings, norms, projections, attention and MLP for \`A\`, \`B\`, \`C\` each time.
- **Causality says it is unnecessary.** Before \`D\` is appended, \`A\` attends to A, \`B\` to A and B, \`C\` to A, B and C. After appending \`D\` those sets do not change. Only \`D\` needs a new attention calculation, over A, B, C, D.
- **Layer 0:** earlier positions have the same embeddings, the same fixed weights, the same absolute positions and the same allowed prefix. RMSNorm and the MLP work per position. So their outputs do not change.
- **Layer 1** receives those unchanged outputs, so the same argument repeats through all 16 layers.
- **The condition:** same model, same prefix, same positions, same computation. It does **not** let you reuse a word's cached state in a different prompt, because hidden states and later-layer K/V depend on earlier context.

### What the cache contains

\`\`\`flow
llm-kvrows
\`\`\`

| Item | Stored? | Why |
|---|---|---|
| Rotated K vectors | Yes | Future queries compare against these |
| V projection outputs | Yes | Future attention mixes these |
| Earlier Q vectors | No | A future position computes its own query |
| Scores or probabilities | No | A different query gives different scores |
| \`Wk\`, \`Wv\` | Model weights, separate from the cache | They produce the sequence-dependent vectors |
| Every intermediate hidden state | No | Decode attention only needs earlier K/V from each layer |

- **K is stored after RoPE,** V without RoPE. Reading an old key never rotates it again.
- **One cache per layer.** Layer 5 has different weights and inputs from layer 0.
- **Shape after \`A, B, C\`, per layer:** K and V each \`[3, 512]\`, eight 64-value heads per row. Query heads use them by \`kv_head = query_head / 4\`. Eight heads are stored, not 32 copies.

### Shapes: prefill versus one decode step

\`T\` = prompt length, \`L\` = tokens already cached. One sequence; in batched decode the leading \`1\` becomes the number of active sequences.

| Tensor or operation | Prefill | One decode step |
|---|---|---|
| Hidden state | \`[T, 2048]\` | \`[1, 2048]\` |
| Q | \`[T, 2048]\` = \`[T, 32, 64]\` | \`[1, 2048]\` |
| New K and new V | \`[T, 512]\` = \`[T, 8, 64]\` each | \`[1, 512]\` each |
| Valid K or V per layer after writing | \`[T, 512]\` | \`[L + 1, 512]\` |
| Scores for one query head | \`[T, T]\` | \`[1, L + 1]\` |
| Attention output | \`[T, 2048]\` | \`[1, 2048]\` |
| MLP gate and up | \`[T, 8192]\` each | \`[1, 8192]\` each |
| Logits used | \`[1, 128256]\` | \`[1, 128256]\` |

- **Prefill needs every row through all layers** (later tokens attend to earlier K/V), but only the last row goes to the LM head.
- **One head with \`L = 3\`:**

\`\`\`text
q_D x K_cached^T / sqrt(64)     [1, 64] x [64, 4] -> [1, 4] scores
softmax(scores) x V_cached      [1, 4] x [4, 64] -> [1, 64] head output
\`\`\`

- **No future column to mask** in one-token decode. But read **only the valid prefix**: an allocated slot is not automatically valid context.

### One decode step

1. Embed \`D\` to \`[1, 2048]\`.
2. Assign absolute position \`3\`.
3. In layer 0: normalize and project the new row into Q, K, V.
4. Rotate Q and K with RoPE at position 3.
5. Write the new K/V into this layer's cache at slot 3.
6. Attend over positions 0..3, **including \`D\` itself**.
7. Output projection, residual, second norm, SwiGLU MLP, residual.
8. Repeat 3 to 7 for layers 1 to 15, each with its own weights and cache.
9. Final norm, LM head, largest logit.
10. After the **whole pass succeeds**, cache length 3 becomes 4.

- **The position stays 3 through all 16 layers.** Incrementing length inside the layer loop would write different layers into different slots.
- **If argmax says \`E\`:** the cache holds A, B, C, D. \`E\` has no cached K/V yet and becomes the next input.

### RoPE needs the sequence position

- **Row index and position differ.** The decode buffer has one row, index 0; its sequence position is the cache length, 3.
- **Current \`decode\`:** \`position_ids_cpu[row] = cache->length;\`, so one sequence with 3 cached tokens uploads \`[3]\`.

\`\`\`cpp
launchRope(q_gpu, position_ids_gpu, cos_table_gpu, sin_table_gpu, token_count, HIDDEN_SIZE, HEAD_DIM);
launchRope(k_gpu, position_ids_gpu, cos_table_gpu, sin_table_gpu, token_count, KV_DIM,     HEAD_DIM);
\`\`\`

- **Old keys already carry their positions.** Setting every decode token to position 0, or rotating old keys again, would corrupt the comparison.

### The video-era code: a contiguous cache

\`\`\`cpp
struct KVCache {
    __nv_bfloat16 *keys   = nullptr;
    __nv_bfloat16 *values = nullptr;
    int capacity = 0;
    int length   = 0;
};

const size_t layer_offset = static_cast<size_t>(layer) * cache.capacity * KV_DIM;
__nv_bfloat16 *layer_keys = cache.keys + layer_offset;
__nv_bfloat16 *new_key    = layer_keys + static_cast<size_t>(position) * KV_DIM;
\`\`\`

- **Layout:** \`[16, capacity, 512]\` each for K and V, allocated up front. \`capacity\` is reserved space. \`length\` says how much is valid.
- **Offsets are in BF16 elements, not bytes.**
- **Prefill** projects prompt K/V into temporaries, rotates K, and copies the rows into each layer's cache. Length becomes \`T\`.
- **Decode** projects the new K/V **directly into the cache row**, rotates the key in place, then runs scores, softmax and mix with \`query_count = 1\` and \`key_count = L + 1\`.
- **Rectangular attention:** one query row against many keys. Scores are \`[32, 1, L + 1]\`. No causal-mask launch is needed.
- **That version** allocated and freed scratch and a cuBLAS handle in each forward call. Scratch is temporary; the K/V allocation survives until the request finishes.

### Memory cost of reuse

\`\`\`text
bytes_per_token = 2 x layers x KV_heads x head_dim x bytes
                = 2 x 16 x 8 x 64 x 2 = 32,768 bytes = 32 KiB
\`\`\`

- **2,048 tokens:** 64 MiB. With 32 KV heads it would be 256 MiB.
- **Excludes** weights, scratch, logits, attention scratch and block tables. The dense prefill score buffer alone is 256 MiB at capacity 2,048.
- **KV memory is the price of not recomputing.** See [Sizing math](#/learn/inference/03-sizing) for the general formula.

### Counting predictions and stopping

- **The first prediction comes from prefill** and counts toward the budget. A budget of 1 needs no decode pass.

\`\`\`text
prompt tokens processed:       T
generated tokens fed back:     B - 1
maximum cached prefix:         T + B - 1
output tokens returned:        B
\`\`\`

- **The last prediction is never processed** because nothing more is asked of it. For \`A, B, C\` with budget 2: prefill predicts \`D\`, decode processes \`D\` and predicts \`E\`, output is \`D, E\`, and the cache holds four positions, not five.
- **Budget clamp in the CLI:** \`request.token_budget = min(max_new_tokens, MAX_SEQUENCE_LENGTH - prompt_length)\`. \`prompt_length\` includes the chat-format tokens, not just your words. The 2,048-token context holds prompt and response together.
- **Stopping:** \`accept_token\` stops on the tokenizer's EOT or EOS, or \`END_OF_MESSAGE_TOKEN_ID\` (128008, EOM). A stop ID is **not** added to the visible output and not processed again. The video-era loop checked EOT and EOS; EOM came later.
- **Decode text from the whole ID vector,** so a character split across tokens joins into valid UTF-8.

### The current code: the same cache in pages

\`\`\`flow
llm-pages
\`\`\`

- **A physical page** holds K and V for **16 positions in one layer**: \`[16 x 512 K][16 x 512 V]\` = 32 KiB.
- **A block table** per sequence maps \`[layer][logical_page]\` to a physical page in a shared pool:

\`\`\`text
logical_page   = p / 16
offset_in_page = p % 16
physical_page  = cache.block_table.layers[layer][logical_page]
\`\`\`

- **Position 15** fits page 0. **Position 16** needs every layer's next page. Physical pages need not be adjacent.
- **\`KVPageAllocator::reserve\`** counts all missing pages across all layers **before** changing any table, so a failure never leaves a half-updated table. Prefill reserves prompt pages; decode reserves through \`length + 1\`.
- **\`appendKvCache\`** copies rows into mapped pages, handling partial pages and page crossings, so one helper serves a whole prompt and a single decode row. It does not increment \`length\`; the successful outer pass does.
- **\`freeKvCache\`** returns pages to the allocator. Bytes are not cleared: a new owner writes each row before reading it.
- **\`gatherKvCache\`** remains as a helper for a dense prefix but is **not** in the decode path. Prefill still uses dense score, mask, softmax and mix.

### Direct paged attention and online softmax

\`\`\`flow
llm-online
\`\`\`

- **\`pagedAttentionKernel\`:** one block per active row and query head, 64 threads for the 64 head features. It maps the head to its KV head, walks only the valid positions, and scores in FP32.
- **Combined softmax and value mixing with running quantities:**

\`\`\`text
m_new       = max(m, s)
correction  = exp(m - m_new)
weight      = exp(s - m_new)
denominator = denominator * correction + weight
numerator   = numerator   * correction + weight * v
m           = m_new
final       = numerator / denominator
\`\`\`

- **A bigger score** rescales earlier partial sums to the new maximum, so the result equals stable two-pass softmax with no \`[1, L + 1]\` probability buffer.
- **Precision:** K/V in BF16, running values in FP32, final output BF16. Results can differ slightly from the older BF16 score-buffer path because rounding points differ.
- **Paging changes where K/V live. Online softmax changes how attention is evaluated.** Neither changes which earlier positions a token may use.

### Page memory

- **A page is one layer, 16 positions: 32 KiB.** The earlier 32 KiB per token spans all 16 layers. A 16-token span over all layers is 16 pages, or 512 KiB.
- **A partly used last page** still occupies a full page.
- **Pool:** 128 MiB by default, set with \`--kv-cache-mib N\`. More requests do not enlarge it. \`KVCache::capacity == 2048\` is a per-sequence logical limit, not an immediate 64 MiB claim.
- **Admission credits** reserve the maximum prefix a request may process. Pages are assigned as the prefix grows (next milestone).

### Follow the code by responsibility

| Location or symbol | What to inspect |
|---|---|
| \`main\` | Parse settings, chat-format prompts, clamp budgets, allocate RoPE tables |
| \`KVCache\`, \`KVCachePool\`, \`KVBlockTable\` | Sequence length and mapping versus shared physical storage |
| \`KVPageAllocator::reserve\`, \`release\` | Assign missing pages, return them on completion |
| \`prefill\` | Reset a cache, process prompt rows, append each layer's K/V, pick the first ID |
| \`decode\` | One row per active sequence, absolute positions, block tables |
| \`appendKvCache\` | Logical position to page offset, copy K/V rows |
| \`generateRequests\`, \`accept_token\` | Admit, feed predictions back, stop, release |
| \`InferenceBuffers\` | Reused scratch and one cuBLAS handle |
| \`ropeKernel\`, \`launchRope\` | Explicit position IDs for new Q/K |
| \`pagedAttentionKernel\` | Per-sequence pages, online softmax |
| \`argmaxKernel\` | One ID per logit row, smaller ID on exact ties |

- **\`launchPagedAttention\`** is forward-declared near the top of \`main.cpp\`, not in the header. Its absence from the header does not mean it is unused.
- **Scratch reuse:** \`projection_gpu\` holds Q, then the attention output projection, then the MLP down projection. \`normalized_gpu\` holds the norm output, then attention output. Safe because earlier contents were already consumed. These are separate from the K/V pages, which must survive.

### Checks that make a cache bug visible

Run on a supported NVIDIA CUDA machine with model and tokenizer files installed as the project README describes:

\`\`\`bash
cmake -S . -B build
cmake --build build -j
./build/tokenizer-test models/llama-3.2-1b-instruct/tokenizer.model
./build/samir-vllm --stats "Explain the KV cache in two sentences." 1
./build/samir-vllm --stats "Explain the KV cache in two sentences." 32
\`\`\`

- **A plausible response is a smoke check, not a numerical test.** No GPU validation is claimed here.
- **Budget 1** exercises prefill and stopping with no decode: \`max_decode_batch\` should be 0. After any workload, \`final_free_pages\` should equal \`pool_pages\`.
- **For numerical validation,** add a temporary harness around the forward functions (their optional \`logits_cpu\` output copies FP32 logits to the host). **Teacher-force** the same next IDs into each path; comparing free-running generations is harder to diagnose because one different argmax changes every later prefix.

| Check | What it exposes |
|---|---|
| Prefill \`P\`, decode \`x\`, compare with a fresh prefill of \`P + x\` | Cached attention should equal recomputing the causal prefix |
| Compare with an independent model on identical IDs and positions | Errors shared by this engine's prefill and decode, such as a common RoPE bug |
| Inspect K/V after prefill and after one decode | Earlier rows unchanged; the new row at the old length in every layer |
| Cached lengths 15, 16, 17, 31, 32, 33 | Page allocation, offset and final-page-length errors |
| Budget 1, then 2; force a stop prediction | Prefill's prediction counts; the stop ID is not reprocessed |
| Different prompt lengths together, then reuse a finished slot | Position, row mapping and stale-context errors |

- **Compare intermediates as well as logits,** starting with Q/K/V, RoPE, attention output and each layer's residual output. Use tolerances that reflect BF16 storage; record maximum and relative error and near-tied top logits.
- **The reference must match** checkpoint, chat formatting, RoPE settings and input IDs. Raw-prompt tokens in one and an Instruct dialog in the other are different inputs.

### Invariants to keep beside the implementation

- **Before a decode token:** \`0 < length < capacity\`, and its absolute position is \`length\`.
- **It reads \`length + 1\` valid positions** in every layer, including itself.
- **Every layer writes the same sequence position** with its own weights and page mapping.
- **Cached K is rotated, cached V is not, old entries are never rotated again.**
- **Scratch row order, position IDs and block-table row order describe the same sequences.**
- **Length advances after a full successful pass,** not per layer and not just because an ID was predicted.
- **A finished request returns its pages** before its slot is reused.

## Milestone 9: static and continuous batching

### Which version

- **Original batching commit:** two sequence slots (\`BATCH_SIZE = 2\`), a contiguous K/V allocation per slot, packed decode rows, shared scratch, static and continuous modes.
- **Current repository:** the same ideas, extended.

| Original batching implementation | Current repository |
|---|---|
| Fixed two-slot scheduler | Runtime slot count from the workload and pool |
| Full contiguous cache per slot | One fixed shared pool of physical pages |
| Per-request dense decode attention | Direct paged decode attention with online softmax |
| Slot availability controls admission | Slots and completion-budget credits control admission |

- **Paging sections describe later additions,** not the original batching milestone.
- **This is a code model, not a benchmark.** No throughput claim is made about this engine.

### Why batch decode at all

- **After prefill,** a request contributes one token per decode pass. Multiplying one hidden vector by a large matrix underuses the GPU while others wait.
- **Batching puts several independent token rows through the same operations.** One read of the weights serves all rows, and launch overhead is shared.
- **Three measures, kept separate:**
  - **Time to first token:** queue wait, prompt processing, first prediction.
  - **Time between tokens:** the gap between one user's successive predictions.
  - **Throughput:** requests or tokens per unit time.
- **Illustration with made-up numbers:** a 10 ms step producing one token is 100 tokens/s. A 12 ms step producing two is about 167 tokens/s. Total throughput rose, but each continuing request now waits 12 ms between predictions.
- **Dependencies remain:** predicting \`E\` after \`D\` still needs \`D\`'s forward pass. The parallelism comes from doing useful work for **other** requests at the same time.

### Batch size versus sequence length

- **Prefill:** \`token_count = T\` means T positions of **one** prompt, connected by the causal mask.
- **Decode:** \`token_count = B\` means one current token from each of **B independent requests**, with different prompt and cache lengths.

\`\`\`text
Request A processed [A, B, C], request B processed [J, K, L, M, N]. Latest predictions D and O.

Decode row 0: token D, request A, cache length 3
Decode row 1: token O, request B, cache length 5

token_ids    = [D, O]
position_ids = [3, 5]
\`\`\`

- **The activation matrix is \`[2, 2048]\`:** two requests, not two adjacent positions. Never run a two-row causal attention that lets \`O\` read \`D\`.

| Quantity | Value |
|---|---|
| Layers | 16 |
| Hidden width | 2048 |
| MLP width | 8192 |
| Query / KV heads | 32 / 8, head width 64 |
| Vocabulary | 128,256 |
| Context limit | 2,048 positions |

| Tensor (B active requests) | Shape |
|---|---|
| Hidden and normalized hidden | \`[B, 2048]\` |
| Q | \`[B, 2048]\` = \`[B, 32, 64]\` |
| New K and new V | \`[B, 512]\` each |
| Attention output and its projection | \`[B, 2048]\` |
| Gate and up | \`[B, 8192]\` each |
| MLP down | \`[B, 2048]\` |
| Final logits | \`[B, 128256]\` FP32 |
| Greedy predictions | \`[B]\` IDs |

- **\`projectBf16RowMajor\` multiplies every row by the same weights,** with no GPU transpose of the input.
- **RMSNorm reduces within a row, SwiGLU acts per element, residual adds matching rows.** None of these mixes different requests.

### One batched decode step

1. Validate each cache and record positions \`[3, 5]\` from its length.
2. Ensure pages exist for prefixes of length \`[4, 6]\` in every layer.
3. Upload block tables in the **same packed order** as \`[D, O]\`.
4. Gather both embeddings into \`[2, 2048]\`.
5. Run all 16 layers.
6. Final RMSNorm, LM head, one argmax per row.
7. Return predictions and increment each cache length once.

- **Per layer:** Q/K/V projections run over both rows together. RoPE rotates \`D\` at position 3 and \`O\` at position 5, in every layer.
- **Appended K/V go to the owning sequence's pages.** Attention includes the new token:

\`\`\`text
D's query reads request A positions 0..3: A, B, C, D
O's query reads request B positions 0..5: J, K, L, M, N, O
\`\`\`

- **If argmax returns \`[E, P]\`,** the caches hold D and O; E and P are only predicted. Lengths become \`[4, 6]\`, and the next decode consumes \`[E, P]\` at positions \`[4, 6]\`.

### Request, slot, and packed row are different things

\`\`\`flow
llm-rows
\`\`\`

| Name | Identifies | Representation |
|---|---|---|
| Request index | One input job and its output | Index into \`requests\` |
| Sequence slot | Active ownership and cache metadata | Index into \`caches\` and \`slot_requests\` |
| Packed batch row | One row in **this** decode call | Index into \`active_tokens\`, \`active_caches\` |

\`\`\`text
A finished; only B remains:
slot_requests = [-1, B]      active_slots = [1]
active_tokens = [B's latest prediction]      active_caches = [&caches[1]]
packed row 0 -> slot 1 -> request B
\`\`\`

- **Map by \`active_slots[row]\` then \`slot_requests[slot]\`.** Treating output row 0 as slot 0 sends the token to the wrong owner.
- **If C later takes slot 0,** the next packed order may be \`[C, B]\`. B's history did not move; its temporary row number did.
- **One order everywhere:** token IDs, positions, cache pointers, GPU block tables, logits and returned IDs. \`decode\` rejects duplicate cache pointers in a batch and requires all caches to share one pool.

### Buffer reuse is about lifetime

- **\`InferenceBuffers\`** owns reusable GPU scratch and one cuBLAS handle. Reuse means computing fresh results into the same storage, not reusing another request's hidden values.
- **Capacities:** \`prefill_capacity\` (largest encoded prompt), \`batch_capacity\` (runtime max simultaneous requests), \`token_capacity\` (the larger, for row buffers).
- **Sizing:** sort required page budgets and count the largest group of smallest budgets that fits. This only sizes scratch; the queue stays FIFO.
- **Growing capacities** frees the old buffer set first. Updating the recorded capacity without reallocating would let kernels write past the old allocation.

| Storage | Earlier contents | Safe later use |
|---|---|---|
| \`normalized_gpu\` | Input RMSNorm output | Attention output, after Q/K/V read it |
| \`projection_gpu\` | Q | Attention output projection, after attention read Q |
| \`projection_gpu\` | Attention output projection | MLP down projection, after the first residual read it |
| \`gate_gpu\` | Gate projection | SwiGLU result, after consuming the gate values |

- **The rule:** overwrite a value only after its last reader has finished. The residual's base hidden state must survive until its update is added, and the normalized input must survive both gate and up.
- **Ordered execution today:** CUDA and cuBLAS calls run in order, and decode synchronizes after each layer. Adding independent streams would need explicit dependencies first.
- **The KV pool has a different lifetime:** it keeps history across steps, while scratch is overwritten each operation.
- **Only dense prefill** allocates \`[32, T_capacity, T_capacity]\` BF16 score scratch. Paged decode needs neither that nor room to gather a whole history.

### Completion and the first-token accounting trap

- **\`prefill\` already predicts the first token.** \`accept_token\` handles predictions from both prefill and decode, so they obey the same stop and budget rules.
- **Stop checks:** tokenizer EOT, EOS and \`<|eom_id|>\` (128008). A stop token completes the request and is **not** appended. Other predictions are appended, then the budget is checked.

| Work completed | Prediction | Visible tokens | Processed cache length |
|---|---|---|---|
| Prefill A, B, C | D | D | 3 |
| Decode D | E | D, E | 4 |
| Decode E | F | D, E, F | 5 |

- **Budget 3 ends after F is predicted.** Processing F would only help if another token were wanted.
- **\`maximum_cached_tokens = P + G - 1\`.** For \`G = 1\` prefill can finish the request with no decode. For an immediate stop prediction the response can have zero visible tokens.
- **\`P\` is the encoded Instruct prompt,** headers and special tokens included, not the word count. \`P < 2048\` is required and \`G = min(requested, 2048 - P)\`. Do not "allow one more token" because the last prediction is uncached.
- **On completion:** print the decoded response, release pages through \`freeKvCache\`, return credits, mark the slot \`-1\`. The CLI prints finished responses; it does not stream tokens.

### Static versus continuous scheduling

\`\`\`flow
llm-sched
\`\`\`

*Both policies use the same batched decode. They differ in **when waiting requests are admitted**.*

Assume A and B are admitted. A needs two more decode steps, B needs six, C waits, and there are enough page credits for C once A ends.

**Static batching:** admit a group, wait for the whole group to finish.

\`\`\`text
Decode round   1  2  3  4  5  6
Slot 0         A  A  -  -  -  -
Slot 1         B  B  B  B  B  B
C waiting      C  C  C  C  C  C     -> after round 6: prefill C, start the next group
\`\`\`

- **Finished requests leave the packed batch.** No fake rows run for them, but the freed slot sits idle until the group drains, so the batch shrinks and useful GPU work falls.

**Continuous batching:** check admissions between decode iterations.

\`\`\`text
Decode A+B -> Decode A+B -> A completes
                               |
                            Prefill C   (B waits)
                               |
Decode C+B -> Decode C+B -> Decode C+B -> ...
\`\`\`

- **Membership changes over time.** With different response lengths this keeps capacity busy.
- **Each admission still costs one serial prefill.** A long prefill delays B's next token, and several admissions run several prefills before the next decode. The code does not overlap prefill with decode, chunk prefills, or serve asynchronously.

\`\`\`text
If continuous mode OR every current slot is empty:
    Admit FIFO requests while there are free slots and enough page credits.
    Prefill each admitted prompt; handle its first prediction.
Pack only active slots into token IDs, cache pointers and row mappings.
If nobody is active and the queue is empty: finish.
Otherwise run one batched decode step.
Map output rows back to requests and handle completions.
Repeat.
\`\`\`

- **In continuous mode** a request that finishes during prefill frees its slot at once. Static mode tries one admission per slot, then waits for the group.

### The shared pool and page arithmetic

- **Original two-slot cache:** \`2 x 512 x 2 bytes = 2048\` bytes per token per layer; \`x 16 = 32 KiB\` per token; a full 2,048-token sequence is 64 MiB; two slots are 128 MiB. Short requests used a fraction of that.
- **Current pool:** one shared 128 MiB allocation by default. More input requests do not multiply it.

\`\`\`text
K half: [16, 512] BF16 = 16,384 bytes     V half: same     page = 32,768 bytes = 32 KiB
128 MiB / 32 KiB = 4,096 physical pages
2,048 / 16 = 128 logical pages per sequence per layer
16 layers x 128 = 2,048 pages for one full-context cache
\`\`\`

- **\`KVBlockTable\`:** \`[16, 128]\` page IDs per sequence, \`-1\` when unassigned. Layer 0 might map logical pages 0, 1, 2 to physical 5, 1, 7. Position 33 is logical page 2, offset 1, so physical page 7 at token offset 1. Layer 1 has its own mapping.
- **This is an application-managed mapping,** inspired by virtual memory. It is not OS page faulting and does not spill to CPU RAM. The pool is one contiguous GPU allocation.

### Admission credits prevent pool exhaustion

\`\`\`flow
llm-credits
\`\`\`

- **Lazy assignment alone is not enough.** Several growing requests could each hit a page boundary later with no pages left.
- **So each admitted request commits credits for its whole budget:**

\`\`\`text
cached_budget   = P + G - 1
pages_per_layer = ceil(cached_budget / 16)
required_pages  = pages_per_layer x 16
admit if        required_pages <= pool_page_count - committed_pages
\`\`\`

- **Example, \`P = 40\`, \`G = 25\`:** the largest prefix is 64 tokens, so 4 pages per layer, 64 pages, 2 MiB of credits. Prefill assigns only 3 per layer (48 pages, 1.5 MiB). At position 48 a new page per layer is taken **from credits already committed**.
- **Credits and assigned pages differ.** Unused credits were never physical pages, and an early finish releases both.
- **FIFO:** a large head request is not skipped for smaller ones behind it, which can leave capacity temporarily unused. A request whose whole budget exceeds the pool is rejected at the start, with a message suggesting a smaller budget or bigger pool.
- **Result:** active requests always have room to finish, with no preemption, CPU swapping or recomputation. **Cost:** conservative concurrency, because a large allowance holds credits even if the model stops early.

### Direct paged attention: threads, heads and addresses

- **Grid \`[B, 32]\`, 64 threads per block.** \`blockIdx.x\` is the packed row, \`blockIdx.y\` the query head, \`threadIdx.x\` one of the 64 head components.
- **GQA:** query heads 8, 9, 10, 11 all read KV head 2, with distinct queries and outputs.
- **Valid history** is \`position_ids[row] + 1\`, including the token just appended. The last page is read only up to the valid count.
- **Element offsets** in the BF16 pool for physical page \`p\`, token offset \`t\`, KV head \`h\`, component \`d\`:

\`\`\`text
page_start  = p * (2 * 16 * 512)
key_index   = page_start + t * 512 + h * 64 + d
value_index = key_index + (16 * 512)
\`\`\`

- **Each thread multiplies its Q component by the matching K component.** Warp shuffles reduce each 32-thread half; shared memory joins them into the 64-component dot product. Dividing by 8 applies the scale.
- **Example with scores \`[1, 2, 1]\` and values \`[10, 20, 40]\`:**

| Position | Running max | Correction | New weight | Denominator | Weighted sum |
|---|---|---|---|---|---|
| First | 1 | 0 | 1 | 1 | 10 |
| Second | 2 | 0.367879 | 1 | 1.367879 | 23.678794 |
| Third | 2 | 1 | 0.367879 | 1.735759 | 38.393972 |

- **Result \`38.393972 / 1.735759 = 22.1194\`,** the same as normalizing \`[exp(-1), 1, exp(-1)]\` together. Real attention runs this for all 64 components.
- **Crossing a page boundary** changes the K/V address, not the math. The kernel keeps \`m\`, \`l\` and \`a\` and follows the next logical page. Normalizing each page separately and averaging would generally be wrong, because pages carry different total softmax mass.
- **Limits:** it still visits every valid cached position per head, and the two-warp block with a serial position loop is a teaching kernel, not a tuned production one.

### Running the scheduler and reading its statistics

\`\`\`bash
# Continuous batching is the default; each request gets up to 64 new tokens.
./build/samir-vllm --continuous --stats "Say hello." 64 "Explain GQA." "What is RoPE?"

# Admit a new group only after the previous group has drained.
./build/samir-vllm --static --stats "Say hello." 64 "Explain GQA." "What is RoPE?"

# Same workload, smaller shared pool.
./build/samir-vllm --kv-cache-mib 8 --stats "Say hello." 64 "Explain GQA." "What is RoPE?"
\`\`\`

- **Flags come first.** The first positional argument is a prompt, the second is the output budget, the rest are more prompts. One budget applies to every request, before context clamping. Use \`--\` before a prompt that begins with \`--\`.

| \`--stats\` field | Meaning |
|---|---|
| \`pool_bytes\` | Bytes in the shared KV pool |
| \`pool_pages\` | Physical 32 KiB pages in it |
| \`peak_active\` | Most simultaneously admitted requests, including during prefill |
| \`max_decode_batch\` | Largest number of rows passed to decode |
| \`peak_pages\` | Most physically assigned pages observed |
| \`admission_waits\` | Failed FIFO-head attempts because credits did not fit |
| \`final_free_pages\` | Pages returned at the end |

- **\`peak_active\` can exceed \`max_decode_batch\`:** a request may finish on its prefill prediction and never enter decode.
- **\`admission_waits\` counts attempts,** not elapsed time or distinct blocked jobs.
- **\`final_free_pages\` should equal \`pool_pages\`.** The engine checks that all pages and credits returned. The pool figure excludes weights, scratch and tables.

### Correctness and performance checks

- **Plausible text is not proof** that packed rows use the right cache. Compare intermediate tensors and logits with an independent implementation on the same checkpoint and encoded IDs.
- **Exercise:** different prompt lengths, a request finishing while another continues, replacing a low-numbered slot, appends across positions 15/16 and 31/32, a budget of 1, an immediate stop, early page release, FIFO waits, and a budget larger than the whole pool.
- **For paged attention,** gather only the valid K/V prefix and compare a dense FP32-softmax result to the paged result within a justified tolerance. Match the GQA mapping, RoPE positions, scale and inclusion of the current token. \`gatherKvCache\` is kept as that reference helper.
- **BF16 projections can round differently at different batch sizes.** Near-tied logits can flip greedy argmax and make generations diverge. The smallest-ID rule only settles **exact** ties, so it does not make results batch-invariant. Inspect numerical error and the top-logit gap.
- **Measure separately:** queue delay, prompt time, inter-token gaps, total throughput. A bigger decode batch can raise total tokens/second while serial prefill delays a continuing user's next token.

### Reading the code with a purpose

1. \`Request\`, \`KVCache\`, \`KVBlockTable\`, \`InferenceBuffers\`: ownership.
2. \`main\`: chat formatting and budget clamping.
3. Start of \`generateRequests\`: credits and runtime sizing.
4. \`accept_token\`: completion and page release.
5. The admission loop, then \`active_slots\`, then returned-row mapping.
6. \`decode\`: packed rows, positions, uploaded tables.
7. \`appendKvCache\` and \`KVPageAllocator::reserve\`: physical storage changes.
8. \`pagedAttentionKernel\`: direct page traversal.

\`\`\`text
The scheduler decides which requests may run.
The page allocator supplies their storage.
Attention follows each row's mappings to read that request's context.
Batching shares model computation; every row keeps its own identity, positions and history.
\`\`\`

## Check the arithmetic (runnable)

This script reproduces the cache and batching numbers: KV bytes per token, page and pool sizes, the page mapping of position 33, the admission credits example, the online softmax table, and the generation accounting. It needs only Python.

\`\`\`python
import math

# ---- KV cache sizing and pages
layers, kv_heads, hd, b = 16, 8, 64, 2
per_token = 2 * layers * kv_heads * hd * b
print("KV bytes per token:", per_token, "=", per_token // 1024, "KiB | 2048 tokens:", per_token * 2048 // 2 ** 20, "MiB | with 32 KV heads:", per_token * 4 * 2048 // 2 ** 20, "MiB")
page = 2 * 16 * 512 * 2
pool = 128 * 2 ** 20
print("page bytes:", page, "| pool pages:", pool // page, "| logical pages per layer:", 2048 // 16, "| full-context pages:", 16 * (2048 // 16))
print("16-token span over 16 layers:", 16 * page // 1024, "KiB")
print("position 33 -> logical page", 33 // 16, "offset", 33 % 16)

# ---- admission credits: P=40, G=25
P_, G_ = 40, 25
cached = P_ + G_ - 1
per_layer = -(-cached // 16)
print("max cached tokens:", cached, "| pages/layer:", per_layer, "| credits:", per_layer * 16, "pages =", per_layer * 16 * page / 2 ** 20, "MiB",
      "| prefill assigns:", -(-P_ // 16) * 16, "pages =", -(-P_ // 16) * 16 * page / 2 ** 20, "MiB")

# ---- online softmax versus two-pass
scores, values = [1.0, 2.0, 1.0], [10.0, 20.0, 40.0]
m, l, a = -math.inf, 0.0, 0.0
print("step: m, correction, weight, l, a")
for s, v in zip(scores, values):
    m_new = max(m, s)
    corr = 0.0 if m == -math.inf else math.exp(m - m_new)
    w = math.exp(s - m_new)
    l = l * corr + w
    a = a * corr + w * v
    m = m_new
    print(f"  {m:.0f}, {corr:.6f}, {w:.6f}, {l:.6f}, {a:.6f}")
two_pass = sum(math.exp(s - max(scores)) * v for s, v in zip(scores, values)) / sum(math.exp(s - max(scores)) for s in scores)
print("online:", round(a / l, 4), "| two-pass:", round(two_pass, 4))

# ---- generation accounting
T_, B_ = 3, 2
print("prompt 3, budget 2: processed prefix", T_ + B_ - 1, "| decode passes", B_ - 1)
# ---- batching examples
print("decode rows: tokens [D, O], positions [3, 5], lengths after [4, 6]")
print("throughput illustration:", round(1000 / 10), "tok/s vs", round(2 * 1000 / 12), "tok/s; per-user gap 10 ms vs 12 ms")
\`\`\`

\`\`\`text
KV bytes per token: 32768 = 32 KiB | 2048 tokens: 64 MiB | with 32 KV heads: 256 MiB
page bytes: 32768 | pool pages: 4096 | logical pages per layer: 128 | full-context pages: 2048
16-token span over 16 layers: 512 KiB
position 33 -> logical page 2 offset 1
max cached tokens: 64 | pages/layer: 4 | credits: 64 pages = 2.0 MiB | prefill assigns: 48 pages = 1.5 MiB
step: m, correction, weight, l, a
  1, 0.000000, 1.000000, 1.000000, 10.000000
  2, 0.367879, 1.000000, 1.367879, 23.678794
  2, 1.000000, 0.367879, 1.735759, 38.393972
online: 22.1194 | two-pass: 22.1194
prompt 3, budget 2: processed prefix 4 | decode passes 1
decode rows: tokens [D, O], positions [3, 5], lengths after [4, 6]
throughput illustration: 100 tok/s vs 167 tok/s; per-user gap 10 ms vs 12 ms
\`\`\`

- **Online versus two-pass:** both give 22.1194.
- **Credits:** 64 pages (2 MiB) committed, 48 pages (1.5 MiB) assigned at prefill.
- **Pool:** 4,096 pages of 32 KiB in 128 MiB.
`,F=`# Sizing math

Four questions: does it **fit**, how **fast** can decode go, what happens when memory is **split**, and how long until the **first token**.

## 1. Memory fit

\`\`\`text
M_total = M_weights + M_KV + M_overhead
\`\`\`

**Weights**

\`\`\`text
M_weights (GB) = params (billions) x bits_per_weight / 8
\`\`\`

- \`bits_per_weight\` is the *average*, including scales. Q4_K_M is about 4.8, not 4.0.
- **"40B" means 40 billion parameters, not 40 GB.** At FP16 it is about 80 GB; at 4-bit about 20 to 24 GB.

**KV cache**

\`\`\`text
M_KV = 2 x L x n_kv x d_head x C x s x B
\`\`\`

| Symbol | Meaning |
|---|---|
| 2 | one tensor for keys, one for values |
| L | layers |
| n_kv | key/value heads (fewer than query heads with GQA) |
| d_head | head dimension |
| C | context length in tokens |
| s | bytes per value (2 for FP16) |
| B | concurrent sequences |

**Overhead:** allow 1 to 3 GB for activations, buffers and the runtime (rule of thumb). A display attached to the GPU also takes some.

## 2. Decode speed ceiling

\`\`\`text
tok/s <= bandwidth / bytes read per token
\`\`\`

- **Dense:** bytes read is about the weight file.
- **MoE:** only active experts.
- **Long context:** add the KV bytes read.
- **It is a ceiling.** Plan on roughly 60 to 80% of it (rule of thumb).

## 3. Split across VRAM and system RAM

Times add, not bandwidths:

\`\`\`text
tok/s <= 1 / ( M_vram / BW_vram + M_ram / BW_ram )
\`\`\`

- The slow part dominates.
- Splitting layers across GPUs adds capacity but not single-user speed.

## 4. Time to first token

\`\`\`text
TTFT ~= N_prompt / prefill_tok_s
\`\`\`

- A 6,000-token RAG prompt at 500 tok/s prefill waits **12 s** before the first word.
- A fast decode number hides this completely. Measure both.

## 5. Break-even for "local is cheaper"

\`\`\`text
break-even months = hardware cost / (monthly API spend avoided - monthly power and upkeep)
\`\`\`

## The estimator (runnable)

\`\`\`python
def weights_gb(params_billion, bits_per_weight):
    return params_billion * bits_per_weight / 8

def kv_cache_gb(layers, kv_heads, head_dim, context, bytes_per_value=2, users=1):
    return 2 * layers * kv_heads * head_dim * context * bytes_per_value * users / 1e9

def decode_ceiling(parts):
    """parts: [(GB read per token, GB/s of the memory holding it), ...]"""
    return 1 / sum(gb / bw for gb, bw in parts)

def fits(memory_gb, params_billion, bits, kv_gb, overhead_gb=2):
    return weights_gb(params_billion, bits) + kv_gb + overhead_gb <= memory_gb

def ttft_s(prompt_tokens, prefill_tok_s):
    return prompt_tokens / prefill_tok_s

kv8 = kv_cache_gb(32, 8, 128, 8192)
kv70 = kv_cache_gb(80, 8, 128, 8192)
print(f"8B  KV 8K x1 : {kv8:.2f} GB")
print(f"8B  KV 32K x1: {kv_cache_gb(32, 8, 128, 32768):.2f} GB")
print(f"8B  KV 8K x16: {kv_cache_gb(32, 8, 128, 8192, users=16):.1f} GB")
print(f"70B KV 8K x1 : {kv70:.2f} GB")
print(f"70B Q4_K_M weights: {weights_gb(70, 4.8):.0f} GB")
print("70B fits 48 GB :", fits(48, 70, 4.8, kv70))
print("70B fits 64 GB :", fits(64, 70, 4.8, kv70))
print(f"M5 Max 42 GB model : {decode_ceiling([(42, 614)]):.1f} tok/s")
print(f"5090 28 GB VRAM + 12 GB DDR5: {decode_ceiling([(28, 1792), (12, 96)]):.1f} tok/s")
print(f"RAM share of weights: {12/40:.0%}, of decode time: {(12/96)/((28/1792)+(12/96)):.0%}")
print(f"2x3090 pipeline, 42 GB: {decode_ceiling([(42, 936)]):.1f} tok/s")
print(f"TTFT 6000 tok @ 500 tok/s: {ttft_s(6000, 500):.0f} s")
\`\`\`

Output (run with Python 3):

\`\`\`text
8B  KV 8K x1 : 1.07 GB
8B  KV 32K x1: 4.29 GB
8B  KV 8K x16: 17.2 GB
70B KV 8K x1 : 2.68 GB
70B Q4_K_M weights: 42 GB
70B fits 48 GB : True
70B fits 64 GB : True
M5 Max 42 GB model : 14.6 tok/s
5090 28 GB VRAM + 12 GB DDR5: 7.1 tok/s
RAM share of weights: 30%, of decode time: 89%
2x3090 pipeline, 42 GB: 22.3 tok/s
TTFT 6000 tok @ 500 tok/s: 12 s
\`\`\`

## Worked results

| Model | Context | Users | FP16 KV cache |
|---|---|---|---|
| Llama 3.1 8B (32 layers, 8 KV heads, 128) | 8K | 1 | 1.07 GB |
| Llama 3.1 8B | 32K | 1 | 4.29 GB |
| Llama 3.1 8B | 8K | 16 | 17.2 GB |
| Llama 3.3 70B (80 layers, 8 KV heads, 128) | 8K | 1 | 2.68 GB |

- **The trap:** the third row. Concurrency can cost more memory than the model.
- **Q4_K_M, 8K, 1 user:** an 8B model totals about 7.4 GB (4.8 + 1.1 + about 1.5), which barely fits an 8 GB card. A 70B model totals about 47 GB (42 + 2.7 + about 2), which fits 64 GB or more of unified memory or a 96 GB card, and is very tight on 2 x 24 GB.
- **Estimate labels:** overhead and the 60 to 80% factor are rules of thumb, not measurements.

## Ceilings and cost across the 128 GB class

\`\`\`python
hw = [("RTX 5090", 32, 1792), ("RTX PRO 6000", 96, 1792), ("RTX 4090", 24, 1008),
 ("RTX 3090", 24, 936), ("Radeon AI PRO R9700", 32, 640), ("Radeon RX 9070 XT", 16, 640),
 ("Apple M5 Ultra", 512, 1200), ("Apple M5 Max (40-core GPU)", 128, 614),
 ("DGX Spark", 128, 273), ("Ryzen AI Max+ 395", 128, 256)]
print(f"{'hardware':28}{'mem GB':>7}{'BW GB/s':>9}{'20 GB':>8}{'40 GB':>8}")
for n, m, bw in hw:
    c = lambda g: f"{bw/g:.0f}" if g <= m else "no fit"
    print(f"{n:28}{m:>7}{bw:>9}{c(20):>8}{c(40):>8}")

print()
for n, bw, price in [("Apple M5 Max", 614, None), ("DGX Spark", 273, 6950), ("Ryzen AI Halo", 256, 4000)]:
    t = bw / 40
    print(f"{n:16} {t:5.1f} tok/s  ", f"\${price/t:,.0f} per tok/s" if price else "price: check apple.com")
\`\`\`

\`\`\`text
hardware                     mem GB  BW GB/s   20 GB   40 GB
RTX 5090                         32     1792      90  no fit
RTX PRO 6000                     96     1792      90      45
RTX 4090                         24     1008      50  no fit
RTX 3090                         24      936      47  no fit
Radeon AI PRO R9700              32      640      32  no fit
Radeon RX 9070 XT                16      640  no fit  no fit
Apple M5 Ultra                  512     1200      60      30
Apple M5 Max (40-core GPU)      128      614      31      15
DGX Spark                       128      273      14       7
Ryzen AI Max+ 395               128      256      13       6

Apple M5 Max      15.3 tok/s   price: check apple.com
DGX Spark          6.8 tok/s   $1,018 per tok/s
Ryzen AI Halo      6.4 tok/s   $625 per tok/s
\`\`\`

- **Read it carefully:** a 100 GB model does not fit a 96 GB GPU cap at all, and on a Spark it fits but at about 2.7 tok/s ceiling. The "128 GB" label matters less than the **fit line**.
- **Cost per tok/s uses ceilings, not measurements, and only prices I could verify.**
`,I=`# Quantization

Quantization stores weights in fewer bits. It **saves memory** and **raises decode speed** (fewer bytes to read per token), and it can cost quality.

\`\`\`flow
llm-quant
\`\`\`

## Memory savings

| Format | Approx. bits per weight | 70B weights | Typical use |
|---|---|---|---|
| FP16 / BF16 | 16 | 140 GB | Reference quality |
| Q8_0 | 8.5 | 74 GB | Near reference |
| Q6_K | 6.6 | 58 GB | High quality |
| Q5_K_M | 5.7 | 50 GB | Good balance |
| Q4_K_M | 4.8 | 42 GB | Common default |
| Q3_K_M | 3.9 | 34 GB | Noticeable loss is likely |

- Bit widths are approximate and vary by model.
- The "70B weights" column is \`70 x bits / 8\`.

## File formats and the engines that read them

| Format family | Main engines |
|---|---|
| GGUF | llama.cpp and apps built on it |
| AWQ, GPTQ | vLLM, SGLang |
| EXL3 | ExLlamaV3 (EXL2 files do not work in V3) |
| MLX quantized | MLX-LM |

- Neither GGUF nor MLX engines read the other's quantized files.

## Quality trade-offs

- **Judge a quant on your own evaluation set.** Perplexity alone will not show tool-calling or extraction failures.
- **A smaller model at higher precision can beat a larger one at very low precision.** Test both.
- **Q4 is the usual starting point;** go up if quality drops on your task, down only if memory forces it.
- **KV cache quantization** is separate. It cuts cache memory at some quality risk, which matters most for long context and many users.

## Example: pick a quant for a 24 GB card

- Goal: a 32B model, 8K context, one user.
- Weights at Q4_K_M: \`32 x 4.8 / 8 = 19.2 GB\`.
- Add KV (about 2 GB) and overhead (about 2 GB): about 23 GB. It barely fits.
- Q5_K_M would be \`32 x 5.7 / 8 = 22.8 GB\` and would not fit.
- Result: Q4_K_M, or shorten context, or move to a 32 GB card.
`,ne=`# Inference engines and runners

- An **engine** executes the model.
- A **runner** wraps an engine with downloads, an API and a UI.
- Both sit on a **GPU software stack** (CUDA, ROCm, Vulkan, Metal) that talks to the hardware.

\`\`\`flow
llm-stack
\`\`\`

## The GPU software stacks

### CUDA (NVIDIA)

- **What it is:** NVIDIA's platform for programming its GPUs: a compiler, math libraries (cuBLAS and others) and a runtime.
- **Why it dominates:** the widest engine and fine-tuning support. TensorRT-LLM and FlashAttention are CUDA-only.
- **Where it runs:** RTX cards, DGX Spark, data center GPUs.
- **Not on:** Apple silicon, Radeon, Strix Halo.
- **Check:** your driver and CUDA toolkit versions match what the engine build expects.

### ROCm and HIP (AMD)

- **What it is:** AMD's GPU compute stack. **HIP** is the CUDA-like programming layer.
- **HIP is not a drop-in CUDA:** AMD's HIPIFY tools translate source, but ports usually need manual work.
- **Reality check:** "Radeon" does not mean "same as RTX". Support depends on the exact card, the OS and the engine. Ollama's ROCm list on Windows, for example, covered only some cards when checked.
- **Linux first:** ROCm support is strongest on Linux.
- **Vulkan is the easy fallback:** llama.cpp's Vulkan backend works across vendors with little setup, and on Strix Halo it can be a good first try.

### Vulkan

- **What it is:** a cross-vendor graphics and compute API from Khronos.
- **Use it for:** AMD and Intel GPUs when ROCm is awkward. Check decode and prefill speed against ROCm on your model.

### Metal and MLX (Apple)

- **Metal** is Apple's GPU API and the only GPU path on Apple silicon.
- **MLX** is Apple's open-source **array framework** (like NumPy plus autodiff) built on Metal. It keeps arrays in unified memory, so CPU and GPU work without copies. It is software, not a hardware architecture.
- **MLX-LM** is the package that runs and fine-tunes LLMs on MLX.
- **llama.cpp on a Mac** uses Metal by default.

## Engines: when to use each

| Engine | Use it for | Notes |
|---|---|---|
| llama.cpp | One user, most hardware, VRAM + RAM split | GGUF. Backends: CUDA, HIP, Vulkan, Metal, SYCL and more |
| MLX-LM | Apple silicon | Apple only; also LoRA |
| ExLlamaV3 | Fast quantized inference on Nvidia (and AMD on Linux) | **ExLlamaV2 is archived**; use V3 |
| vLLM | Many concurrent users | Continuous batching, paged KV cache, OpenAI-compatible API |
| SGLang | Agents, structured output, shared prefixes | Alternative to vLLM |
| TensorRT-LLM | Maximum throughput on Nvidia data center GPUs | CUDA only; more setup effort |

\`\`\`flow
llm-runner
\`\`\`

## Runners and front ends

| Runner | Built on | Notes |
|---|---|---|
| Ollama | llama.cpp; MLX on Macs for supported models | Simple CLI and local API |
| LM Studio | llama.cpp; MLX on Macs | Desktop GUI; free, closed source |
| Jan | llama.cpp | Open-source desktop app. Update it: security advisories were published in Oct 2026 |
| KoboldCpp | llama.cpp | Single-binary app |
| llamafile | llama.cpp | "Download and run" single file |
| GPT4All | llama.cpp fork | **Unmaintained**: last release Feb 2025, and its backend lags upstream, so newer models fail. Skip for new work |

- **Division of labor that works:**
  - LM Studio to try and chat with models visually.
  - Ollama as the background API your code calls.
  - llama.cpp directly when you need a flag or a model the wrappers have not caught up with.
  - Unsloth when you want to fine-tune, then export and serve it back.
- **Unsloth is no longer fine-tuning only:** its newer desktop app also runs models.

## Starter commands

\`\`\`bash
# llama.cpp: OpenAI-compatible server, all layers on the GPU
llama-server -m model.gguf -ngl 99 -c 8192

# vLLM
vllm serve <model-id> --max-model-len 8192

# MLX-LM (Apple silicon)
mlx_lm.generate --model <model-id> --prompt "Explain KV cache" --max-tokens 200

# Ollama, printing timing stats
ollama run <model> --verbose
\`\`\`

- \`-ngl 99\` means "offload as many layers as possible to the GPU". Lower it when the model does not fit.
- \`-c 8192\` sets the context length, which sets KV cache size.
`,L=`# Fine-tuning tools: LoRA and QLoRA

- **Training needs far more memory than inference.** On top of the weights come gradients, optimizer state and activations.
- **LoRA** trains small adapter matrices and **freezes the base model**.
- **QLoRA** does the same with a **4-bit quantized frozen base**, so a bigger model fits one GPU.

## The LoRA math

\`\`\`text
W' = W + (alpha / r) * B * A
A: r x d_in      B: d_out x r      r is the rank (e.g. 16)
\`\`\`

- **Trainable parameters per layer:** \`r x (d_in + d_out)\` instead of \`d_in x d_out\`.
- **Example:** for a 4096 x 4096 layer with r = 16, that is \`16 x 8192 = 131,072\` instead of \`16,777,216\`, under 1%.
- **At inference** the adapter can be merged back into \`W\`, so there is no extra cost.

## How to fine-tune any LLM: end to end

A worked path from "I have a GPU" to "I compared my model against the base". The walkthrough uses **Unsloth Studio** (a free, open-source, local web UI on top of Unsloth), but the steps are the same in any tool.

\`\`\`flow
ft-pipeline
\`\`\`

*Click a step. The dashed arrow back is the real loop: a weak result usually means fix the data, not the settings.*

### 1. What fine-tuning is (and is not)

- **Idea:** start from a good model, add your examples, train a small adapter on top.
- **The base is not touched.** Only a LoRA adapter (under 1% of the base size) learns.

\`\`\`flow
ft-what
\`\`\`

- **Fine-tuning vs RAG**
  - **RAG** fetches fresh facts and puts them in the prompt. Weights do not change.
  - **Fine-tuning** changes how the model replies with no prompt help.
  - Fine-tuning *can* bake in knowledge, but it is best at **tone, format, vocabulary limits and repeated skills**. Facts that change often still belong in RAG. (This is a guideline, not a rule.)

\`\`\`flow
ft-vs-rag
\`\`\`

| You need | Use |
|---|---|
| Answers from documents that change weekly | RAG |
| Always reply in a fixed format or voice | Fine-tune |
| Reply in a limited vocabulary (the tutor example) | Fine-tune |
| Both a voice and fresh facts | Fine-tune plus RAG |

### 2. LoRA vs QLoRA

- **LoRA:** base kept in 16-bit. An 8B model is about 16 GB before any training memory.
- **QLoRA:** base compressed to 4-bit (about 5 to 6 GB for 8B). Slightly less precision, far less memory.
- The walkthrough uses QLoRA, and it is the sensible default on consumer hardware.

\`\`\`flow
ft-qlora
\`\`\`

### 3. Hardware check

- **Windows or Linux:** an NVIDIA GPU, ideally **12 GB VRAM or more**. Read your VRAM.
- **Mac:** a recent M-series with as much **unified memory** as you can get (24, 32 or 64 GB is comfortable).
- **Too little?** You can still follow along, only slower. Unsloth links a free Google Colab notebook for a cloud GPU.
- See [Hardware](#/learn/inference/01-hardware) for why memory, not cores, is the limit.

### 4. Install and start the studio

- Copy the install command for your OS (Mac/Linux or Windows) from the **Unsloth docs**. Do not type it from memory; it changes.
- When it finishes, answer **yes** to start it, or run the launch command it prints.
- Open the local address it shows in a browser (the video used \`localhost:8888\`).
- **Keep that terminal open.** Closing it stops the studio.
- Next time: run the launch command, or re-run the installer and say yes.

### 5. Pick the model

\`\`\`flow
ft-model
\`\`\`

| Your memory | Model size to try | Note |
|---|---|---|
| ~6 GB | 3 to 4B | Small but workable |
| ~10 GB | 7 to 8B | The sweet spot in the video |
| 16 to 20 GB | 12 to 14B | More headroom |
| More | 27 to 70B | Slow to train; often benefits less |

*Sizes are the presenter's rules of thumb for 4-bit tuning. Confirm with the model card and your own memory check.*

- **In the Hub:** filter to **Fine-tune ready**, then search (e.g. \`Llama 3.1 8B Instruct\`).
- **Choose:** an **Instruct** model (already follows directions) in a **bnb-4bit** build (pre-shrunk, about 6 GB for 8B).
- **Format:** safetensors (or MLX on Mac). **GGUF cannot be fine-tuned.** It is a run-time format.
- **No 4-bit build?** Pick the 16-bit safetensors; the studio can quantize it on load.
- **Smoke test:** open Chat, load the model, say hello. Confirm the base works before you train.

### 6. Build the training data

- **Each row:** \`instruction\`, \`input\` (optional, but helps), \`output\`.
- **How many rows** *(presenter's rule of thumb)*
  - 300 to 1,000: shifts tone and format.
  - 5,000 to 15,000: can teach a real skill.
  - The video used about 1,100 to 3,000 rows.
- **Three ways to get data**
  - Ask an AI to write a JSONL file from your source material (simplest, and the video's preferred result).
  - Use the studio's **Recipes** editor to generate rows with a local or API model.
  - Pick a public dataset from Hugging Face (often a poor fit for your domain).

**Example rows** (JSONL, one object per line):

\`\`\`json
{"instruction": "You are a tutor. Use only words the learner knows.", "input": "How do I say 'brush teeth'?", "output": "Sikat gigi."}
{"instruction": "You are a tutor. Use only words the learner knows.", "input": "", "output": "Apa kabar?"}
\`\`\`

**Column roles.** The trainer needs to know which column is which conversation turn. If auto-detect fails, use the AI assistant or set them by hand:

\`\`\`flow
ft-roles
\`\`\`

**Check your data before training.** This script turns rows into chat turns and drops unusable ones. It ran as shown:

\`\`\`python
import json

rows = [
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "How do I say 'brush teeth'?", "output": "Sikat gigi."},
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "", "output": "Apa kabar?"},
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "Translate: I am hungry", "output": ""},
    {"instruction": "You are a tutor. Use only words the learner knows.", "input": "Say hello"},
]
ROLES = {"instruction": "system", "input": "user", "output": "assistant"}


def to_chat(row):
    """Return chat messages, or raise ValueError if the row is unusable."""
    if not row.get("instruction") or not row.get("output"):
        raise ValueError("needs instruction and output")
    return [{"role": ROLES[c], "content": row[c]} for c in ("instruction", "input", "output") if row.get(c)]


good = []
for i, r in enumerate(rows):
    try:
        good.append(to_chat(r))
    except ValueError as e:
        print(f"row {i}: skipped ({e})")
print(f"kept {len(good)} of {len(rows)} rows")
print(json.dumps(good[0], indent=1))
print("messages in row 1:", len(good[1]))
\`\`\`

Output:

\`\`\`
row 2: skipped (needs instruction and output)
row 3: skipped (needs instruction and output)
kept 2 of 4 rows
[
 {
  "role": "system",
  "content": "You are a tutor. Use only words the learner knows."
 },
 {
  "role": "user",
  "content": "How do I say 'brush teeth'?"
 },
 {
  "role": "assistant",
  "content": "Sikat gigi."
 }
]
messages in row 1: 2
\`\`\`

- Rows 2 and 3 are the classic data bugs: an empty answer and a missing column. Fix these before you train, or the model learns to emit nothing.

### 7. Generate data with a Recipe (optional)

- A **Recipe** is a node graph that writes rows for you from seed data.
- **Walkthrough:** seed CSV of 276 known words, weighted task types, a fixed instruction, and an AI step that writes each input and output under your rules.

\`\`\`flow
ft-data
\`\`\`

- **Steps**
  - Recipes, **New recipe**, start empty.
  - Add a **source** node (CSV, JSON, GitHub repo, Hugging Face set, or a parsed PDF).
  - Add **category** weights so task types are mixed (e.g. translate 27%, chat 23%, correction 5%).
  - Add a **formula** node for the fixed instruction.
  - Add a **model provider** (local model, or an OpenAI/Anthropic endpoint and key) and a **model preset**.
  - Add the **AI structured data** node with a long prompt that states your hard rules and an output schema with \`input\` and \`output\` strings.
  - **Check**, then **test run** 2 rows and read them.
  - **Full run** with a dataset name and a row count.
- **Expect it to be slow on a local model** (about 5 minutes for 50 rows in the video). Progress reports in chunks, so it is not frozen. Use an API provider for speed (it costs money).
- **Practical note:** the presenter got better results by asking Claude for the JSONL directly. Recipes help when you want repeatable, weighted generation.

### 8. Configure and start training

- **Train tab:** choose the model, method **QLoRA** (stay on 4-bit), and the dataset (Hugging Face or local).
- **View dataset:** confirm the three columns and their roles.
- **Project name:** anything.
- **Length:** switch between steps and epochs.
  - Start with **1 epoch** on simple data and look at the result.
  - **3 epochs** is the usual choice when you have a lot of data.
  - More epochs drive loss down faster and raise the risk of memorizing.
- **Rank, alpha, dropout, learning rate:** if you are a beginner, **leave the defaults**. The next section explains each one for when you want to tune them.
- **Start training.** Time depends on rows, model size, and length.

### 9. Read the loss curve

\`\`\`flow
ft-loss
\`\`\`

- **Training loss** is the main graph. It should fall.
- **Learning rate** gradually decreases over the run (small adjustments late).
- **Gradient norm:** ignore at first.
- **Rule of thumb from the video:** loss under 1 means it fits the training data well.
- **Caution:** that number is measured on data the model already saw. **Judge by comparing outputs**, not by loss alone.

### 10. Compare against the base

- Load the fine-tuned model from **On device**.
- **Chat, plus, More, Compare chat:** sends each prompt to both models.
- Use prompts *not* in your training data. Try edge cases.
- **Example (tutor)**

| Prompt | Base model | Fine-tuned |
|---|---|---|
| "Hello, apa kabar?" | Long reply with many unfamiliar words | Only words the learner knows |
| "What does *alone* mean?" | Explains in hard Indonesian | Short, simple reply |

- If the fine-tune is not better: add or clean rows first, then adjust epochs, then the hyperparameters below.

### 11. Export and share

\`\`\`flow
ft-export
\`\`\`

- **GGUF:** run in Ollama, LM Studio or llama.cpp.
- **Merged 16-bit:** full model for Transformers or vLLM serving.
- **LoRA only:** a small adapter; needs the same base to load.
- **Hub:** upload any of them to Hugging Face to share.
- Back to [Engines](#/learn/inference/05-engines) to serve it.

### Common mistakes

| Mistake | Fix |
|---|---|
| Trying to tune a GGUF | Use safetensors or a bnb-4bit build |
| Base model instead of Instruct | Pick Instruct |
| Closing the terminal | The studio stops; relaunch |
| Empty or missing \`output\` cells | Validate rows first (script above) |
| Many epochs on a tiny, repetitive set | Start at 1 and compare |
| Trusting loss alone | Use Compare chat on new prompts |
| Model too big for memory | Go down one size class |

## Hyperparameters

Every Train-screen setting has its own page, with diagrams, a worked example and a calculator that turns your dataset, model and hardware into a starting config.

- Go to [Hyperparameters and the config calculator](#/learn/inference/06b-hyperparameters).
- In the walkthrough above, step 8 says to leave defaults if unsure. Use that page when you want to change them.

## Tools

| Tool | Best for |
|---|---|
| Unsloth | Memory-efficient LoRA/QLoRA; a good first choice on one GPU |
| Axolotl | Config-file driven runs, including multi-GPU |
| PEFT + TRL | Full control in code |
| LLaMA-Factory | CLI and web UI across many model families |
| MLX-LM | LoRA on Apple silicon |

- **LM Studio runs models. It is not a training tool.**
- **Hardware fit:** training is CUDA-first. Apple silicon trains through MLX; AMD training support varies by stack and card.

## The loop

\`\`\`flow
llm-tuneloop
\`\`\`

- **Train** adapters, **merge and export** to GGUF, **serve** through Ollama, LM Studio or llama.cpp.

## A minimal QLoRA setup

This is a sketch, not run here. It needs a CUDA GPU and the \`transformers\`, \`peft\` and \`bitsandbytes\` packages.

\`\`\`python
import torch
from transformers import AutoModelForCausalLM, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training

bnb = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)
model = AutoModelForCausalLM.from_pretrained(
    "<model-id>", quantization_config=bnb, device_map="auto"
)
model = prepare_model_for_kbit_training(model)
model = get_peft_model(model, LoraConfig(
    r=16, lora_alpha=32, lora_dropout=0.05,
    target_modules="all-linear", task_type="CAUSAL_LM",
))
model.print_trainable_parameters()
\`\`\`

- \`nf4\` is a 4-bit data type designed for normally distributed weights.
- \`bnb_4bit_use_double_quant\` also quantizes the quantization constants, saving a little more memory.
- \`lora_alpha / r\` is the scale on the adapter update (here 2).
`,R=`# Hyperparameters and the config calculator

Every setting on the Train screen, what it does inside the training loop, and how it changes the result. Use the calculator first, then read the group you need.

- **Calculated:** step counts, trainable parameters, warmup and checkpoint schedules.
- **Estimated:** memory. Good to within tens of percent until you calibrate it with one measured run.
- **Rules of thumb:** learning rate, rank, dropout, epochs. Starting points, not optima. Only scored runs on your data can tune them.

## Config calculator

\`\`\`flow
llm-hp-calc
\`\`\`

\`\`\`calc
calculator
\`\`\`

- **How to use it:** enter your numbers, run the 200-step smoke test from the matrix, then enter the measured speed and peak memory. Every memory and time number is then specific to your machine.
- **What it assumes:** all seven linear layers get adapters, AdamW with a linear schedule, gradient checkpointing on, alpha equal to rank, and one machine.
- **Defaults** reproduce the 12,000-row run on an Apple M4 Pro with 48 GB used as the worked example below.

## The map

\`\`\`flow
llm-hp-map
\`\`\`

*Six groups. Decide run length and batch first, because they fix the cost. Tune optimization and adapter with the loss curve. Set evaluation before you start, so you can read the result.*

| Group | Settings | Question it answers |
|---|---|---|
| Run length | max steps, epochs | How many updates? |
| Batch | batch size, grad accumulation, context | How many tokens per update, and what memory does that take? |
| Optimization | learning rate, scheduler, warmup, optimizer, weight decay | How far, and how smoothly, does each update move? |
| Adapter | rank, alpha, dropout, target modules, variant | How much can the adapter learn? |
| Memory | precision, gradient checkpointing | What has to fit? |
| Evaluation | save steps, checkpoints to keep, eval steps, early stopping, seed | How do I find out if it worked? |

### One training step

- Take a **batch** of rows, cut to the **context** length.
- Forward pass, loss, backward pass. Only the **adapter** gets gradients. The base stays frozen.
- **AdamW** turns the gradient into an update, sized by the **learning rate** from the **scheduler**.
- Repeat until **max steps**. Every N steps, **save** a checkpoint and **evaluate**.

\`\`\`flow
llm-hparams
\`\`\`

*Click a node. The same loop, labeled with the values of the 30-step smoke test example near the end of this page.*

## 1. Run length: max steps and epochs

- **Epoch:** one full pass over the dataset. **Step:** one optimizer update.
- **Relation:** \`steps per epoch = rows / effective batch\`. 12,000 rows at effective batch 8 is 1,500 steps per epoch.
- **Precedence:** in Hugging Face Trainer a positive \`max_steps\` overrides epochs. A UI that shows "Epochs 0" means epochs are unused.
- **Too few:** loss barely moves and behavior does not change. Common in smoke tests.
- **Too many:** the model memorizes. Training loss keeps falling while held-out answers stop improving or get worse.
- **Dataset size guide** *(rule of thumb)*

| Rows | Usual epochs | Why |
|---|---|---|
| Under 1,000 | 3 | Few examples, so several passes are needed |
| 1,000 to 5,000 | 3 | Same |
| 5,000 to 20,000 | 2 | Enough variety; repeats start to memorize |
| Over 20,000 | 1 (or part of one) | One pass is already plenty |
| Templated or synthetic | at most 2 | Rows look alike, so every pass repeats the same pattern |

- **First run:** cap at about 3,000 steps. On 105,000 rows that is 23% of one epoch, often enough to see whether the setup works.
- **Failure signature:** validation loss turns up while training loss still falls.

## 2. Batch: batch size, gradient accumulation and context

\`\`\`flow
llm-hp-batch
\`\`\`

### Batch size (per device)

- **What:** rows processed together in one forward and backward pass.
- **Memory:** activations and logits scale with \`batch x context\`. This is the knob you lower first on out-of-memory.
- **Raise it:** smoother gradient, better hardware use, more memory.
- **Lower it:** less memory, noisier gradient.

### Gradient accumulation steps

- **What:** run N micro-batches, add their gradients, then do one optimizer step.
- **Effective batch** = \`batch size x accumulation x devices\`.
- **Why it exists:** it buys a large batch at the memory cost of a small one. The price is time: N forward and backward passes per update.
- **Out of memory?** Halve the batch, double the accumulation. The effective batch, and the learning dynamics, stay put.
- **Effective batch guide** *(rule of thumb):* 4 to 8 for small data, 8 to 32 for larger runs. Going bigger often lets you raise the learning rate modestly.
- **Caveat:** with variable-length rows, averaging the loss per micro-batch differs slightly from one large batch. Current trainers correct for it, but check your version when comparing runs across tools.

### Context length (max sequence length)

- **What:** the longest sequence per row, in tokens. Longer rows are truncated, so the end of a long answer may never be learned.
- **Set it to** the next size up from your longest row, not the model maximum. Rows of 300 tokens fit in 512.
- **Memory:** activations grow with context, and the logits tensor grows with \`context x vocabulary\`. Llama 3.1 has a 128,256-token vocabulary, so long context is expensive even with small batches.
- **Waste:** padding short rows to a long context spends compute and memory on nothing. **Packing** (joining short rows to fill the window) removes that.
- **Raise it only when** your rows are actually long, or the task needs long-context behavior.

## 3. Optimization

### Learning rate

- **What:** how large a step each update takes. The most sensitive setting.
- **Typical for LoRA** *(common practice)*: 1e-4 to 3e-4. Larger than full fine-tuning (about 1e-5), because only small adapters move. Use the lower end for models of 30B and up.
- **Too low:** slow progress, the result looks like the base model.
- **Too high:** loss spikes or NaN, garbled output, forgetting of base skills.
- **Interactions:** the real adapter step scales with learning rate x \`alpha / r\`. Effective batch, warmup and steps all interact. Change one at a time, by a factor of about 2.

### Learning-rate scheduler and warmup

\`\`\`flow
llm-hp-schedule
\`\`\`

- **Warmup steps:** the rate ramps linearly from about 0 to the peak. The optimizer's running averages are empty at step 1 and the adapter is fresh, so a full-size first step can be erratic. **5% of steps** is a common choice (3 to 10%).
- **Linear:** decays to 0 at the last step. **Cosine:** decays slowly, then fast. **Constant:** never decays; simple, but final updates stay noisy.
- **Why decay helps:** large steps early find the region; small steps late settle into it. A run stopped early at a high rate ends on a noisy point.
- **Failure signatures:** spike in the first steps means too little warmup or too high a peak. Loss that plateaus high and never improves after decay means the peak was too low.

### Optimizer: AdamW

\`\`\`flow
llm-hp-optim
\`\`\`

- **What it keeps:** per trainable weight, a running average of the gradient (momentum, **m**) and of its square (**v**). Each weight gets its own step size.
- **Cost:** two extra fp32 values per weight, so 8 bytes each. With LoRA that is small: 42M weights is 0.34 GB.
- **Variants:** 8-bit and paged AdamW cut optimizer memory. They matter for full fine-tuning; for LoRA the saving is small.
- **Betas and epsilon:** leave at defaults.

### Weight decay

- **What:** each step also shrinks the weights by \`learning rate x decay\`. In AdamW it is applied separately from the gradient.
- **Typical:** 0.01 for LoRA *(common practice)*; 0.1 is also seen. Because it is multiplied by the learning rate, it fades as the rate decays.
- **Effect:** a mild regularizer against overfitting. It will not rescue a run that is memorizing.
- **Raise it:** only with clear overfitting, after fewer epochs and dropout.

## 4. The adapter

\`\`\`flow
llm-hp-lora
\`\`\`

*The output is the frozen path plus a scaled, trained side path. Dropout acts on the side-path input during training.*

### Rank (r)

- **What:** the width of the bottleneck between \`A\` and \`B\`. It sets capacity.
- **Weights added** scale linearly with r. Llama 3.1 8B, all linear layers: 8 is 21.0M, 16 is 41.9M (0.52%), 64 is 167.8M.
- **Low (4 to 8):** enough for tone, format, simple tasks.
- **High (32 to 128):** room for new knowledge or harder behavior, at more memory and more overfitting risk.
- **Diminishing returns:** if clean data does not improve at rank 32, data quality is the limit.
- **Start at 16.** Raise it only if loss plateaus high on good data.

### Alpha

- **What:** the adapter output is multiplied by \`alpha / r\`.
- **Conventions:** alpha = r (scale 1), or alpha = 2r (scale 2).
- **Effect:** a higher scale acts like a higher adapter learning rate. Change alpha or the learning rate, not both at once.
- **If you double r and keep alpha,** the scale halves. Keep alpha tied to r.

### Dropout

- **What:** randomly zeroes part of the adapter input during training only.
- **0:** fastest and simplest. Good for short runs and large varied data.
- **0.05 to 0.1:** useful with small or templated data and several epochs, where overfitting is likely.
- **Too high:** slows learning and adds noise.

### Target modules

- **Attention:** \`q_proj\`, \`k_proj\`, \`v_proj\`, \`o_proj\`. **MLP:** \`gate_proj\`, \`up_proj\`, \`down_proj\`.
- **All linear (all seven)** usually gives the best quality. The QLoRA paper found adapters on all linear layers were needed to match full fine-tuning.
- **Cost:** for Llama 3.1 8B the MLP layers hold about two thirds of the adapter weights (55,296 of 81,920 per unit of rank per layer).
- **Attention only:** about a third of the parameters. Use it when memory is tight and the task is stylistic.

### Variant

\`\`\`flow
llm-hp-variants
\`\`\`

| Variant | What changes | When to consider it |
|---|---|---|
| **LoRA** | Base in 16-bit, adapter trained | Default when memory fits |
| **QLoRA** | Base in 4-bit (NF4), adapter trained in higher precision | 16-bit does not fit |
| **rsLoRA** | Scale becomes \`alpha / sqrt(r)\` | Rank 64 and above, where \`alpha / r\` shrinks updates too much |
| **DoRA** | Splits the weight into magnitude and direction, adapts direction with LoRA | Quality matters more than speed and memory |
| **LoftQ** | Initializes the adapter to offset quantization error | QLoRA with a visible quality gap |
| **PiSSA** | Initializes the adapter from the weight's top singular components | Faster-convergence experiments |

- **Start with plain LoRA or QLoRA.** Each extra variant adds a variable and slows runs. Try one only when a baseline gives you a specific reason.
- **Availability:** the Unsloth Studio screen in your notes lists LoftQ and PiSSA as not supported on Apple Silicon.

## 5. Memory: precision and gradient checkpointing

\`\`\`flow
llm-hp-memory
\`\`\`

- **Precision of the base:** 4-bit weights are about 0.56 bytes per parameter with quantization constants, 8-bit about 1.06, 16-bit 2. For 8B that is about 4.5, 8.5 and 16 GB.
- **What 4-bit costs:** slightly lower precision, mostly recovered by the adapter. A 16-bit comparison run tells you whether it matters for your task.
- **Gradient checkpointing:** do not store every layer's activations; recompute them in the backward pass. It cuts activation memory sharply for roughly one extra forward pass of compute (about a third more). Leave it on unless you have spare memory.
- **Apple Silicon:** load an MLX build or a full-precision model. Unsloth's Mac docs describe MLX training, and a newer \`unsloth-zoo\` commit converts bitsandbytes 4-bit weights to MLX at load time. Older versions raise an error, so check yours. See [Sources](#/learn/inference/90-sources).
- **Usable memory** is less than the headline number, most of all on unified-memory machines, where the OS and the GPU share it.

## 6. Evaluation: saves, evals, early stopping, seed

\`\`\`flow
llm-hp-eval
\`\`\`

### Save steps, and limit and keep checkpoints

- **Save steps:** write a checkpoint every N steps. It holds the adapter, optimizer and scheduler state so you can resume.
- **Why many:** the best model is often before the end. Checkpoints let you roll back.
- **Limit checkpoints / checkpoints to keep:** delete older ones. Each is up to 0.50 GB here with optimizer state (0.17 GB for weights alone), so 12 is about 6 GB.
- **Guide:** about 10 to 12 checkpoints per run.

### Eval steps and the validation set

- **What:** every N steps, run the held-out rows forward only and record the loss.
- **Set it equal to save steps,** so every score has a checkpoint.
- **Cost:** forward only is about a third of a training pass. 500 rows every 250 steps adds about 8% time; the full 3,000-row split would add about 50%. Use a 500-row sample.
- **Caveat:** if validation rows are templated like training rows, their loss keeps falling after real answers stop improving.

### Early stopping patience

- **What:** stop after N evaluations in a row with no improvement. Patience 3 at eval steps 250 stops after 750 steps without gain.
- **Use it as a safety net,** not the decision. Choose the checkpoint by scoring real answers.
- **Check your backend:** early stopping needs evaluation enabled and a best-model metric. Confirm that it runs in your tool with the 200-step test.

### Seed

- **What:** fixes data order, adapter initialization and dropout masks.
- **Why:** so two runs differ only in what you changed.
- **Limit:** different hardware and kernels are not bit-identical. If two runs are close, repeat with a second seed before you believe the difference.
- **Value:** the number does not matter; the consistency does. 3407 is a common default.

## Choosing values by scale

| Situation | Steps | Context | Rank / alpha | Dropout | Learning rate | Effective batch |
|---|---|---|---|---|---|---|
| Under 1,000 rows | 3 epochs | longest row, next size up | 8 / 8 | 0.05 | 2e-4 | 4 |
| 1,000 to 5,000 rows | 3 epochs | same | 16 / 16 | 0.05 | 2e-4 | 8 |
| 5,000 to 50,000 rows, varied | 1 to 2 epochs | same | 16 / 16 | 0 | 2e-4 | 8 |
| Over 50,000 rows, varied | first run 3,000 steps | same | 32 / 32 | 0 | 2e-4 | 8 to 16 |
| Any size, templated | at most 2 epochs | same | 16 / 16 | 0.05 | 2e-4 | 8 |
| Base 30B and larger | as above | same | as above | as above | 1e-4 | 8 |

| Hardware | What to set |
|---|---|
| Mac, 24 GB | 3B to 8B at 4-bit; batch 2 to 4 with accumulation; context at your longest row |
| Mac, 48 GB | 8B at 4-bit or 16-bit; batch 8; MLX build |
| NVIDIA 24 GB | 8B at 4-bit QLoRA; batch 4 to 8 at short context |
| NVIDIA 80 GB | 8B at 16-bit LoRA; 70B at 4-bit QLoRA with batch 1 and accumulation |

*Rules of thumb from common practice, and what the calculator uses. They are starting points.*

## Worked example: 12,000 rows on an M4 Pro, 48 GB

- **Setup:** Llama 3.1 8B Instruct, 4-bit, rows up to 300 tokens (average 130), templated Q&A.
- **Result:** the calculator's defaults.

| Setting | Value | Why |
|---|---|---|
| Max steps | 3,000 | 2 epochs at effective batch 8 (templated data, so capped at 2) |
| Context | 512 | Next size above the 300-token longest row |
| Learning rate | 2e-4 | Standard LoRA start |
| Rank / alpha | 16 / 16 | Scale 1. Do not change alpha without a test |
| Dropout | 0.05 | Templated rows overfit easily |
| Target modules | all seven | Best quality per rank |
| Batch / accumulation | 8 / 1 | Rows are short. If memory spikes, use 4 / 2 |
| Optimizer, scheduler | AdamW, linear | |
| Warmup | 150 | 5% of steps |
| Weight decay | 0.01 | |
| Save and eval steps | 250 | 12 checkpoints, 12 evaluations |
| Checkpoints to keep | 12 | |
| Early stopping patience | 3 | Stops after 750 steps without gain |
| Seed | 3407 | Use the same in every run |

**The numbers behind it** (run it; output below):

\`\`\`python
# Worked example: 12,000 templated rows, Llama 3.1 8B, 4-bit, Apple M4 Pro 48 GB
rows, longest, avg = 12_000, 300, 130
batch, accum = 8, 1
eff = batch * accum
steps, warmup, peak_lr = 3_000, 150, 2e-4
L, h, kv, ffn, vocab, params_b = 32, 4096, 1024, 14336, 128256, 8.03
rank = 16

ctx = 1 << (longest - 1).bit_length()          # next power of two >= longest
print("context:", ctx)
print("epochs equivalent:", steps * eff / rows)
print("tokens per step (avg rows):", eff * avg, "| padded to context:", eff * ctx)
print("warmup share:", f"{warmup / steps:.1%}")

def lr_at(s):
    if s <= warmup:
        return peak_lr * s / warmup
    return peak_lr * (steps - s) / (steps - warmup)

print("lr at steps 1, 150, 1500, 2999:", " ".join(f"{lr_at(s):.2e}" for s in (1, 150, 1500, 2999)))

# trainable LoRA weights: q,k,v,o,gate,up,down
per_rank = L * (9 * h + 2 * kv + 3 * ffn)
train = per_rank * rank
print(f"trainable weights: {train:,} ({train / (params_b * 1e9):.2%} of base)")

# memory estimate (GB): weights + adapter state + activations (checkpointed) + logits + 1 GB overhead
GB = 1e9
tokens = batch * ctx
weights = params_b * GB * 4.5 / 8
adapter = train * 16
acts = tokens * h * 2 * L + tokens * (10 * h + 3 * ffn) * 2
logits = tokens * vocab * 4
parts = {"weights (4-bit)": weights, "adapter+grads+Adam": adapter, "activations": acts, "logits": logits, "overhead": 1 * GB}
for k, v in parts.items():
    print(f"  {k:<20}{v / GB:6.2f} GB")
print(f"  {'peak estimate':<20}{sum(parts.values()) / GB:6.2f} GB")

# evaluation cost: forward only is about 1/3 of forward+backward
save = 250
train_tokens_between = save * eff * avg
for eval_rows in (500, 3000):
    cost = eval_rows * avg / 3
    print(f"eval {eval_rows:>4} rows every {save} steps: {cost / train_tokens_between:.1%} extra time")

print("checkpoints:", steps // save, "| early stop after", 3 * save, "steps without gain")
print(f"checkpoint size with optimizer state: {train * 12 / GB:.2f} GB; weights only: {train * 4 / GB:.2f} GB")
\`\`\`

\`\`\`text
context: 512
epochs equivalent: 2.0
tokens per step (avg rows): 1040 | padded to context: 4096
warmup share: 5.0%
lr at steps 1, 150, 1500, 2999: 1.33e-06 2.00e-04 1.05e-04 7.02e-08
trainable weights: 41,943,040 (0.52% of base)
  weights (4-bit)       4.52 GB
  adapter+grads+Adam    0.67 GB
  activations           1.76 GB
  logits                2.10 GB
  overhead              1.00 GB
  peak estimate        10.05 GB
eval  500 rows every 250 steps: 8.3% extra time
eval 3000 rows every 250 steps: 50.0% extra time
checkpoints: 12 | early stop after 750 steps without gain
checkpoint size with optimizer state: 0.50 GB; weights only: 0.17 GB
\`\`\`

### Experiment matrix

Change one thing at a time. Run A, B, C and E first; D only if facts are wrong; F only if E beats B; G last.

| Run | Data | Steps | LR | Rank / alpha | Precision | Question |
|---|---|---|---|---|---|---|
| A: smoke | 12K | 200 | 2e-4 | 16 / 16 | 4-bit | Does it run, and how fast? |
| B: baseline | 12K | 3,000 | 2e-4 | 16 / 16 | 4-bit | Reference point |
| C: lower LR | 12K | 3,000 | 1e-4 | 16 / 16 | 4-bit | Is B memorizing phrasing? |
| D: more capacity | 12K | 3,000 | 1e-4 | 32 / 32 | 4-bit | Does rank limit recall? |
| E: more data | 105K | 3,000 | 2e-4 | 16 / 16 | 4-bit | Does variety beat repetition? |
| F: full pass | 105K | 13,125 | best so far | best so far | 4-bit | Is the volume worth it? |
| G: precision | best data | best | best | best | 16-bit | Is 4-bit costing accuracy? |

### Where this can fool you

- **Loss will look great and mean little.** Templated rows are easy to predict. Choose the winner by scoring answers on a test set plus hand-written questions, separately for facts, calculations and refusals.
- **Set pass marks before training.** For example, zero leaks of confidential values, and calculation accuracy measured on its own.
- **Do not rely on an 8B model for arithmetic.** If calculations fail, move them into code the model calls. More rank is unlikely to help.
- **Match the prompt format at inference.** Use the same chat template and system prompt you trained with.
- **Measure, do not assume.** Run A gives you real speed and peak memory. Multiply A's time by 15 for B (3,000 / 200). Enter both into the calculator.

### Second example: a 30-step smoke test

An example from a different tool, with epochs 0 and max steps 30:

| Group | Setting | Value |
|---|---|---|
| Training | Epochs | 0 |
| | Batch size | 2 |
| | Learning rate | 0.0005 |
| | Optimizer | AdamW |
| | Max steps | 30 |
| | Context | 32768 |
| | Warmup steps | 3 |
| LoRA | Rank | 16 |
| | Alpha | 16 |
| | Dropout | 0 |
| | Variant | lora |


### Smoke test: the arithmetic (runnable)

\`\`\`python
batch, grad_accum = 2, 1          # grad_accum is not in the form; 1 is an assumption
max_steps, warmup, peak_lr = 30, 3, 5e-4
context, r, alpha = 32768, 16, 16

effective_batch = batch * grad_accum
print("effective batch (sequences/step):", effective_batch)
print("sequences seen in the whole run :", effective_batch * max_steps)
print("max tokens per step             :", effective_batch * context)
print(f"warmup share of the run         : {warmup / max_steps:.0%}")
print("LoRA scale alpha/r              :", alpha / r)

def lr_at(step):
    """linear warmup, then linear decay to 0 (assumed scheduler)"""
    if step <= warmup:
        return peak_lr * step / warmup
    return peak_lr * (max_steps - step) / (max_steps - warmup)

print("step: lr")
for s in (1, 2, 3, 4, 10, 20, 29, 30):
    print(f"{s:>4}: {lr_at(s):.2e}")

# trainable LoRA parameters, Llama-3.1-8B shapes (hidden 4096, kv 1024, ffn 14336, 32 layers)
mods = {"q": (4096, 4096), "k": (4096, 1024), "v": (4096, 1024), "o": (4096, 4096),
        "gate": (4096, 14336), "up": (4096, 14336), "down": (14336, 4096)}
per_layer = sum(r * (i + o) for i, o in mods.values())
total = per_layer * 32
print(f"trainable params, all-linear r={r}: {total:,} ({total / 8.03e9:.2%} of 8.03B)")
for rr in (8, 16, 64):
    print(f"  r={rr:>2}: {sum(rr * (i + o) for i, o in mods.values()) * 32:,}")
print(f"AdamW fp32 states (2 x 4 B per trainable param): {total * 8 / 1e9:.2f} GB")
\`\`\`

\`\`\`text
effective batch (sequences/step): 2
sequences seen in the whole run : 60
max tokens per step             : 65536
warmup share of the run         : 10%
LoRA scale alpha/r              : 1.0
step: lr
   1: 1.67e-04
   2: 3.33e-04
   3: 5.00e-04
   4: 4.81e-04
  10: 3.70e-04
  20: 1.85e-04
  29: 1.85e-05
  30: 0.00e+00
trainable params, all-linear r=16: 41,943,040 (0.52% of 8.03B)
  r= 8: 20,971,520
  r=16: 41,943,040
  r=64: 167,772,160
AdamW fp32 states (2 x 4 B per trainable param): 0.34 GB
\`\`\`

- **Labels:** the ranges quoted above (1e-4 to 3e-4, rank 8 to 64, dropout 0.05 to 0.1) are common practice, not guarantees. Your data and model change the right answer.

### Smoke test: reading it

- **What it is:** a quick **smoke test**: 60 sequences, 30 steps, scale 1, no regularization.
- **Strengths:** cheap, fast, proves the data pipeline and export path.
- **Risks**
  - Learning rate 5e-4 is high for LoRA. With so few steps it may be fine, but watch for loss spikes.
  - Context 32,768 likely costs far more memory than short examples need.
- **For a real run**
  - Set epochs (1 to 3), or a few hundred steps and up.
  - Set context to about your longest typical example.
  - Lower the learning rate to about 2e-4, and raise accumulation for an effective batch of 8 to 32.
  - Hold out a validation set and watch its loss.


## Symptom to knob

| What you see | Likely cause | First change |
|---|---|---|
| Loss does not move | rate too low, or too few steps | raise learning rate, or steps |
| Loss spikes or NaN | rate too high, no warmup | halve the rate, add warmup, clip gradients |
| Output gibberish or forgets skills | rate or alpha too high, too many steps | lower rate or alpha, fewer steps |
| Training loss low, validation loss rising | overfitting | fewer epochs, dropout 0.05, more varied data, lower rank |
| Validation loss falls but answers get worse | templated validation set | score real answers; pick an earlier checkpoint |
| Plateaus high on clean data | underfitting | raise rank, more steps, check data |
| Out of memory | batch, context, precision | lower batch and raise accumulation, shorten context, 4-bit |
| Run is much slower than expected | padding, checkpointing, eval cost | pack rows, smaller eval set, check context |

## Sources and labels

- **Calculated:** steps, warmup, parameter counts, checkpoint sizes, eval overhead (see the script above).
- **Estimated:** memory, from the formula shown in the script. Calibrate with one measured run.
- **Common practice, not guarantees:** learning rate 1e-4 to 3e-4, rank 8 to 64, dropout 0.05 to 0.1, weight decay 0.01, epochs by data size.
- **Papers:** LoRA (Hu et al., 2021), QLoRA (Dettmers et al., 2023), rsLoRA (Kalajdzievski, 2023), DoRA (Liu et al., 2024), LoftQ (Li et al., 2023), PiSSA (Meng et al., 2024). Unsloth links are in [Sources](#/learn/inference/90-sources).
`,z=`# Benchmarking and troubleshooting

**Do not buy or recommend hardware from a formula alone.** Measure your model, quant, engine and prompt.

## Record separately

- **Prefill tok/s**
- **Decode tok/s**
- **Time to first token**
- **Peak memory**
- **Aggregate tok/s and p95 latency** at your expected concurrency

## Control

- Model and quant
- Engine version
- Context length, prompt length and output length
- Power limit

\`\`\`bash
llama-bench -m model.gguf -p 512,4096 -n 128
\`\`\`

- \`-p\` tests prompt (prefill) sizes, \`-n\` tests generated (decode) tokens.
- Run each case several times and report the spread.
- Compare decode against your ceiling: real decode is often 60 to 85% of it, and often lower with long context.

## Diagnosing a gap

\`\`\`flow
llm-trouble
\`\`\`

| Symptom | Check |
|---|---|
| Decode far below ceiling | Are layers or KV cache spilling to CPU? Check \`-ngl\` and VRAM use |
| Slow first token | Prompt length and prefill rate |
| Speed falls over time | Thermal or power throttling |
| Out of memory under load | KV cache x concurrency |
| Model will not load on AMD | Backend support for that exact card; try Vulkan |
| Newer model fails in an app | The app's bundled llama.cpp is old (a known GPT4All problem) |

## Example: reading a result (hypothetical numbers, not a measurement)

- Suppose you measure 5 tok/s on a 40 GB model on a 32 GB card.
- The split math gives a ceiling of 7.1 tok/s, so you reached 70% of it.
- That is inside the usual 60 to 85% range, so nothing is broken. The model simply does not fit.
- Fix: a smaller quant or more memory. Do not tune flags.
`,B=`# Choosing hardware

**Decide the model, quant, context length and user count before looking at hardware.**

\`\`\`flow
llm-choose
\`\`\`

## Decision table

| If you need | Start with | Trade-off |
|---|---|---|
| Fast single-user chat, up to about 30B | One 24 to 32 GB RTX card | Hard capacity wall |
| Large MoE models, one user | Mac Studio (M5 Max or Ultra) | No CUDA |
| CUDA development on big models | DGX Spark | Slow decode (273 GB/s) |
| Cheapest large memory on x86 | Ryzen AI Max | Slow decode, less mature software |
| Many concurrent users | vLLM or SGLang on data center GPUs or RTX PRO 6000 | Cost and operations |

## Questions to ask first

- Which model and quant will I really run?
- What context length, and how many users at once?
- Is it mostly chat (decode matters) or RAG over long prompts (prefill matters)?
- Do I need CUDA?

## Challenge your reason for going local

- **Good reasons:** data must not leave the machine, offline use, steady high utilization, or learning the stack.
- **"It will be cheaper" is a claim to calculate:**

\`\`\`text
break-even months = hardware cost / (monthly spend avoided - monthly power and upkeep)
\`\`\`

- **Example (assumed numbers, not data):** a $6,950 box that replaces $300 a month of API spend, minus $20 power, breaks even in \`6950 / 280 = 24.8\` months.
- **Rent before you buy.** A DGX Spark rents for about $0.30 to $0.80 per hour on several services (prices vary, check live).
- **Prices move.** In 2026 a memory shortage pushed GPU and unified-memory prices up sharply. Check live prices on the day.
`,V=`# Self-test

Answer in your head first, then open the answer.

\`\`\`qa
1. Why does a 40 GB model run at about 7 tok/s on a 32 GB RTX 5090 when the card's ceiling looks like 45?
---
It does not fit. About 12 GB of weights sit in system RAM, and the time to read them (12/96 = 0.125 s) dominates the time to read the VRAM part (28/1792 = 0.0156 s). 1 / 0.141 = 7.1 tok/s.
\`\`\`

\`\`\`qa
2. What happens to KV cache memory if you double both context and users?
---
It grows 4x. KV memory is linear in context and linear in users.
\`\`\`

\`\`\`qa
3. Why can an MoE model be fast to decode but still need a large machine?
---
Only the active experts are read per token, so decode is quick. But every expert must be stored in memory, so capacity must cover all of them.
\`\`\`

\`\`\`qa
4. Why does pipeline-splitting across two GPUs not double single-user speed?
---
Each token still passes through the cards one after the other, so only one is working at a time. You gain capacity, not speed.
\`\`\`

\`\`\`qa
5. Which number would you check first for a slow RAG app: prefill or decode?
---
Prefill (time to first token). RAG prompts are long, so reading them dominates. Measure both.
\`\`\`

\`\`\`qa
6. What does NVLink-C2C change compared with PCIe?
---
It links the CPU and GPU dies inside one package, coherently, at far higher bandwidth (NVIDIA quotes 900 GB/s, about 7x PCIe 5.0 x16, for Grace Hopper). The two share one memory pool, so weights are not copied across a bus. PCIe is the bus between separate chips on a motherboard.
\`\`\`

\`\`\`qa
7. Is Radeon "the same as RTX" for local LLMs?
---
No. The hardware design is similar (own VRAM, PCIe), but the software differs: ROCm or Vulkan instead of CUDA, and support depends on the exact card, OS and engine. Verify before buying.
\`\`\`

\`\`\`qa
8. Why is MLX not a hardware architecture?
---
It is Apple's array framework, software built on Metal. The hardware is Apple silicon with unified memory.
\`\`\`

\`\`\`qa
9. When is a bandwidth ceiling not a benchmark?
---
Always. It is arithmetic (bandwidth / bytes read per token) for batch 1 and dense models. Real decode is often 60 to 85% of it, and MoE models and batching change the picture.
\`\`\`

## Try it yourself

- Run the estimator from the sizing page. Change the bandwidth to your own machine and compare with a \`llama-bench\` result.
- Size a 32B model at Q4_K_M and Q5_K_M against a 24 GB card.
- Compute the break-even months for a purchase you are considering.
`,H=`# Sources and corrections

*Checked 31 December 2026. Prices move; confirm before buying.*

## Specs and prices used

| Claim | Source |
|---|---|
| Mac Studio M5 Max: 614 GB/s (40-core GPU), 460 GB/s (32-core); up to 128 GB. M5 Ultra: 1.2 TB/s, up to 512 GB | [Apple Support, Mac Studio tech specs](https://support.apple.com/en-us/128107) |
| DGX Spark: GB10, 20-core Arm, 128 GB LPDDR5x 273 GB/s, NVLink-C2C, ConnectX-7 | [NVIDIA DGX Spark page](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) and [partner spec listing](https://scan.co.uk/products/nvidia-dgx-spark-personal-ai-supercomputer-gb10-blackwell-superchip-4tb-ssd-128gb-lpddr5x-connectx7) |
| Unsloth on Mac trains with MLX; Studio needs Apple Silicon (M1+) and macOS 14+; bitsandbytes 4-bit to MLX conversion exists in newer unsloth-zoo (older versions error); LoftQ and PiSSA unsupported on Apple Silicon per the Studio screen in the notes | [Unsloth: fine-tune on a Mac](https://unsloth.ai/docs/get-started/fine-tuning-llms-guide/fine-tune-on-mac), [Unsloth requirements](https://docs.unsloth.ai/get-started/installing-+-updating/hardware-requirements), [unsloth-zoo commit 797b791](https://github.com/unslothai/unsloth-zoo/commit/797b791fc92a68a062be0e4d5b16452e1a619137) (as of 2 Jan 2027) |
| Part 0 to 9 notes of a C++/CUDA Llama 3.2 1B engine (concepts, SafeTensors loading, embedding gather, RMSNorm, RoPE, Q/K/V, attention, SwiGLU MLP, KV cache, paging, batching); Llama 3.2 1B config: 16 layers, hidden 2048, 32/8 heads, head dim 64, MLP 8192, vocab 128256, rope theta 500000 with llama3 scaling (factor 32), tied embeddings, bfloat16 | Video series: [AI inference as simply as possible](https://youtu.be/ef0mOukUE6U), [loading weights](https://youtu.be/39_gWVbYgB4), [embedding gather](https://youtu.be/0V1lVIzGyqs), [RMSNorm](https://youtu.be/my8VrOUVWo0), [RoPE](https://youtu.be/4gL0hd9UEAY), [Q/K/V with cuBLAS](https://youtu.be/8_HJH7pbw78), [self-attention](https://youtu.be/tTULacSPXkc), [feed-forward and SwiGLU](https://youtu.be/HjllfB1IPrE), [decode and KV cache](https://youtu.be/yFwPpH1Hb14), [static and continuous batching](https://youtu.be/ei3M0Ex0qHA) (links as given in the author's notes; not opened here). Config read from [unsloth/Llama-3.2-1B-Instruct config.json](https://huggingface.co/unsloth/Llama-3.2-1B-Instruct/blob/main/config.json) (as of 2 Jan 2027) |
| DGX Spark price $6,950, up from $3,999 at launch | [DigiAlps price tracker, 25 Dec 2026](https://digialps.com/dgx-spark-price-which-models-fit) citing NVIDIA US Marketplace |
| NVLink-C2C: 900 GB/s, 7x PCIe 5.0 x16 (Grace Hopper) | [NVIDIA Technical Blog: Grace Hopper architecture](https://developer.nvidia.com/blog?p=57192) |
| RTX 5090: 32 GB GDDR7, 1,792 GB/s, $1,999 MSRP | [RunPod RTX 5090 guide](https://runpod.io/articles/guides/nvidia-rtx-5090) |
| RTX 5090 street price $6,999.99 | [MaxMyBuild price page](https://maxmybuild.com/graphics-cards/geforce-rtx-5090) |
| Ryzen AI Max+ 395: 128 GB LPDDR5x-8000, 256 GB/s, $4,000 developer box | [AMD product page](https://amd.com/en/products/processors/desktops/ryzen/ryzen-ai-halo/ryzen-ai-max-plus-395.html) and [TechPowerUp review](https://techpowerup.com/review/amd-ryzen-ai-max-395-strix-halo-mini-pc/single-page.html) |
| Strix Halo GPU memory limits (96 GB Windows, ~112 GB Linux) | [XERJ sizing guide](https://xerj.org/science/strix-halo-ryzen-ai-max-395-llm-vram-calculator) (third party) |
| Radeon AI PRO R9700: 32 GB, 640 GB/s, 300 W | [BestLLMFor guide](https://bestllmfor.com/guide/radeon-ai-pro-r9700-32-go-ia-locale) |
| ExLlamaV2 archived; development moved to ExLlamaV3 | [ExLlamaV2 repository](https://github.com/turboderp/exllamav2) |
| GPT4All last release Feb 2025; maintenance mode | [GPT4All releases](https://github.com/nomic-ai/gpt4all/releases/latest) and [status review](https://bestfreewebresources.com/gpt4all-2026-still-maintained) |
| llama.cpp backends (CUDA, HIP, Vulkan, Metal, SYCL) | [llama.cpp build docs](https://github.com/ggml-org/llama.cpp/blob/master/docs/build.md) |
| MLX, Ollama and LM Studio on Apple silicon | [MLX vs llama.cpp guide](https://acta.ai/blogs/mlx-vs-llama-cpp-apple-silicon) (third party) |
| CUDA, ROCm, Vulkan, Metal support overview | [Stack comparison, 2026](https://myaihardware.com/deep-dive/cuda-vs-rocm-vs-sycl-vs-metal-vs-vulkan-2026) (third party) |

- **Rules of thumb, not from these pages:** overhead of 1 to 3 GB, real decode at 60 to 85% of ceiling, quantization bit widths, the formulas and the command examples.
- **PCIe rates** (about 32 GB/s for 4.0 x16, about 64 GB/s for 5.0 x16 per direction) are standard link rates, not measurements.

## Corrections to the original notes

| Original | Problem | Corrected |
|---|---|---|
| 40 GB model: RTX 4090 25 tok/s, RTX 5090 44 tok/s | It does not fit in 24 GB or 32 GB | With overflow in system RAM a 5090 tops out near 7 tok/s |
| "40B model" read as 40 GB | 40B counts parameters, not bytes | About 80 GB at FP16, 20 to 24 GB at 4-bit |
| Bandwidth / weights = token speed | A ceiling for single-user decode only | Plan on roughly 60 to 85% (rule of thumb) |
| RTX is nearly 50x faster than Apple | Far too high | A 5090 is about 2.9x an M5 Max and 1.5x an M5 Ultra by bandwidth |
| Apple is "a little slower" | Depends on the chip | M5 Ultra (1.2 TB/s) has more bandwidth than an RTX 4090 (1,008 GB/s) |
| DGX Spark listed under Intel + Nvidia | Its CPU is Arm | 20-core Arm CPU + Blackwell GPU |
| DGX Spark "NVLink" | NVLink-C2C is the on-package CPU-GPU link; classic NVLink is GPU to GPU | Two Sparks connect over ConnectX-7 |
| NVLink-C2C "5x PCIe 5" (chat) | NVIDIA's figure is 7x, for Grace Hopper | 900 GB/s, about 7x PCIe 5.0 x16; no published GB10 figure found |
| VRAM + RAM "share" weights | Layers are split | The slow part dominates |
| MLX "architecture" | MLX is software | Apple's array framework on Metal |
| M5 Max memory "48 to 128 GB" | Base M5 Max has 36 GB | 36, 48, 64 or 128 GB |
| M5 Max Mac Studio 128 GB price $5,399 (chat) | Not verified; sources conflict | Check apple.com |
| Strix Halo box $3,649 (chat) | Not verified | AMD's own box is $4,000 |
| GPT4All "looks dormant" | More specific facts exist | Unmaintained since Feb 2025; its llama.cpp fork lags |
| Unsloth is fine-tuning only (chat) | Outdated | The current app also runs models |
| Strix Halo GPU cap "about 96 GB" | OS dependent | 96 GB Windows; about 112 GB Linux (third party) |
`,U=e(t(),1),W=n(),G=(0,U.lazy)(()=>i(()=>import(`./LoraCalc-D6FfENVw.js`),__vite__mapDeps([0,1]),import.meta.url)),K=(0,U.lazy)(()=>i(()=>import(`./LearnFlow-DBywi2TX.js`),__vite__mapDeps([2,1,3,4,5,6]),import.meta.url)),q=Object.assign({"./claude-code/00-intro.md":u,"./claude-code/01-install.md":d,"./claude-code/02-big-picture.md":f,"./claude-code/10-instructions.md":p,"./claude-code/11-everyday.md":m,"./claude-code/12-prompting.md":h,"./claude-code/20-settings.md":g,"./claude-code/21-skills.md":ee,"./claude-code/22-agents.md":te,"./claude-code/23-hooks.md":_,"./claude-code/24-mcp.md":v,"./claude-code/30-memory.md":y,"./claude-code/31-worktrees.md":b,"./claude-code/32-plugins.md":x,"./claude-code/33-marketplaces.md":S,"./claude-code/34-advanced.md":C,"./claude-code/40-ref-keys.md":w,"./claude-code/41-ref-commands.md":T,"./claude-code/42-ref-plugins-skills.md":E,"./claude-code/50-walkthrough.md":D,"./claude-code/51-self-test.md":O,"./claude-code/60-sources.md":k}),J=Object.assign({"./inference/01-hardware.md":A,"./inference/02-fundamentals.md":j,"./inference/02b-engine-walkthrough.md":M,"./inference/02c-engine-attention-mlp.md":N,"./inference/02d-engine-decode-batching.md":P,"./inference/03-sizing.md":F,"./inference/04-quantization.md":I,"./inference/05-engines.md":ne,"./inference/06-finetuning.md":L,"./inference/06b-hyperparameters.md":R,"./inference/07-benchmarking.md":z,"./inference/08-choosing.md":B,"./inference/09-selftest.md":V,"./inference/90-sources.md":H}),Y=[[`start`,`Start`],[`101`,`101 · Basics`],[`201`,`201 · Intermediate`],[`301`,`301 · Advanced`],[`ref`,`Reference`]],X=e=>e<10?`start`:e<20?`101`:e<30?`201`:e<40?`301`:`ref`,Z=[[`learn`,`Guide`],[`ref`,`Reference`]],re=e=>e<90?`learn`:`ref`;function Q(e,t){let n=Object.entries(e).map(([e,n])=>{let r=e.split(`/`).pop().replace(/\.md$/,``);return{id:r,level:t(parseInt(r,10)),title:(n.match(/^# (.+)$/m)?.[1]??r).replace(/`/g,``),body:n}}).sort((e,t)=>e.id.localeCompare(t.id)),r=new l({fields:[`title`,`body`],storeFields:[`title`],searchOptions:{prefix:!0,fuzzy:.2,boost:{title:3}}});return r.addAll(n),{pages:n,index:r}}var $={"claude-code":{label:`Claude Code guide`,levels:Y,filters:!0,...Q(q,X)},inference:{label:`Inference & local LLM guide`,levels:Z,filters:!1,...Q(J,re)}};function ie({lang:e,text:t}){let[n,r]=(0,U.useState)(!1);return(0,W.jsxs)(`div`,{className:`not-prose relative my-4`,children:[(0,W.jsx)(`button`,{type:`button`,onClick:async()=>{try{await navigator.clipboard.writeText(t),r(!0),setTimeout(()=>r(!1),1500)}catch{}},className:`btn-ghost absolute right-2 top-2 !px-3 !py-0.5 text-xs`,"aria-label":`Copy ${e||`code`} to clipboard`,children:n?`Copied ✔`:`Copy`}),(0,W.jsx)(`pre`,{tabIndex:0,className:`overflow-x-auto rounded-lg border border-line bg-card p-4 pr-20 text-[13px] leading-relaxed`,children:(0,W.jsx)(`code`,{children:t})})]})}var ae={a:({href:e=``,children:t,...n})=>e.startsWith(`#/`)?(0,W.jsx)(r,{to:e.slice(1),children:t}):(0,W.jsx)(`a`,{href:e,...n,target:`_blank`,rel:`noopener noreferrer`,children:t}),pre:({children:e})=>(0,W.jsx)(W.Fragment,{children:e}),code:({className:e,children:t})=>{let n=String(t??``),r=/language-(\w+)/.exec(e??``)?.[1];if(r===`qa`){let[e,...t]=n.replace(/\n$/,``).split(`
---
`);return(0,W.jsxs)(`details`,{className:`not-prose my-3 rounded-lg border border-line bg-card p-3`,children:[(0,W.jsx)(`summary`,{className:`cursor-pointer font-medium`,children:e}),(0,W.jsx)(`div`,{className:`mt-2 whitespace-pre-line text-sm`,children:t.join(`
---
`)})]})}return r===`calc`?(0,W.jsx)(U.Suspense,{fallback:(0,W.jsx)(`p`,{role:`status`,children:`Loading calculator…`}),children:(0,W.jsx)(G,{})}):r===`flow`?(0,W.jsx)(U.Suspense,{fallback:(0,W.jsx)(`p`,{role:`status`,children:`Loading diagram…`}),children:(0,W.jsx)(K,{id:n.trim()})}):r||n.includes(`
`)?(0,W.jsx)(ie,{lang:r??``,text:n.replace(/\n$/,``)}):(0,W.jsx)(`code`,{children:t})}};function oe({topic:e,current:t,onNavigate:n}){let{pages:i,index:a,levels:o,filters:s,label:c}=$[e],[l,u]=(0,U.useState)(``),[d,f]=(0,U.useState)(`all`),p=(0,U.useMemo)(()=>l.trim()?a.search(l.trim()).slice(0,12):[],[l,a]);return(0,W.jsxs)(`nav`,{"aria-label":c,className:`p-4`,children:[(0,W.jsx)(`label`,{className:`label mb-1 block`,htmlFor:`learn-search`,children:`Search this guide`}),(0,W.jsx)(`input`,{id:`learn-search`,type:`search`,value:l,onChange:e=>u(e.target.value),placeholder:`e.g. hooks, worktree, paths`,className:`mb-3 w-full rounded-lg border border-line bg-bg px-3 py-1.5 text-sm`}),l.trim()?(0,W.jsxs)(`ul`,{"aria-label":`Search results`,className:`space-y-1`,children:[p.length===0&&(0,W.jsx)(`li`,{className:`text-sm text-muted`,children:`No matches.`}),p.map(t=>(0,W.jsx)(`li`,{children:(0,W.jsx)(r,{className:`block rounded px-2 py-1 text-sm hover:bg-card`,to:`/learn/${e}/${t.id}`,onClick:()=>{u(``),n()},children:t.title})},t.id))]}):(0,W.jsxs)(W.Fragment,{children:[s&&(0,W.jsx)(`div`,{role:`group`,"aria-label":`Filter by level`,className:`mb-3 flex flex-wrap gap-1`,children:[`all`,`101`,`201`,`301`].map(e=>(0,W.jsx)(`button`,{type:`button`,"aria-pressed":d===e,onClick:()=>f(e),className:`rounded-full border px-3 py-0.5 text-xs ${d===e?`border-fg bg-fg text-bg`:`border-line`}`,children:e===`all`?`All`:e},e))}),o.filter(([e])=>!s||d===`all`||e===`start`||e===`ref`||e===d).map(([a,o])=>(0,W.jsxs)(`section`,{className:`mb-4`,children:[(0,W.jsx)(`h2`,{className:`label mb-1`,children:o}),(0,W.jsx)(`ul`,{children:i.filter(e=>e.level===a).map(i=>(0,W.jsx)(`li`,{children:(0,W.jsx)(r,{to:`/learn/${e}/${i.id}`,onClick:n,"aria-current":i.id===t?`page`:void 0,className:`block rounded px-2 py-1 text-sm hover:bg-card ${i.id===t?`bg-card font-semibold`:``}`,children:i.title})},i.id))})]},a))]})]})}function se({topic:e=`claude-code`}){let{pages:t,levels:n,label:i}=$[e],{id:l}=o(),[u,d]=(0,U.useState)(!1),f=t.findIndex(e=>e.id===l),p=t[f];return(0,U.useEffect)(()=>{document.title=p?`${p.title} · ${i}`:i,document.getElementById(`learn-main`)?.focus(),window.scrollTo(0,0)},[p,i]),l?(0,W.jsxs)(`div`,{className:`md:grid md:grid-cols-[18rem_1fr]`,children:[(0,W.jsx)(`div`,{className:`border-b border-line p-3 md:hidden`,children:(0,W.jsx)(`button`,{type:`button`,className:`btn-ghost`,"aria-expanded":u,"aria-controls":`learn-sidebar`,onClick:()=>d(!u),children:`Guide menu`})}),(0,W.jsx)(`aside`,{id:`learn-sidebar`,className:`${u?`block`:`hidden`} border-r border-line bg-bg md:sticky md:top-[3.25rem] md:block md:h-[calc(100vh-3.25rem)] md:overflow-y-auto`,children:(0,W.jsx)(oe,{topic:e,current:l,onNavigate:()=>d(!1)})}),(0,W.jsx)(`main`,{id:`learn-main`,tabIndex:-1,className:`min-w-0 p-5 md:p-10`,children:p?(0,W.jsxs)(`article`,{className:`prose mx-auto max-w-3xl dark:prose-invert`,children:[(0,W.jsx)(`p`,{className:`label !mb-0`,children:n.find(([e])=>e===p.level)?.[1]}),(0,W.jsx)(s,{remarkPlugins:[c],components:ae,children:p.body}),(0,W.jsxs)(`div`,{className:`not-prose mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-4`,children:[f>0&&(0,W.jsxs)(r,{className:`underline`,to:`/learn/${e}/${t[f-1].id}`,children:[`← `,t[f-1].title]}),f<t.length-1&&(0,W.jsxs)(r,{className:`ml-auto underline`,to:`/learn/${e}/${t[f+1].id}`,children:[t[f+1].title,` →`]})]})]}):(0,W.jsxs)(`p`,{children:[`Page not found. `,(0,W.jsx)(r,{className:`underline`,to:`/learn`,children:`Back to Learning`})]})})]}):(0,W.jsx)(a,{to:`/learn/${e}/${t[0].id}`,replace:!0})}export{se as default};