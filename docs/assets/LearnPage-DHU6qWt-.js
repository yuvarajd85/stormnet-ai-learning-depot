const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./LearnFlow-BwQO7HAX.js","./jsx-runtime-Wy9s6hX0.js","./style-BszXC-EM.js","./index-CIDI1lde.js","./index-Ytuc78Fo.css","./style-DLioOiRN.css"])))=>i.map(i=>d[i]);
import{a as e,n as t,t as n}from"./jsx-runtime-Wy9s6hX0.js";import{a as r,i,o as a,s as o}from"./index-CIDI1lde.js";import{n as s,t as c}from"./lib-Bj3hQley.js";import l from"./es-1U6boLvN.js";var u='# Introduction: how Claude Code works\n\nClaude Code is an **agentic coding tool**. You give it a goal in plain English; it reads your project, decides which steps to take, runs tools (read files, edit files, run shell commands, call external services), looks at the results and keeps going until the goal is met or it needs you. It runs in the terminal, IDE extensions, the desktop app and the web.\n\nThe word *agentic* matters: you are not asking for one answer, you are starting a **loop**.\n\n```flow\nloop\n```\n\n*Click any node for details. Drag to pan, scroll or use the controls to zoom.*\n\n## The loop in plain words\n\n1. **Context is assembled.** Your prompt plus the instruction files (`CLAUDE.md`, rules), auto memory, and the *names and descriptions* of skills and agents are loaded.\n2. **The model decides.** It answers or asks to use a tool (for example `Read`, `Edit`, `Bash`, or a tool from an MCP server).\n3. **Guard rails run.** `PreToolUse` hooks fire, then the permission system decides allow / ask / deny from your `settings.json` rules.\n4. **The tool runs** and its result goes back into context. `PostToolUse` hooks fire.\n5. **Repeat** until the model stops. A `Stop` hook can still say "not done yet".\n\n## The building blocks (what each file is for)\n\n| Block | One-line job | Lives in |\n|---|---|---|\n| Instructions | Tell Claude about your project | `CLAUDE.md`, `.claude/rules/` |\n| Settings | Control permissions, hooks, env, model | `.claude/settings.json` |\n| Skills | Reusable workflows loaded on demand | `.claude/skills/<name>/SKILL.md` |\n| Subagents | Specialists with their own context window | `.claude/agents/<name>.md` |\n| Hooks | Code that always runs at a lifecycle event | `settings.json` → `hooks` |\n| MCP | Connect external tools and data | `.mcp.json` |\n| Memory | Notes Claude saves for itself | `~/.claude/projects/.../memory/` |\n| Worktrees | Parallel sessions in separate checkouts | `--worktree`, `.worktreeinclude` |\n| Plugins | Bundle all of the above to share | `.claude-plugin/plugin.json` |\n\n**Instructions vs. hooks:** instructions *ask* Claude to behave a certain way; hooks and permissions *enforce* it. If something must always happen, use a hook or a permission rule, not a sentence in `CLAUDE.md`.\n\n## How to use this guide\n\n- **Start here → Installation.** Then work through the levels in order.\n- **101 · Basics**: instruction files, everyday commands, writing good prompts.\n- **201 · Intermediate**: settings and permissions, skills, subagents, hooks, MCP.\n- **301 · Advanced**: auto memory, worktrees, plugins and marketplaces, goal-driven and parallel work.\n- **Reference** has the key tables and the sample-project walkthrough.\n\n> Every topic follows the same four questions: **what it is for**, **where and when it is used**, **where to declare it**, and **a working example**.\n',d=`# Installation (step by step)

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
`,g='# settings.json, settings.local.json, permissions and precedence\n\n**What it is for.** `settings.json` is where Claude Code\'s *behavior* is configured: which tools it may run without asking (permissions), hooks, environment variables, the default model, enabled plugins and more. Unlike `CLAUDE.md`, these are **enforced by Claude Code**, not suggestions to the model.\n\n**Where and when.** Read at startup and re-read when files change. Settings from several files are combined using the precedence rules below.\n\n## Where to declare it\n\n| Scope | File | Affects | Commit to git? |\n|---|---|---|---|\n| User | `~/.claude/settings.json` | you, every project | no |\n| Shared project | `.claude/settings.json` | everyone in the project | **yes** |\n| Project local | `.claude/settings.local.json` | you, this project only | no. Claude Code keeps it out of git when *it* creates the file; if you create it by hand, add it to `.gitignore` |\n| Managed | `managed-settings.json` / MDM / server-managed | your whole organization | n/a, deployed by admins |\n\n## Precedence (highest first)\n\n1. **Managed settings**: nothing below can override them (a few security keys are special: a *stricter* value from a lower level can still apply).\n2. **Command line**: `--settings <file-or-json>`, one session only.\n3. **Project local**: `.claude/settings.local.json`\n4. **Shared project**: `.claude/settings.json`\n5. **User**: `~/.claude/settings.json`\n\nA single value such as `model` is taken from the highest level that sets it. **Lists are merged, not replaced**: `permissions.allow` from all files combine, so adding a local permission never removes the team\'s. (Model-related keys such as `fallbackModel` and `modelPicker` have their own rules.) Environment variables are not a level in this stack; for pairs like `ANTHROPIC_MODEL` and `model` the docs decide per pair.\n\n```flow\nprecedence\n```\n\n## How merging really works\n\n- **Single values** (like `model`): the highest level that sets it wins.\n- **Lists** (like `permissions.allow`): **merged** across all files. A local file cannot remove a team allow rule by listing fewer.\n- **Deny wins**: if any level denies a command, it is blocked, even if another level allows it.\n- **Trust gate**: allow rules in a committed `.claude/settings.json` apply only after each user **trusts the folder**. A new teammate may still see prompts.\n- **Review `settings.json` like code**: it can run hooks and grant permissions.\n\n## Permissions\n\n`permissions` holds three rule lists, evaluated as **deny → ask → allow**:\n\n```json\n{\n  "permissions": {\n    "allow": ["Bash(npm run test *)", "Bash(npm run lint)", "Read(./src/**)"],\n    "ask":   ["Bash(git push *)"],\n    "deny":  ["Read(./.env)", "Read(./secrets/**)"],\n    "defaultMode": "default"\n  }\n}\n```\n\n```flow\npermissions\n```\n\nRule format is `Tool` or `Tool(specifier)`. Examples: `Bash(npm run build)` matches exactly that command; `Read(./.env)` matches reading `.env`. `defaultMode` accepts the permission modes (`default`, `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`).\n\nUse `/permissions` to view and edit rules interactively.\n\n## Example: a shared project file\n\n`.claude/settings.json`:\n\n```json\n{\n  "$schema": "https://json.schemastore.org/claude-code-settings.json",\n  "permissions": {\n    "allow": ["Bash(npm test)", "Bash(npm run lint)"],\n    "deny": ["Read(./.env)"]\n  },\n  "env": { "NODE_ENV": "development" },\n  "hooks": {\n    "PostToolUse": [\n      { "matcher": "Edit|Write",\n        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" }] }\n    ]\n  }\n}\n```\n\n`.claude/settings.local.json` (yours only: adds to, never replaces, the team\'s allow list):\n\n```json\n{\n  "permissions": { "allow": ["Bash(docker compose up *)"] }\n}\n```\n\n> The `$schema` line gives editor autocomplete and validation.\n\n## Common keys (see Reference → Keys for the table)\n\n`permissions`, `env`, `hooks`, `model`, `effortLevel`, `enabledPlugins`, `extraKnownMarketplaces`, `autoMemoryEnabled`, `claudeMdExcludes`, `disableAllHooks`, `statusLine`, `worktree`, `disableBundledSkills`, `skillOverrides`.\n\n## Check what loaded\n\nRun `/status` (the *Setting sources* line) and `/config` to inspect and change settings. Run `/doctor` for a setup checkup.\n',_='# Skills and commands\n\n**What a skill is for.** A reusable workflow or body of knowledge you do not want to re-explain every time ("review code", "write a release note", "deploy"). Claude sees only each skill\'s **name and description** at session start; the full `SKILL.md` loads **only when the skill is used**. That keeps context small.\n\n**Where and when it is used.** Two ways to trigger:\n\n- **You:** type `/skill-name` (for example `/code-review`).\n- **Claude:** automatically, when your request matches the skill\'s `description`.\n\n## Where to declare it\n\n| Scope | Path | Loads in |\n|---|---|---|\n| Enterprise | managed settings directory | all users where deployed |\n| Personal | `~/.claude/skills/<name>/SKILL.md` | all your projects |\n| Project | `.claude/skills/<name>/SKILL.md` | this repo (commit it) |\n| Nested | `<subdir>/.claude/skills/<name>/SKILL.md` | sessions in/below that folder |\n| Plugin | `<plugin>/skills/<name>/SKILL.md` | where enabled, as `/plugin-name:skill-name` |\n\n```flow\nskillload\n```\n\nA skill is a **folder**: `SKILL.md` plus any scripts, reference files and examples.\n\n```text\n.claude/skills/release-notes/\n├── SKILL.md\n├── scripts/collect-commits.sh\n└── templates/notes.md\n```\n\n## `SKILL.md` front matter (all fields optional; `description` recommended)\n\n`name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context` (`fork`), `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility`. Full table in *Reference → Keys*. Unknown field names are silently ignored, so spelling matters.\n\n- `name` defaults to the folder name, which becomes the command name.\n- `disable-model-invocation: true` → only you can run it (good for risky actions like deploy).\n- `user-invocable: false` → only Claude uses it (background knowledge).\n\n## Example\n\n`.claude/skills/code-review/SKILL.md`:\n\n```markdown\n---\ndescription: Review the current diff for bugs, security issues and weak error handling\ndisable-model-invocation: true\nallowed-tools: Read Grep Bash(git diff *)\n---\n\n## Current changes\n!`git diff HEAD`\n\n## Instructions\n1. List correctness bugs first, with file and line.\n2. Then security issues, then error handling.\n3. Suggest the smallest fix for each. Do not edit files.\n```\n\nThe `` !`git diff HEAD` `` line is **dynamic context injection**: Claude Code runs the command and puts its output into the skill *before* Claude sees it. Run it with `/code-review`.\n\n## Commands folder (older format)\n\n`.claude/commands/review.md` still works and is invoked as `/review`. Custom commands were **merged into skills**: prefer `.claude/skills/review/SKILL.md`. Command files support the same front matter except `name` and `paths`. **If a skill and a command share a name, the skill wins.** You do not need to migrate old commands.\n\n## Deep dive: why deterministic scripts matter\n\nInstructions in prose are interpreted by a model each time, so results can vary. A **script** inside the skill folder does the same thing every run.\n\n| | Prose instructions | Bundled script |\n|---|---|---|\n| Repeatable | approximately | yes |\n| Testable | hard | run it, assert the output |\n| Token use | model reasons through every step | model calls the script and reads a short result |\n| Best for | judgement, review, writing | counting, parsing, formatting, API calls, file conversion |\n\n**Pattern:** let the script do the mechanical work; let Claude do the judgement.\n\n```markdown\n---\ndescription: Summarize test failures\n---\nRun `${CLAUDE_SKILL_DIR}/scripts/failures.sh` and explain the top 3 causes.\n```\n\n(`${CLAUDE_SKILL_DIR}` expands to the folder containing `SKILL.md`. For plugin skills it is the skill\'s subfolder, not the plugin root.)\n\n**When plain instructions are enough:** the task is judgement-based, short, changes often, or has no mechanical step. Do not add a script just to have one.\n\n## Measure whether a skill helps\n\nThe 301 cheat sheet\'s habits: compare against a **no-skill baseline**, change **one thing** at a time, read the failures (and check the judge too). `claude plugin eval` does this for skills shipped in a plugin, repeating each run with no plugin loaded. `skill-creator` can also run evals.\n',v='# Agents and subagents\n\n**What it is for.** A **subagent** is a specialist that Claude delegates a task to. It works in **its own context window**, with its own instructions and tool list, and returns only its result to the main conversation. This keeps the main conversation clean and lets you split big jobs among specialists (reviewer, researcher, tester).\n\n**Where and when it is used.** Claude delegates automatically when a task matches the subagent\'s `description`, or you ask for it by name. Built-in subagent types include `general-purpose`, `Explore` and `Plan`.\n\n## Where to declare it\n\n| Path | Scope |\n|---|---|\n| `.claude/agents/<name>.md` | this project (commit it); higher priority |\n| `~/.claude/agents/<name>.md` | all your projects |\n| `<plugin>/agents/<name>.md` | where the plugin is enabled |\n\nOne Markdown file = one subagent. The front matter configures it; the body is its **system prompt**. `/agents` only prints a reminder to ask Claude to create/manage subagents or edit these folders directly.\n\n## Front matter fields\n\n| Field | Required | Meaning |\n|---|---|---|\n| `name` | yes | unique id (≤256 chars). Hooks receive it as `agent_type` |\n| `description` | yes | **when** Claude should delegate to it |\n| `tools` | no | allow-list, e.g. `Read, Grep, Bash`. Omitted = inherits all tools available to subagents |\n| `disallowedTools` | no | tools removed from the list |\n| `model` | no | `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit` |\n| `permissionMode` | no | `default`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`, `plan` (ignored for plugin subagents) |\n| `maxTurns` | no | stop after N agentic turns |\n| `skills` | no | skills preloaded (full content) into the subagent |\n| `mcpServers` | no | extra MCP servers for this subagent |\n| `hooks` | no | hooks active only while it runs (ignored for plugin subagents) |\n| `memory` | no | `user`, `project` or `local`: persistent memory across sessions |\n| `background` | no | always run in the background |\n| `effort` | no | effort level while active |\n| `isolation` | no | `worktree`: run in a temporary git worktree |\n| `color` | no | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan` |\n| `initialPrompt` | no | auto-submitted first turn when run as the main session agent (`--agent`) |\n\n```flow\nsubagent\n```\n\n## Example\n\n`.claude/agents/code-reviewer.md`:\n\n```markdown\n---\nname: code-reviewer\ndescription: Reviews diffs for bugs and security issues. Use proactively after code changes.\ntools: Read, Grep, Glob, Bash\nmodel: sonnet\ncolor: blue\n---\n\nYou are a senior reviewer. Run `git diff`, read the changed files, and report:\n1. correctness bugs  2. security issues  3. missing tests.\nBe specific: file, line, fix. Do not modify files.\n```\n\nUse it: "use the code-reviewer agent on my changes", or let Claude pick it.\n\n## Tool access and isolation\n\n- **"Do not edit files" is only a request.** If `Bash` is in `tools`, the agent can still write (`echo > file`). To enforce read-only, drop `Bash` or add a `PreToolUse` hook.\n- **Least privilege:** give a reviewer only read tools (`Read, Grep, Glob`). It cannot edit what it cannot reach.\n- **Context isolation:** the subagent\'s reading and searching never fill your main context; you receive its summary.\n- **File isolation:** `isolation: worktree` gives it its own checkout so parallel agents cannot collide.\n- Hooks from your settings also run inside subagents, with `agent_id` and `agent_type` in the input.\n\n## When to use one\n\n| Use a subagent when... | Don\'t when... |\n|---|---|\n| the task reads a lot but the answer is short (research, audit) | the task is a quick one-file edit |\n| you want a different model, tool list or permission level | you need back-and-forth with the user |\n| tasks are independent and can run in parallel | steps depend heavily on each other |\n\nRelated: **`claude agents`** opens agent view, a screen for all your background sessions; **`/background`** detaches the current session; **`/tasks`** lists background work; **`/batch`** fans a large change out to one background subagent per unit, each in its own worktree. Cheat-sheet habit: *stop for approval after the plan* before fan-out.\n',y='# Hooks (deep dive)\n\n**What it is for.** Hooks run *your* code automatically at specific points in Claude Code\'s lifecycle: format after an edit, block a dangerous command, notify when done, check that tests pass before Claude stops. They are **deterministic**: unlike an instruction in `CLAUDE.md`, they always run.\n\n**Where and when.** Configured in JSON under the `hooks` key. There is **no hooks folder**; keep your scripts anywhere (commonly `.claude/hooks/`) and reference them.\n\n## Where to declare it\n\n| Location | Scope | Shareable |\n|---|---|---|\n| `~/.claude/settings.json` | all your projects | no |\n| `.claude/settings.json` | one project | yes (commit) |\n| `.claude/settings.local.json` | one project | no |\n| managed policy settings | organization | admin-controlled |\n| plugin `hooks/hooks.json` | while plugin enabled | with the plugin |\n| skill or subagent front matter | while that skill/agent is active | with the file |\n\nHook entries **merge** across levels. Use `/hooks` to view them.\n\n## Three levels of nesting\n\n```json\n{\n  "hooks": {\n    "PreToolUse": [                          // 1. EVENT\n      {\n        "matcher": "Bash",                   // 2. MATCHER GROUP (filter)\n        "hooks": [                           // 3. HANDLER(S)\n          {\n            "type": "command",\n            "if": "Bash(rm *)",\n            "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh"\n          }\n        ]\n      }\n    ]\n  }\n}\n```\n\n(Remove the `//` comments in real JSON.)\n\n## Events and when each fires\n\n```flow\nhooks\n```\n\n| Cadence | Event | Fires |\n|---|---|---|\n| Session | `SessionStart` | session begins/resumes |\n| | `SessionEnd` | session ends |\n| | `Setup` | `--init-only`, or `--init`/`--maintenance` with `-p` |\n| Turn | `UserPromptSubmit` | prompt submitted, before Claude processes it |\n| | `UserPromptExpansion` | a typed command expands into a prompt |\n| | `Stop` | Claude finishes responding |\n| | `StopFailure` | turn ended by an API error |\n| | `Interrupt` | an interrupt ends the turn |\n| Tool loop | `PreToolUse` | before a tool runs; **can block** |\n| | `PermissionRequest` | a call needs a permission decision |\n| | `PermissionDenied` | auto mode denied a call |\n| | `PostToolUse` | after a tool succeeds |\n| | `PostToolUseFailure` | after a tool fails |\n| | `PostToolBatch` | after a parallel batch resolves |\n| Agents/tasks | `SubagentStart`, `SubagentStop` | subagent spawned / finished |\n| | `TaskCreated`, `TaskCompleted`, `TeammateIdle` | task and agent-team events |\n| Context | `PreCompact`, `PostCompact` | around compaction |\n| | `InstructionsLoaded` | a CLAUDE.md or rule file loads |\n| Environment | `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged` | config / cwd / dir / watched file changes |\n| | `WorktreeCreate`, `WorktreeRemove` | worktree created (replaces git behaviour) / removed |\n| Other | `Notification`, `MessageDisplay`, `PreSkillShellCommand`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult` | see docs |\n\n## Matchers\n\n| Matcher value | Evaluated as |\n|---|---|\n| `"*"`, `""` or omitted | match everything |\n| letters, digits, `_`, `-`, spaces, `,`, `|` only | exact name, or a list: `Edit|Write` |\n| any other character | JavaScript regex, **unanchored** (`^Edit$` for exact) |\n\nWhat the matcher tests depends on the event: tool name for tool events; `startup/resume/clear/compact/fork` for `SessionStart`; agent type for `SubagentStart/Stop`; `manual/auto` for compaction; MCP tools are named `mcp__<server>__<tool>` so `mcp__memory__.*` matches a whole server. `UserPromptSubmit`, `Stop` and several others have **no matcher** (a matcher there is ignored).\n\nNarrow further with **`if`** on a handler, using permission-rule syntax: `"Bash(git *)"`, `"Edit(*.ts)"`. One rule per handler. The `if` filter on Bash is best-effort: use permissions to *enforce* a policy.\n\n## Handler types\n\n`command` (shell), `http` (POST), `mcp_tool`, `prompt` (single-turn LLM check) and `agent` (a verifying subagent, experimental). Common fields: `type`, `if`, `timeout`, `statusMessage`, `once`. Command extras: `command`, `args` (exec form, no shell), `async`, `asyncRewake`, `shell`, `onFailure`.\n\n## How commands execute and what they receive\n\nThe command gets **JSON on stdin**:\n\n```json\n{\n  "session_id": "abc123",\n  "cwd": "/home/me/project",\n  "permission_mode": "default",\n  "hook_event_name": "PreToolUse",\n  "tool_name": "Bash",\n  "tool_input": { "command": "npm test" },\n  "tool_use_id": "toolu_01..."\n}\n```\n\nMatching hooks run **in parallel**. Handlers run from the current directory with Claude Code\'s environment; `${CLAUDE_PROJECT_DIR}` points at the project root (it stays on the session\'s start directory even inside a worktree). On macOS/Linux a hook has no controlling terminal.\n\n## Exit codes and output\n\n| Result | Meaning |\n|---|---|\n| exit **0** | success; JSON printed on stdout is applied |\n| exit **2** | **blocking error**: on blockable events the action stops and **stderr is shown to Claude** |\n| any other code | non-blocking error; the action proceeds |\n\nPrint one JSON object on exit 0 for structured control (for example a `PreToolUse` decision). Exit 2 blocks `PreToolUse`; some events (`WorktreeCreate`) fail on *any* non-zero. Check the docs\' "Exit code 2 behavior per event" table for each event.\n\n## Example 1: format after edits\n\n`.claude/hooks/format.sh` (`chmod +x`):\n\n```bash\n#!/usr/bin/env bash\nf=$(jq -r \'.tool_input.file_path // empty\')\n[ -n "$f" ] && npx prettier --write "$f" >/dev/null 2>&1\nexit 0\n```\n\n`.claude/settings.json`:\n\n```json\n{\n  "hooks": {\n    "PostToolUse": [\n      { "matcher": "Edit|Write",\n        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" }] }\n    ]\n  }\n}\n```\n\n## Example 2: block `rm -rf`\n\n`.claude/hooks/block-rm.sh`:\n\n```bash\n#!/usr/bin/env bash\ncmd=$(jq -r \'.tool_input.command\')\nif echo "$cmd" | grep -qE \'rm +-[a-z]*r[a-z]*f\'; then\n  echo "Blocked: recursive force delete. Ask the user first." >&2\n  exit 2\nfi\nexit 0\n```\n\n```json\n{ "hooks": { "PreToolUse": [ { "matcher": "Bash",\n  "hooks": [ { "type": "command", "if": "Bash(rm *)", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh" } ] } ] } }\n```\n\n### Guardrail, not a security boundary\n\nString matching is easy to evade. The `rm` and `git push` guards miss `git -C . push`, a script that calls `git push`, or `sh -c "..."` wrappers. Use them to stop honest mistakes. For hard limits combine them with `deny` rules, and write down every bypass you find in the *Self-test* exercises.\n\nSame pattern for pushes:\n\n```bash\n#!/usr/bin/env bash\ncmd=$(jq -r \'.tool_input.command // empty\')\nif [[ "$cmd" == *"git push"* ]]; then\n  echo "Blocked: push by hand after review." >&2\n  exit 2\nfi\n```\n\n## Example 3: a `Stop` hook as "definition of done"\n\nA `Stop` hook can stop Claude from finishing until your check passes. It receives `stop_hook_active` (true when Claude is already continuing because of a stop hook) and may return `{"decision":"block","reason":"..."}`. Claude Code caps this at 8 consecutive continuations. For a plain "keep going until X" use **`/goal`**, which is a built-in shortcut for a session-scoped prompt-based Stop hook.\n\n`.claude/hooks/tests-pass.sh`:\n\n```bash\n#!/usr/bin/env bash\ninput=$(cat)\n# already continuing because of this hook? let Claude stop to avoid a loop\n[ "$(echo "$input" | jq -r \'.stop_hook_active\')" = "true" ] && exit 0\nif ! out=$(npm test --silent 2>&1); then\n  jq -n --arg r "Tests still fail:\\n$(echo "$out" | tail -20)" \'{decision:"block", reason:$r}\'\nfi\nexit 0\n```\n\n```json\n{ "hooks": { "Stop": [ { "hooks": [ { "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/tests-pass.sh", "timeout": 120 } ] } ] } }\n```\n\nUse sparingly: it adds a test run to every turn.\n\n## Security\n\n- **Command hooks run with your full user permissions.** Review and test every hook before adding it, including ones you copy from others.\n- Hooks from settings files are held back until you accept the **workspace trust** dialog for the folder. In `-p`/SDK mode there is no dialog, so review a repo\'s `.claude/settings.json` before scripting `claude -p` over it.\n- Quote variables (`"$VAR"`), use absolute paths (`${CLAUDE_PROJECT_DIR}/...`), reject `..` in paths, skip `.env`, `.git/` and key files, and validate input.\n- `disableAllHooks` turns hooks off; managed hooks cannot be disabled from outside managed settings.\n\n## Using hooks efficiently\n\n- Narrow with `matcher` **and** `if` so scripts don\'t spawn on every call.\n- Format only the **edited file** (from `tool_input.file_path`), not the whole repo.\n- Use `"async": true` for slow side-effects (notifications, test runs) that shouldn\'t block Claude.\n- Keep scripts fast and quiet; set a `timeout`.\n- Prefer permissions to enforce policy, hooks to add behaviour.\n',b='# MCP and `.mcp.json`\n\n**What it is for.** The **Model Context Protocol (MCP)** is a standard way to connect AI apps to external tools and data: a database, GitHub, a ticket system, Slack. An *MCP server* exposes tools; Claude Code is the *client*. Tools appear to Claude like built-in ones, named `mcp__<server>__<tool>`.\n\n**Where and when.** Servers connect when a session starts. `/mcp` shows connected servers, handles sign-in (OAuth), and can `reconnect`, `enable` or `disable` a server.\n\n## Where to declare it (three scopes)\n\n| Scope | Stored in | Loads in | Shared with team |\n|---|---|---|---|\n| `local` (the **default**) | `~/.claude.json`, under the project\'s path | this project only | no |\n| `project` | **`.mcp.json`** in the project root | this project | **yes**, via git |\n| `user` | `~/.claude.json` | all your projects | no |\n\n```flow\nmcpscope\n```\n\nIf the same server name exists in several places, Claude Code connects once, using the highest-precedence definition (local → project → user → plugin → claude.ai connectors). Entries are **not** merged field by field. `~/.claude.json` is managed by Claude Code; don\'t hand-edit it.\n\n> **Security:** for a project-scoped server from `.mcp.json`, Claude Code asks you to **review and approve it** before first use, because it connects Claude to external tools. `claude mcp reset-project-choices` resets your answers.\n\n## Add a server (CLI)\n\n```bash\n# remote HTTP server, shared with the team (writes .mcp.json)\nclaude mcp add --transport http --scope project github https://example.com/mcp\n\n# local stdio server (note the -- separator)\nclaude mcp add --transport stdio --scope project airtable \\\n  --env AIRTABLE_API_KEY=\'${AIRTABLE_API_KEY}\' -- npx -y airtable-mcp-server\n\nclaude mcp list\nclaude mcp get github\nclaude mcp add-json <name> \'<json>\'\n```\n\n## `.mcp.json` format\n\nThere is **no `$schema` required**. The top-level key is `mcpServers`; each server is an object:\n\n| Field | Applies to | Meaning |\n|---|---|---|\n| `type` | all | `stdio`, `http`, `sse`, or `ws`. A `url` with **no** `type` is a configuration error (read as stdio) |\n| `command`, `args`, `env` | stdio | program to run, its arguments, environment |\n| `url`, `headers` | http / sse / ws | endpoint and request headers |\n| `oauth` | remote | pre-configured OAuth (`clientId`, `callbackPort`, …) |\n\n**Environment variable expansion** works in `command`, `args`, `env`, `url` and `headers`: `${VAR}` or `${VAR:-default}`. This is how you commit the file without committing secrets.\n\n```json\n{\n  "mcpServers": {\n    "api-server": {\n      "type": "http",\n      "url": "${API_BASE_URL:-https://api.example.com}/mcp",\n      "headers": { "Authorization": "Bearer ${API_KEY}" }\n    },\n    "airtable": {\n      "type": "stdio",\n      "command": "npx",\n      "args": ["-y", "airtable-mcp-server"],\n      "env": { "AIRTABLE_API_KEY": "${AIRTABLE_API_KEY}" }\n    }\n  }\n}\n```\n\n(The package names above are examples, not recommendations: check any MCP server before you run it, since it executes with your permissions.)\n\n## Controlling MCP in settings\n\n- `enableAllProjectMcpServers`, `enabledMcpjsonServers`, `disabledMcpjsonServers` decide which `.mcp.json` servers load.\n- Permission rules name MCP tools as `mcp__<server>__<tool>`. Deny and ask rules also accept globs in the tool-name position, e.g. `"deny": ["mcp__*"]`; a deny rule can match a parameter: `mcp__github__create_pull_request(repo:acme-private*)`.\n- `claude --strict-mcp-config --mcp-config file.json` loads only the servers you pass.\n\n## When to use MCP vs. other options\n\n| Need | Use |\n|---|---|\n| a live system (DB, issue tracker, browser) | MCP server |\n| a repeatable workflow of instructions | a skill |\n| deterministic reaction to an event | a hook |\n| all of the above, packaged for sharing | a plugin |\n',x='# Auto memory\n\n**What it is for.** Claude can **save notes for itself** as it works: project facts, debugging findings, your preferences, so the next session starts smarter. You do not write these; Claude does.\n\n**Where and when.** Stored per project under your home directory, never in the repo. At session start Claude Code loads the **first 200 lines or 25 KB of `MEMORY.md`**, whichever comes first. Other topic files are read when relevant.\n\n```flow\nmemoryload\n```\n\n## Where it lives\n\n```text\n~/.claude/projects/<project>/memory/\n├── MEMORY.md          # index/summary, loaded at session start\n├── debugging.md       # topic file, read when relevant\n└── architecture.md\n```\n\nThe memory for a repository can be shared across its **git worktrees on the same machine**.\n\n## Declare / control it\n\n- `/memory`: toggle auto memory, open memory files and `CLAUDE.md` files for editing.\n- Setting `autoMemoryEnabled` (`true`/`false`). The toggle saves it to `~/.claude/settings.json`; to switch it off for one project put it in that project\'s settings:\n\n```json\n{ "autoMemoryEnabled": false }\n```\n\n- `autoMemoryDirectory` changes where memory is stored.\n- Subagents can keep their own memory with the `memory:` front matter field (`user`, `project`, `local`).\n\n## CLAUDE.md vs. auto memory\n\n| `CLAUDE.md` | Auto memory |\n|---|---|\n| instructions **you** write | notes **Claude** saves |\n| shared through git | local to your machine |\n| loaded every session (keep < 200 lines) | first 200 lines / 25 KB of `MEMORY.md` |\n\nAuto memory does **not** replace shared project instructions. Anything the team must follow belongs in `CLAUDE.md`.\n\n## Example\n\nTell Claude: "remember that integration tests need `docker compose up db` first". Open `/memory` to see the entry it saved. If something is wrong, edit or delete the line: these are plain Markdown files.\n',S='# Git worktrees and `.worktreeinclude`\n\n## What a git worktree is\n\nA **git worktree** is a second (third, fourth...) working directory for the **same repository**, each on its own branch, sharing one `.git` history. Instead of switching branches in one folder, you have a folder per branch.\n\n```bash\ngit worktree add ../project-feature-a -b feature-a   # plain git, no Claude involved\n```\n\n## How Claude Code uses them\n\n**Purpose:** run several Claude sessions in parallel without their edits colliding.\n\n```bash\nclaude --worktree feature-auth      # or: claude -w feature-auth\n```\n\n- Creates `.claude/worktrees/feature-auth/` on a new branch **`worktree-feature-auth`** and starts Claude in it.\n- No name → Claude picks one (e.g. `bright-running-fox`). Re-using a name re-opens that worktree.\n- Add `.claude/worktrees/` to `.gitignore`.\n- You can also say "work in a worktree" mid-session (the `EnterWorktree` tool).\n- **Subagents** get one with `isolation: worktree` in their front matter; `/batch` gives every parallel unit its own.\n- A worktree is a fresh checkout: install dependencies there.\n- **Shared with the main checkout:** the `.git` directory, project-scope plugins, and "don\'t ask again" permission approvals (saved to the *main* checkout\'s `.claude/settings.local.json`). Untracked skills/agents/commands are read through from the main checkout.\n- Hooks: `${CLAUDE_PROJECT_DIR}` stays at the directory the session started in. A `WorktreeCreate` hook can **replace** the git logic entirely (non-git version control).\n- Settings under `worktree`: `baseRef` (`"fresh"` = branch from `origin/<default-branch>`, `"head"` = from your current local `HEAD`), `symlinkDirectories`, `sparsePaths`.\n\n> **Warning:** if you remove a worktree with `git worktree remove` and later reuse its name, Claude Code overwrites the `worktree-<name>` branch without checking for unmerged commits. Push or merge first.\n\n## `.worktreeinclude`\n\n**The problem.** A worktree is a fresh checkout, so **git-ignored** files such as `.env.local` are missing.\n\n**What it is for.** Lists which ignored files to **copy** into each new worktree.\n\n```flow\nworktree\n```\n\n**Where.** `.worktreeinclude` in the **project root**. It sits at the same level as `CLAUDE.md`.\n\n**Syntax.** Exactly `.gitignore` syntax: one pattern per line, `#` comments, `!` negation, `**` globs. There are **no other reserved words and no schema**.\n\n**Rules and limits.**\n\n- A file is copied only if it **matches a pattern here AND is git-ignored**. Tracked files are never duplicated.\n- Applies to worktrees Claude Code creates with git: `--worktree`, subagent worktrees, and parallel sessions in the desktop app.\n- A pattern starting with `**/` inside a directory that is ignored *as a whole* is copied only if that directory itself matches, or the first name after `**/` is one of the directory\'s path names (see the docs for the exact rule).\n- It copies files; it does not install dependencies or run setup.\n\n**Example:**\n\n`.worktreeinclude`\n\n```gitignore\n# secrets and local config that git ignores\n.env\n.env.local\nconfig/secrets.json\n```\n\n`.gitignore` (must already ignore them):\n\n```gitignore\n.env\n.env.local\nconfig/secrets.json\n.claude/worktrees/\n```\n\n> **Expect it to copy secrets** such as `.env`. That is the point, but the copies live in every worktree. Delete worktrees you no longer use.\n\n> Do not put real secrets in files you commit. `.worktreeinclude` itself is safe to commit: it lists names, not contents.\n\n## When to use it\n\nParallel sessions on different branches, `/batch` fan-outs, or letting a subagent experiment safely. For one branch at a time you don\'t need any of this.\n',C='# Plugins\n\n**What it is for.** A **plugin** bundles skills, subagents, hooks, MCP servers (and, for "mods", a JavaScript hooks module) into **one installable unit** with updates. Skills, agents, hooks and MCP all work *without* a plugin; use one when you want to **package and share** a setup, or install someone else\'s with one command.\n\n**Where and when.** Enabled plugins are part of **every** session, not just ones where you use them: each auto-invocable skill/agent/command contributes its name and description to context every turn; plugin MCP servers run alongside the session; plugin hooks fire. What a plugin runs, it runs **as you**: review before installing.\n\n## Anatomy\n\n```flow\nplugin\n```\n\n```text\nmy-first-plugin/\n├── .claude-plugin/\n│   └── plugin.json          # manifest (only this goes in .claude-plugin/)\n├── skills/hello/SKILL.md    # → /my-first-plugin:hello\n├── agents/reviewer.md\n├── hooks/hooks.json\n└── .mcp.json\n```\n\n`plugin.json` fields: `name` (required, no spaces, becomes the prefix on every skill and agent), `description`, `version` (optional), `author` (`name` required inside it; `email`, `url` optional).\n\n```json\n{\n  "name": "my-first-plugin",\n  "description": "A greeting plugin to learn the basics",\n  "version": "1.0.0",\n  "author": { "name": "Your Name" }\n}\n```\n\n`skills/hello/SKILL.md`:\n\n```markdown\n---\nname: hello\ndescription: Greet the user with a friendly message\ndisable-model-invocation: true\n---\n\nGreet the user warmly and ask how you can help them today.\n```\n\n## Develop and test (no marketplace needed)\n\n```bash\nclaude plugin validate ./my-first-plugin     # checks manifest and skill front matter\nclaude --plugin-dir ./my-first-plugin        # load for ONE session; repeat the flag for several\n# in the session:  /my-first-plugin:hello\n```\n\n`claude plugin eval` runs your test cases **with and without** the plugin and scores the difference, so you can check it really changes Claude\'s behavior (needs git 2.31+).\n\n## Install and manage\n\n```text\n/plugin                                              # menu: Discover, Installed, Marketplaces\n/plugin install commit-commands@claude-plugins-official\n```\n\n```bash\nclaude plugin list\nclaude plugin details my-first-plugin\nclaude plugin disable my-first-plugin      # stop it without uninstalling\n```\n\nAn install id is `<plugin-name>@<marketplace-name>`. Install scope can be user, project or local. Claude Code adds **Anthropic\'s official marketplace** (`claude-plugins-official`) the first time you start an interactive session (unless blocked by managed policy). Plugins there show a **Context cost** estimate before you install.\n\n## Enable plugins for a team\n\nIn `.claude/settings.json`, `enabledPlugins` turns plugins on and `extraKnownMarketplaces` registers marketplaces so teammates get prompted. (See *Reference → Keys*.)\n\n## Moving a `.claude/` setup into a plugin\n\nCopy `skills/`, `agents/`, hooks and `.mcp.json` into the plugin root. Names gain the plugin prefix (`/my-plugin:hello`) so two plugins can each have a `hello` skill. Hooks in plugins live in `hooks/hooks.json`.\n',w='# Marketplaces\n\n**What it is for.** A **marketplace** is a *catalog*, not a store: a directory or git repo with `.claude-plugin/marketplace.json` that lists plugins and where to fetch each one. Create your own so a group you choose (your team, your company) can install your skills and plugins and keep receiving updates.\n\n**Where and when.** Registered once with `/plugin marketplace add`; then plugins install by name. The repo can be **private**.\n\n```flow\nmarketplace\n```\n\n## 1. Create the marketplace\n\n```bash\nmkdir -p my-marketplace/.claude-plugin my-marketplace/plugins\ncp -r my-first-plugin my-marketplace/plugins/\nclaude plugin validate ./my-marketplace/plugins/my-first-plugin\n```\n\n`my-marketplace/.claude-plugin/marketplace.json` (required: `name`, `owner`, `plugins`):\n\n```json\n{\n  "name": "my-marketplace",\n  "description": "Plugins for my team",\n  "owner": { "name": "Your Name" },\n  "plugins": [\n    {\n      "name": "my-first-plugin",\n      "source": "./plugins/my-first-plugin",\n      "description": "A greeting plugin to learn the basics"\n    }\n  ]\n}\n```\n\nEach plugin entry needs `name` and `source`; `description` is what users see in `/plugin`.\n\n```bash\nclaude plugin validate ./my-marketplace\n```\n\n## 2. Hosting skills (and agents, hooks, MCP) in it\n\nA marketplace lists **plugins**, so to distribute a *skill* you wrap it in a plugin: put `skills/<name>/SKILL.md` inside a plugin directory under `plugins/`, and list that plugin. One plugin can hold one skill or twenty.\n\n## 3. Choose a `source` per plugin\n\n| Source | Use when | Value |\n|---|---|---|\n| relative path | plugin lives inside the marketplace repo | `"./plugins/my-first-plugin"` |\n| `github` | plugin is its own GitHub repo | `{ "source": "github", "repo": "your-org/my-first-plugin" }` |\n| `git-subdir` | plugin is a subfolder of another repo | `{ "source": "git-subdir", "url": "your-org/monorepo", "path": "tools/my-first-plugin" }` |\n| `url`, `archive`, `npm`, `command` | other hosts, zip over HTTPS, npm package, built by a command | see *Plugin sources* in the docs; pin with `ref` or `sha` |\n\n**Rules that trip people up:**\n- Relative paths start at the marketplace root (the folder that *contains* `.claude-plugin/`); no `..`.\n- The entry `name` and the `name` inside the plugin\'s `plugin.json` must match.\n- Release: change the plugin\'s `version` (or omit `version` to use the commit); users only get a new copy when the computed version changes.\n\n## 4. Host it and install from it\n\n```bash\ngit init && git add . && git commit -m "marketplace"   # push to GitHub/GitLab/...\n```\n\n| Where hosted | Users add it with |\n|---|---|\n| GitHub | `/plugin marketplace add your-org/my-marketplace` |\n| other git host | `/plugin marketplace add https://gitlab.example.com/team/plugins.git` |\n| a hosted `marketplace.json` | `/plugin marketplace add https://plugins.example.com/marketplace.json` |\n| shared directory | `/plugin marketplace add /Volumes/shared/claude-plugins` |\n| local (testing) | `claude plugin marketplace add ./my-marketplace` |\n\nThen:\n\n```bash\nclaude plugin install my-first-plugin@my-marketplace\nclaude plugin list\n```\n\nRun the skill: `/my-first-plugin:hello`.\n\n## Share automatically with a team\n\nCommit to `.claude/settings.json`:\n\n```json\n{\n  "extraKnownMarketplaces": {\n    "my-marketplace": { "source": { "source": "github", "repo": "your-org/my-marketplace" } }\n  },\n  "enabledPlugins": { "my-first-plugin@my-marketplace": true }\n}\n```\n\nOnly honored from a repo\'s settings after the person accepts the workspace trust dialog.\n\n> **Not the same thing:** Anthropic\'s website *Claude Marketplace* (claude.com/marketplace) is not a marketplace you add with `/plugin marketplace add`.\n',T='# Advanced workflows (301)\n\nThe 301 cheat sheet\'s themes are **Context · Proof · Skills · Agents · Efficiency**. This page turns each into concrete practice.\n\n## Context: keep instructions true and small\n\n- **Audit in three lists:** *untrue* (no longer correct), *dead* (nothing uses it), *unowned* (nobody maintains it). Delete from the first two; assign an owner to the third.\n- **`/doctor prompt-audit [path]`** audits your instruction files (CLAUDE.md, CLAUDE.local.md, AGENTS.md, plus rules, skills, commands, subagents and output styles). Requires v2.1.283 or later.\n- **Give every rule a value, an owner and a date**, e.g. in `docs/rules.md`.\n- **`.claude/rules/` with `paths`** → context by path, so rules load only where they apply.\n\n## Proof: make "done" checkable\n\n- **Pin, then break:** write a test that pins current behaviour, make the change, and check the test fails when it should. Test the tests.\n- **`/goal <condition>`**: Claude keeps working turn after turn until a model confirms the condition holds. State the **end state, the proof, and a limit**:\n\n```text\n/goal all tests in tests/auth pass, `npm run lint` is clean, and no files outside src/auth changed; stop after 20 turns\n```\n\n- **Held-back data:** keep some examples out of what Claude sees and compare on them last.\n- **`PostToolUse` hook** to check each edit\'s result; **`Stop` hook** as the definition of done (see Hooks).\n\n## Skills: treat them like code\n\n- Measure a **no-skill baseline** first: what does the skill actually add?\n- Change **one thing** at a time; keep or revert.\n- Read the **failures**, and check the judge (the grader) too.\n- **`claude plugin eval`** gates shared plugins: repeats each case with no plugin loaded and scores the difference.\n\n## Agents: delegate with control\n\n- Define a **builder** and a **reviewer** under `.claude/agents/`.\n- **Stop for approval after the plan**, before fan-out.\n- **`/batch <instruction>`** (bundled skill): researches the codebase, splits the work into 5-30 independent units, shows a plan, and after approval spawns one background subagent per unit, each in its own **worktree**; each runs tests and opens a PR or reports. Needs a git repo (or a `WorktreeCreate` hook).\n- **`/loop [interval] [prompt]`** (bundled skill): repeat a prompt while the session is open. **Include a stop rule** in the prompt, e.g. `/loop 5m check if the deploy finished; stop once it succeeds`.\n- **`claude agents`** shows all background sessions; **`/background`** detaches the current one; **`/tasks`** lists background work.\n\n## Efficiency: spend tokens on purpose\n\n| Habit | Why |\n|---|---|\n| `/model` and `/effort` at the start | effort trades cost/latency for depth. `medium` is the default on the 5.5 models |\n| Plan with a stronger model, build with a cheaper one | "Opus, then Sonnet" |\n| `/clear` between tasks | "new ticket": no stale context |\n| `/context` | see what is loaded and what is wasting space |\n| `/compact [focus]` | continue a long session with a summary |\n| Scripts in skills | deterministic work costs no reasoning tokens |\n\n## Other 301 habits\n\n- `` !`command` `` in a skill injects live command output.\n- `/btw <question>` asks a side question without adding to the conversation.\n- `/rewind` undoes conversation and/or code changes.\n- `/fewer-permission-prompts` scans your transcripts and proposes an allow-list for common read-only commands.\n',E='# Reference: keys, front matter and syntax\n\nWhere a file has **no reserved words or schema**, that is stated. Everything here was checked against code.claude.com/docs on the date shown on the *Sources* page.\n\n## `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`\n\n| Item | Detail |\n|---|---|\n| Format | plain Markdown. **No front matter, no reserved words, no schema** |\n| `@path/to/file` | import another file. Relative to the importing file; max 4 hops deep; skipped inside code spans and fenced blocks; spaces in paths need `\\ `; on Windows use forward slashes |\n| Size guidance | under ~200 lines per file |\n| Excluding files | `claudeMdExcludes` setting |\n\n## `.claude/rules/*.md`\n\n| Key | Meaning |\n|---|---|\n| `paths` | YAML list of globs. Rule loads only when Claude works on a matching file. Omit = loads at session start |\n\n## `settings.json` (selected keys)\n\n| Key | Type | Purpose |\n|---|---|---|\n| `$schema` | string | editor autocomplete/validation |\n| `permissions.allow` / `ask` / `deny` | string[] | rules like `Bash(npm run *)`, `Read(./.env)`. Lists **merge** across files |\n| `permissions.defaultMode` | string | `default`, `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions` |\n| `permissions.additionalDirectories` | string[] | extra directories Claude may work in |\n| `env` | object | environment variables for every session |\n| `hooks` | object | event → matcher groups → handlers (see Hooks) |\n| `disableAllHooks` | bool | turn hooks (and custom status line) off |\n| `model` | string | default model |\n| `effortLevel` | string | default effort for models without a saved level |\n| `enabledPlugins` | object | `"plugin@marketplace": true/false` |\n| `extraKnownMarketplaces` | object | name → `{ source: {...}, autoUpdate? }` |\n| `autoMemoryEnabled` / `autoMemoryDirectory` | bool / string | auto memory on/off, storage location |\n| `claudeMdExcludes` | string[] | skip specific CLAUDE.md files |\n| `enableAllProjectMcpServers`, `enabledMcpjsonServers`, `disabledMcpjsonServers` | | which `.mcp.json` servers load |\n| `statusLine` | object | custom status line command |\n| `outputStyle` | string | output style by name |\n| `language` | string | preferred response language |\n| `agent` | string | run the main thread as a named subagent |\n| `worktree.baseRef` / `symlinkDirectories` / `sparsePaths` | | worktree creation behaviour |\n| `disableBundledSkills`, `skillOverrides` | | turn bundled skills off / override visibility |\n| `cleanupPeriodDays` | number | how long transcripts are kept |\n| `includeGitInstructions` | bool | built-in git/PR instructions in context |\n\nThe full list is the *Settings reference* page (hundreds of keys, incl. managed-only ones).\n\n## `SKILL.md` front matter (all optional)\n\n| Field | Meaning |\n|---|---|\n| `name` | command name; defaults to folder name |\n| `description` | what/when. Recommended. Listing text is cut at 1,536 chars with `when_to_use` |\n| `when_to_use` | extra trigger phrases |\n| `argument-hint`, `arguments` | autocomplete hint; named positional args |\n| `disable-model-invocation` | `true` = only you can run it |\n| `user-invocable` | `false` = only Claude uses it |\n| `allowed-tools`, `disallowed-tools` | tools pre-approved / denied while active |\n| `model`, `effort` | override for the turn |\n| `context`, `agent`, `background` | `context: fork` runs in a subagent; `agent` picks its type |\n| `hooks` | hooks scoped to the skill |\n| `paths` | globs that activate the skill |\n| `shell` | `bash` or `powershell` for `` !`...` `` blocks |\n| `metadata`, `license`, `compatibility` | free-form data / spec fields |\n\nUnknown fields are ignored without error. Substitutions include `${CLAUDE_SKILL_DIR}` and `${CLAUDE_PROJECT_DIR}`.\n\n## Subagent front matter\n\n`name`*, `description`*, `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `effort`, `isolation`, `color`, `initialPrompt` (\\* required). Details on the *Agents* page.\n\n## `.mcp.json`\n\n| Key | Meaning |\n|---|---|\n| `mcpServers` | object: server name → config |\n| `type` | `stdio`, `http`, `sse`, `ws` |\n| `command`, `args`, `env` | stdio server |\n| `url`, `headers` | remote server |\n| `oauth` | pre-configured OAuth |\n| `${VAR}`, `${VAR:-default}` | expansion in `command`, `args`, `env`, `url`, `headers` |\n\n## `.worktreeinclude`\n\n**`.gitignore` syntax only.** No reserved words, no schema. A file is copied only if it matches a pattern **and** is git-ignored.\n\n## Hooks (summary)\n\nEvents: see *Hooks*. Handler `type`: `command`, `http`, `mcp_tool`, `prompt`, `agent`. Common handler fields: `type`, `if`, `timeout`, `statusMessage`, `once`. Matcher: `*`/empty = all; letters/digits/`_`/`-`/space/`,`/`|` = exact list; anything else = unanchored JavaScript regex. Exit `0` = ok, `2` = block, other = non-blocking error.\n\n## `plugin.json` and `marketplace.json`\n\n| File | Keys |\n|---|---|\n| `.claude-plugin/plugin.json` | `name` (required), `description`, `version`, `author{name,email?,url?}` (more in the manifest reference) |\n| `.claude-plugin/marketplace.json` | `name`, `owner`, `plugins[]` required; `description` optional. Each plugin: `name`, `source` required; `description` |\n',D="# Reference: slash commands and bundled skills\n\nTwo kinds of `/` entries exist and they behave differently:\n\n- **Built-in commands** run fixed logic inside Claude Code.\n- **Bundled skills** are prompt-based: they give Claude detailed instructions and let it orchestrate the work with its tools. They are marked **Skill** in the official commands reference. They can be turned off with `disableBundledSkills`.\n\n## The ones you asked about\n\n| Command | Type | What it does |\n|---|---|---|\n| `/btw [question]` | built-in | side question about the session without adding to the conversation |\n| `/tasks` | built-in | view and manage background work in this session (alias `/bashes`) |\n| `/background [prompt]` | built-in | detach the session to run as a background agent; monitor with `claude agents` (alias `/bg`) |\n| `/goal [condition\\|clear]` | built-in | keep working across turns until the condition is met |\n| `/doctor [prompt-audit [path]]` | **bundled skill** | setup checkup; `prompt-audit` (v2.1.283+) audits instruction files. Alias `/checkup` |\n| `/loop [interval] [prompt]` | **bundled skill** | repeat a prompt while the session is open; omit the interval and Claude self-paces. Alias `/proactive` |\n| `/batch <instruction>` | **bundled skill** | parallel large-scale change: 5-30 units, one background subagent + worktree each |\n| `/compact [instructions]` | built-in | summarize the conversation to free context, same session continues |\n| `/compress` | **does not exist** | ❌ not in the official commands reference. Use **`/compact`** |\n| `/clear [name]` | built-in | new conversation with empty context (aliases `/reset`, `/new`) |\n| `/rewind` | built-in | rewind conversation and/or code to an earlier point (aliases `/checkpoint`, `/undo`) |\n\n## Other commands used in this guide\n\n| Command | Type | Purpose |\n|---|---|---|\n| `/init` | built-in | create a starter `CLAUDE.md` |\n| `/context [all]` | built-in | context-usage grid; `all` lists memory files |\n| `/memory` | built-in | edit CLAUDE.md files, toggle auto memory |\n| `/plan [open\\|description]` | built-in | plan before editing |\n| `/model [model]`, `/effort [level\\|auto\\|status]` | built-in | pick model / effort |\n| `/mcp` | built-in | manage MCP servers and sign-in |\n| `/plugin` | built-in | manage plugins and marketplaces |\n| `/hooks` | built-in | view hook configuration |\n| `/permissions` | built-in | manage allow/ask/deny rules |\n| `/config`, `/status` | built-in | settings UI / status tab |\n| `/agents` | built-in | prints a reminder to ask Claude or edit `.claude/agents/` |\n| `/skills` | built-in | list available skills |\n| `/code-review [level] [--fix] [--comment] [target]` | **bundled skill** | review a diff/PR. `/review` is an alias |\n| `/simplify [target]` | **bundled skill** | cleanup review of changed code and apply fixes |\n| `/debug [description]` | **bundled skill** | enable debug logging and troubleshoot |\n| `/run` | **bundled skill** | launch and drive your app to see a change working |\n| `/fewer-permission-prompts` | **bundled skill** | propose an allow-list from your transcripts |\n| `/ship`, `/steward` | **bundled skill** | commit/push, watch a PR |\n| `/claude-api` | **bundled skill** | Claude API / SDK help and migration |\n| `/security-review` | built-in | security review of the branch diff |\n| `/schedule` | built-in | cloud scheduled tasks |\n\nShell-level commands (typed in your normal terminal, not inside a session): `claude`, `claude doctor`, `claude update`, `claude agents`, `claude mcp ...`, `claude plugin ...` (`validate`, `install`, `list`, `details`, `disable`, `eval`, `marketplace add`), `claude --worktree <name>`, `claude --plugin-dir <path>`.\n\nKeyboard: `Shift+Tab` cycles permission mode (including plan mode).\n",O="# Reference: useful bundled skills and plugins\n\n## Bundled skills (ship inside Claude Code, no install)\n\nVerified in the commands reference. Turn them off with `disableBundledSkills`.\n\n| Skill | What it improves |\n|---|---|\n| `/doctor` | Finds install, settings, extension and `CLAUDE.md` problems and proposes fixes. `prompt-audit` finds untrue/dead/unowned instructions |\n| `/code-review` | Reviews a diff or PR *before* a human does (levels `low`…`max`, `--fix`, `--comment`) |\n| `/simplify` | Cleans up changed code for reuse, simplification and efficiency, then applies fixes |\n| `/batch` | Parallel large refactors: plan → approval → one subagent + worktree per unit |\n| `/loop` | Repeats a prompt on an interval or self-paced (polling, babysitting) |\n| `/debug` | Turns on debug logging and diagnoses a session problem |\n| `/run` | Launches and drives your app to prove a change works beyond passing tests |\n| `/fewer-permission-prompts` | Builds an allow-list from your own transcripts |\n| `/ship`, `/steward` | Commit/push work; watch a PR and push fixes |\n| `/claude-api` | Claude API / SDK reference, migration, caching, tool-use help |\n\n## Plugins\n\n- **Installed from a marketplace**, never bundled in the binary. Anthropic's official marketplace is `claude-plugins-official`, added automatically the first time you open an interactive session (unless blocked by policy).\n- **Verified in the docs:** `commit-commands@claude-plugins-official`: git commit workflow commands (`/commit`, `/commit-push-pr`).\n- **Other official-marketplace plugins seen in a real installation** (descriptions come from that installation's own listing, *not* from a docs page: treat as **unverified** and check the **Context cost** shown in `/plugin` before installing):\n\n| Plugin | What it adds |\n|---|---|\n| `commit-commands` | commit, commit-push-pr, clean_gone |\n| `code-review` | PR code-review skill |\n| `claude-md-management` | audit and improve `CLAUDE.md` |\n| `frontend-design` | design guidance for building UI |\n| `skill-creator` | create, test and benchmark skills |\n| `agent-sdk-dev` | Agent SDK app scaffolding and verification |\n\nCheck what a plugin adds before and after install: **Marketplaces** tab (context cost), **Installed** tab (\"Not used recently\"), `claude plugin details <name>`. Disable without uninstalling: `claude plugin disable <name>`.\n",k=`# Project setup walkthrough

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
`,A='# Practice exercises and self-test\n\nReading a cheat sheet is not learning it. Do these in a **scratch repo** and write down what actually happens.\n\n## Exercises (in guide order)\n\n### 1. Instructions (101)\n\n- [ ] Add only `AGENTS.md`. Start `claude`, run `/context all`, confirm it loaded.\n- [ ] Add `CLAUDE.local.md`. Run `/context all` again. Expected: `AGENTS.md` is **gone**.\n- [ ] Add `@AGENTS.md` as the first line of `CLAUDE.md`. Expected: both load.\n- [ ] Scope a rule to `src/api/**`, then change a matching file with `sed -i`. Expected: the rule stays **unloaded**.\n\n```markdown\n---\npaths:\n  - "src/api/**/*.py"\n---\n- Validate every request body with a Pydantic model.\n```\n\n### 2. Settings and permissions (201)\n\n- [ ] Deny `Read(./.env)`, then ask Claude to get the value another way. Note **what stops it and what does not**.\n- [ ] Put an allow rule in user settings and the same command in a project deny. Expected: blocked.\n\n```json\n{ "permissions": { "allow": ["Bash(pytest *)"], "deny": ["Read(./.env)", "Read(./.env.*)"] } }\n```\n\n### 3. Hooks (201)\n\n- [ ] Install the `git push` guard below. Then try to get past it. **Write down every bypass you find.**\n\n```bash\n#!/usr/bin/env bash\ncmd=$(jq -r \'.tool_input.command // empty\')\nif [[ "$cmd" == *"git push"* ]]; then\n  echo "Blocked: push by hand after review." >&2\n  exit 2\nfi\n```\n\n- Hint: `git -C . push` slips past string matching. Treat this as a guardrail, not a security boundary.\n\n### 4. Agents and skills (201)\n\n- [ ] Create a `test-triage` agent with "Do not edit files" and `Bash` in its tools. Ask it to write a file. Expected: it can.\n- [ ] Remove `Bash` from `tools:`. Retry. Expected: it cannot.\n- [ ] Create `.claude/skills/review-rag/SKILL.md`, run it as `/review-rag`.\n\n### 5. MCP and worktrees (201 and 301)\n\n- [ ] Add a `.mcp.json` with `${DOCS_TOKEN}`. Start Claude. Expected: an approval prompt.\n- [ ] Start `claude --worktree` **without** `.worktreeinclude`. Check for `.env`. Then add the file and repeat.\n\n## Self-test: answer without looking\n\n1. A user setting allows a command and the project setting denies it. What happens?\n2. Why can a committed `permissions.allow` rule still prompt a new teammate?\n3. When does an instruction belong in a hook instead of `CLAUDE.md`?\n4. Why does splitting `CLAUDE.md` into imports not reduce context use?\n5. Why does `AGENTS.md` stop loading after you add `CLAUDE.local.md`?\n6. Why can "Do not edit files" in an agent still be broken?\n7. What two conditions must hold for `.worktreeinclude` to copy a file?\n\n## Answers\n\n- **1.** Blocked. Deny wins, and list rules merge across files.\n- **2.** Allow rules apply only after that person **trusts the folder**.\n- **3.** When it must happen, or be blocked, regardless of what the model decides.\n- **4.** Imported files load **together** with the file that imports them. Imports tidy, they do not save.\n- **5.** `CLAUDE.local.md` counts as an applicable project instruction file, so the default `AGENTS.md` fallback no longer fires. Add `@AGENTS.md` to load both.\n- **6.** It is only a request. `Bash` can still write, so only tool limits or a hook enforce it.\n- **7.** The file matches a pattern **and** is git-ignored.\n',j=`# Sources and verification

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
`,M=`# Hardware requirements and architectures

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
`,N=`# Inference fundamentals

An autoregressive LLM generates text in **two phases**. They stress different parts of the hardware.

\`\`\`flow
llm-phases
\`\`\`

## Prefill and decode

| Phase | What happens | Usual limit |
|---|---|---|
| **Prefill** | All prompt tokens are processed in parallel | Compute (matrix-matrix multiplication) |
| **Decode** | One token per step, per sequence | Memory bandwidth |

- **Prefill** produces the first token and fills the KV cache. It decides **time to first token (TTFT)**.
- **Decode** repeats until the answer ends. It decides the **tokens per second** you feel while reading.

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
`,P=`# Sizing math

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
`,ee=`# Quantization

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
`,F=`# Inference engines and runners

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
`,I=`# Fine-tuning tools: LoRA and QLoRA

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

## Hyperparameters in detail

Example configuration used below:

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

- Field meanings follow Hugging Face Trainer, TRL and PEFT, which most LoRA tools wrap.
- **Two settings are not in your list:** gradient accumulation and the learning-rate scheduler. I assume accumulation 1 and a linear schedule. Check your tool.

\`\`\`flow
llm-hparams
\`\`\`

*Click a node. Read left to right: data into a batch, a gradient for the adapter only, then the optimizer updates it, until the step limit.*

### One training step, in plain terms

- Take a **batch** of examples, each cut to the **context** length.
- Run them forward, compute the loss, run backward.
- Only the **LoRA adapter** receives gradients. The base model stays frozen.
- **AdamW** turns the gradient into an update, scaled by the **learning rate**.
- Repeat until **max steps** (or the last epoch).

### How long it runs: epochs and max steps

- **Epoch:** one full pass over your dataset.
- **Max steps:** a hard cap on optimizer updates.
- **Epochs 0 with max steps 30:** the run is governed by steps. In Hugging Face Trainer a positive \`max_steps\` overrides \`num_train_epochs\`, so 0 simply means "not used".
- **What 30 steps means here:** \`2 sequences x 30 steps = 60\` sequences seen (with accumulation 1).
- **Effect on outcome**
  - Too few steps: the model barely moves. Loss stays near its starting value and the behavior does not change.
  - Too many steps or epochs: **overfitting**. Training loss keeps falling, but the model memorizes the examples and gets worse on new inputs.
  - Small datasets: 1 to 3 epochs is the usual range. More epochs of the same few examples rarely helps.
- **Verdict for this config:** 30 steps is a **smoke test**. It proves the pipeline works end to end. It is too short to teach a new skill.
- **Rule:** set epochs for a real run, set max steps for a quick test. Do not set both and expect both to apply.

### Batch size

- **What:** sequences processed together in one forward and backward pass, per device.
- **Effective batch** = \`batch size x gradient accumulation x number of GPUs\`. Accumulation runs several small batches and sums their gradients before one update.
- **Effect on outcome**
  - Larger effective batch: less noisy gradients, steadier loss, but fewer updates per epoch.
  - Smaller: noisier, more updates, can generalize fine but can also be unstable at high learning rates.
- **Effect on memory:** activations scale with batch size x context. Batch 2 at 32,768 context is up to **65,536 tokens per step**.
- **Practical move:** if you hit out-of-memory, lower the batch size and raise accumulation. The effective batch stays the same.
- **Link to learning rate:** when you raise the effective batch, you can often raise the learning rate a little. When you lower it, lower the rate.

### Learning rate

- **What:** how big a step the optimizer takes along the gradient. **The single most sensitive setting.**
- **Your value:** \`0.0005 = 5e-4\`.
- **Typical LoRA range:** roughly 1e-4 to 3e-4. LoRA tolerates higher rates than full fine-tuning (often 1e-5 or lower), because only small adapters change. 5e-4 is on the **aggressive** side.
- **Effect on outcome**
  - Too low: loss falls slowly, the model barely changes in the steps you have. With only 30 steps this is the main risk, which is why a higher rate is defensible here.
  - Too high: loss spikes or goes to NaN, output turns to gibberish, or the model **forgets** what it knew (catastrophic forgetting).
- **Interaction with alpha/rank:** the update strength is the learning rate times the LoRA scale (below). Raising either raises the effective step.
- **How to tune:** change it by factors of about 2 to 3, one at a time, and watch the loss curve.

### Warmup steps

- **What:** the learning rate climbs from near 0 to its peak over the first N steps, instead of starting at full size.
- **Why:** at step 1 the optimizer's running statistics are empty and the adapter is freshly initialized. A full-size first step can be erratic.
- **Your value:** 3 of 30 steps, **10%** of the run. A common choice is 3 to 10%.
- **Effect on outcome**
  - No warmup with a high rate: early instability, sometimes a loss spike that never fully recovers.
  - Too long: wastes steps at low rate. Painful when the run is only 30 steps.
- **Schedule shape (assumed linear, to zero):**

| Step | Learning rate |
|---|---|
| 1 | 1.67e-04 |
| 2 | 3.33e-04 |
| 3 | 5.00e-04 (peak) |
| 4 | 4.81e-04 |
| 10 | 3.70e-04 |
| 20 | 1.85e-04 |
| 29 | 1.85e-05 |
| 30 | 0 |

### Optimizer: AdamW

- **What:** Adam keeps a running average of each weight's gradient (momentum) and of its square (scale), so each weight gets its own effective step size. **AdamW** applies weight decay separately from that update, which regularizes properly.
- **Why it is the default:** robust, and it works with little tuning on transformers.
- **Cost:** two extra values per trainable parameter. For this config that is about 0.34 GB of fp32 optimizer state (computed below), small because only the adapter is trained.
- **Effect on outcome**
  - Momentum smooths noisy gradients; the per-weight scaling means different layers train at sensible rates.
  - Related settings (usually left at defaults): betas, epsilon and **weight decay** (a pull toward smaller weights, useful against overfitting).
- **Variants you will see:** 8-bit AdamW and paged AdamW store the optimizer state in fewer bits or page it to CPU memory. They cut memory with a small quality risk. They matter more for full fine-tuning than for LoRA.

### Context length (max sequence length)

- **What:** the longest sequence per training example, in tokens. Longer examples are truncated.
- **Your value:** 32,768.
- **Effect on outcome**
  - **Truncation:** if your examples are shorter than the limit, nothing is cut. If longer, the tail is lost, and the model never learns the endings.
  - **What the model learns:** training at a long context can help long-document tasks, but only if your data is actually long. Padding short examples to 32,768 teaches nothing and wastes compute.
- **Effect on memory and speed**
  - Activation memory grows with \`batch x context\`. With memory-efficient attention it grows roughly linearly with context; without it, quadratically.
  - **This is usually the biggest memory lever.** The model weights stay the same, but 32,768 tokens x batch 2 can exhaust a consumer GPU.
- **Practical move:** set it to about the 95th percentile length of your examples, not the model's maximum. Raise it only when you need long-context behavior.

### LoRA rank (r)

- **What:** the inner dimension of the two adapter matrices \`A (r x d_in)\` and \`B (d_out x r)\`. **It sets adapter capacity.**
- **Your value:** 16.
- **Trainable parameters** scale linearly with r. Llama 3.1 8B, all linear layers:

| Rank | Trainable parameters |
|---|---|
| 8 | 20,971,520 |
| 16 | 41,943,040 (0.52% of 8.03B) |
| 64 | 167,772,160 |

- **Effect on outcome**
  - Low rank (4 to 8): small file, low memory, enough for **style, format, tone, simple tasks**.
  - Higher rank (32 to 128+): more capacity for **new knowledge or hard behaviors**, at more memory and more overfitting risk on small data.
  - **Diminishing returns:** beyond a point, extra rank rarely helps, and data quality matters more.
- **Rule of thumb:** start at 16. Raise it only if the model underfits (loss plateaus high) on clean data.

### LoRA alpha

- **What:** a scaling constant. The adapter's contribution is multiplied by \`alpha / r\`.
- **Your value:** alpha 16, rank 16, so the scale is **1.0**.
- **Effect on outcome**
  - Higher \`alpha / r\`: the adapter's update counts for more. It behaves like a higher learning rate for the adapter.
  - Lower: gentler, more conservative influence.
- **Why alpha is set relative to rank:** if you double r and leave alpha, the scale halves. Keeping \`alpha = r\` (scale 1) or \`alpha = 2r\` (scale 2) are the two common conventions.
- **Interaction:** do not tune alpha and learning rate blindly together, because they trade off. Change one.
- **Variant note:** rsLoRA changes the scale to \`alpha / sqrt(r)\`, which stabilizes higher ranks.

### LoRA dropout

- **What:** randomly zeroes a fraction of the adapter's inputs during training, as regularization.
- **Your value:** 0, so it is off.
- **Effect on outcome**
  - 0: fastest and simplest. Fine for short runs and large, varied data.
  - 0.05 to 0.1: helps when you see **overfitting** (training loss falls while validation loss rises), especially with small datasets and many epochs.
  - Too high: slows learning and adds noise, hurting a short run.
- **Verdict for this config:** 0 is sensible for a 30-step run. There is nothing to overfit yet.

### Variant: lora

- **What:** how the adapter is built and how the base weights are stored.
- **\`lora\`:** the base model is kept in 16-bit (bf16/fp16); only the adapter trains. Best quality per step, most memory.
- **\`qlora\`:** the base is quantized to 4-bit and frozen, the adapter trains in higher precision. Needs much less memory; small quality cost.
- **Others you may meet:** rsLoRA (scale \`alpha / sqrt(r)\`) and DoRA (splits the weight into magnitude and direction) change the adapter math for more stable or higher-quality results at some cost.
- **Choosing**
  - It fits in memory: use \`lora\`.
  - It does not: use \`qlora\`, which is what lets a 70B model train on one big GPU.

### Settings not in your list

- **Target modules:** which layers get adapters. "All linear" (attention and MLP) usually beats attention-only for quality.
- **Gradient accumulation:** see batch size.
- **Scheduler:** linear and cosine are common. The shape matters less than the peak rate and warmup.
- **Weight decay, max gradient norm (clipping):** stability knobs. Clipping at 1.0 is a common safety net against loss spikes.
- **Seed:** fix it so two runs are comparable.

### Symptom to knob

| What you see | Likely cause | First change |
|---|---|---|
| Loss does not move | rate too low, or too few steps | raise learning rate, or steps |
| Loss spikes or NaN | rate too high, no warmup | halve the rate, add warmup, clip gradients |
| Output gibberish or forgets skills | rate or alpha too high, too many steps | lower the rate or alpha, fewer steps |
| Training loss low, validation loss rising | overfitting | fewer epochs, add dropout 0.05, more data, lower rank |
| Plateaus high on clean data | underfitting | raise rank, more steps, check data |
| Out of memory | context and batch | lower context, lower batch and raise accumulation, use \`qlora\` |

### The arithmetic (runnable)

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

### Reading this exact configuration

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
`,L=`# Benchmarking and troubleshooting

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
`,R=`# Choosing hardware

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
`,z=`# Self-test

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
`,B=`# Sources and corrections

*Checked 31 December 2026. Prices move; confirm before buying.*

## Specs and prices used

| Claim | Source |
|---|---|
| Mac Studio M5 Max: 614 GB/s (40-core GPU), 460 GB/s (32-core); up to 128 GB. M5 Ultra: 1.2 TB/s, up to 512 GB | [Apple Support, Mac Studio tech specs](https://support.apple.com/en-us/128107) |
| DGX Spark: GB10, 20-core Arm, 128 GB LPDDR5x 273 GB/s, NVLink-C2C, ConnectX-7 | [NVIDIA DGX Spark page](https://www.nvidia.com/en-us/products/workstations/dgx-spark/) and [partner spec listing](https://scan.co.uk/products/nvidia-dgx-spark-personal-ai-supercomputer-gb10-blackwell-superchip-4tb-ssd-128gb-lpddr5x-connectx7) |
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
`,V=e(t(),1),H=n(),U=(0,V.lazy)(()=>i(()=>import(`./LearnFlow-BwQO7HAX.js`),__vite__mapDeps([0,1,2,3,4,5]),import.meta.url)),W=Object.assign({"./claude-code/00-intro.md":u,"./claude-code/01-install.md":d,"./claude-code/02-big-picture.md":f,"./claude-code/10-instructions.md":p,"./claude-code/11-everyday.md":m,"./claude-code/12-prompting.md":h,"./claude-code/20-settings.md":g,"./claude-code/21-skills.md":_,"./claude-code/22-agents.md":v,"./claude-code/23-hooks.md":y,"./claude-code/24-mcp.md":b,"./claude-code/30-memory.md":x,"./claude-code/31-worktrees.md":S,"./claude-code/32-plugins.md":C,"./claude-code/33-marketplaces.md":w,"./claude-code/34-advanced.md":T,"./claude-code/40-ref-keys.md":E,"./claude-code/41-ref-commands.md":D,"./claude-code/42-ref-plugins-skills.md":O,"./claude-code/50-walkthrough.md":k,"./claude-code/51-self-test.md":A,"./claude-code/60-sources.md":j}),G=Object.assign({"./inference/01-hardware.md":M,"./inference/02-fundamentals.md":N,"./inference/03-sizing.md":P,"./inference/04-quantization.md":ee,"./inference/05-engines.md":F,"./inference/06-finetuning.md":I,"./inference/07-benchmarking.md":L,"./inference/08-choosing.md":R,"./inference/09-selftest.md":z,"./inference/90-sources.md":B}),K=[[`start`,`Start`],[`101`,`101 · Basics`],[`201`,`201 · Intermediate`],[`301`,`301 · Advanced`],[`ref`,`Reference`]],q=e=>e<10?`start`:e<20?`101`:e<30?`201`:e<40?`301`:`ref`,J=[[`learn`,`Guide`],[`ref`,`Reference`]],Y=e=>e<90?`learn`:`ref`;function X(e,t){let n=Object.entries(e).map(([e,n])=>{let r=e.split(`/`).pop().replace(/\.md$/,``);return{id:r,level:t(parseInt(r,10)),title:(n.match(/^# (.+)$/m)?.[1]??r).replace(/`/g,``),body:n}}).sort((e,t)=>e.id.localeCompare(t.id)),r=new l({fields:[`title`,`body`],storeFields:[`title`],searchOptions:{prefix:!0,fuzzy:.2,boost:{title:3}}});return r.addAll(n),{pages:n,index:r}}var Z={"claude-code":{label:`Claude Code guide`,levels:K,filters:!0,...X(W,q)},inference:{label:`Inference & local LLM guide`,levels:J,filters:!1,...X(G,Y)}};function Q({lang:e,text:t}){let[n,r]=(0,V.useState)(!1);return(0,H.jsxs)(`div`,{className:`not-prose relative my-4`,children:[(0,H.jsx)(`button`,{type:`button`,onClick:async()=>{try{await navigator.clipboard.writeText(t),r(!0),setTimeout(()=>r(!1),1500)}catch{}},className:`btn-ghost absolute right-2 top-2 !px-3 !py-0.5 text-xs`,"aria-label":`Copy ${e||`code`} to clipboard`,children:n?`Copied ✔`:`Copy`}),(0,H.jsx)(`pre`,{tabIndex:0,className:`overflow-x-auto rounded-lg border border-line bg-card p-4 pr-20 text-[13px] leading-relaxed`,children:(0,H.jsx)(`code`,{children:t})})]})}var $={a:({href:e=``,children:t,...n})=>e.startsWith(`#/`)?(0,H.jsx)(r,{to:e.slice(1),children:t}):(0,H.jsx)(`a`,{href:e,...n,target:`_blank`,rel:`noopener noreferrer`,children:t}),pre:({children:e})=>(0,H.jsx)(H.Fragment,{children:e}),code:({className:e,children:t})=>{let n=String(t??``),r=/language-(\w+)/.exec(e??``)?.[1];if(r===`qa`){let[e,...t]=n.replace(/\n$/,``).split(`
---
`);return(0,H.jsxs)(`details`,{className:`not-prose my-3 rounded-lg border border-line bg-card p-3`,children:[(0,H.jsx)(`summary`,{className:`cursor-pointer font-medium`,children:e}),(0,H.jsx)(`div`,{className:`mt-2 whitespace-pre-line text-sm`,children:t.join(`
---
`)})]})}return r===`flow`?(0,H.jsx)(V.Suspense,{fallback:(0,H.jsx)(`p`,{role:`status`,children:`Loading diagram…`}),children:(0,H.jsx)(U,{id:n.trim()})}):r||n.includes(`
`)?(0,H.jsx)(Q,{lang:r??``,text:n.replace(/\n$/,``)}):(0,H.jsx)(`code`,{children:t})}};function te({topic:e,current:t,onNavigate:n}){let{pages:i,index:a,levels:o,filters:s,label:c}=Z[e],[l,u]=(0,V.useState)(``),[d,f]=(0,V.useState)(`all`),p=(0,V.useMemo)(()=>l.trim()?a.search(l.trim()).slice(0,12):[],[l,a]);return(0,H.jsxs)(`nav`,{"aria-label":c,className:`p-4`,children:[(0,H.jsx)(`label`,{className:`label mb-1 block`,htmlFor:`learn-search`,children:`Search this guide`}),(0,H.jsx)(`input`,{id:`learn-search`,type:`search`,value:l,onChange:e=>u(e.target.value),placeholder:`e.g. hooks, worktree, paths`,className:`mb-3 w-full rounded-lg border border-line bg-bg px-3 py-1.5 text-sm`}),l.trim()?(0,H.jsxs)(`ul`,{"aria-label":`Search results`,className:`space-y-1`,children:[p.length===0&&(0,H.jsx)(`li`,{className:`text-sm text-muted`,children:`No matches.`}),p.map(t=>(0,H.jsx)(`li`,{children:(0,H.jsx)(r,{className:`block rounded px-2 py-1 text-sm hover:bg-card`,to:`/learn/${e}/${t.id}`,onClick:()=>{u(``),n()},children:t.title})},t.id))]}):(0,H.jsxs)(H.Fragment,{children:[s&&(0,H.jsx)(`div`,{role:`group`,"aria-label":`Filter by level`,className:`mb-3 flex flex-wrap gap-1`,children:[`all`,`101`,`201`,`301`].map(e=>(0,H.jsx)(`button`,{type:`button`,"aria-pressed":d===e,onClick:()=>f(e),className:`rounded-full border px-3 py-0.5 text-xs ${d===e?`border-fg bg-fg text-bg`:`border-line`}`,children:e===`all`?`All`:e},e))}),o.filter(([e])=>!s||d===`all`||e===`start`||e===`ref`||e===d).map(([a,o])=>(0,H.jsxs)(`section`,{className:`mb-4`,children:[(0,H.jsx)(`h2`,{className:`label mb-1`,children:o}),(0,H.jsx)(`ul`,{children:i.filter(e=>e.level===a).map(i=>(0,H.jsx)(`li`,{children:(0,H.jsx)(r,{to:`/learn/${e}/${i.id}`,onClick:n,"aria-current":i.id===t?`page`:void 0,className:`block rounded px-2 py-1 text-sm hover:bg-card ${i.id===t?`bg-card font-semibold`:``}`,children:i.title})},i.id))})]},a))]})]})}function ne({topic:e=`claude-code`}){let{pages:t,levels:n,label:i}=Z[e],{id:l}=o(),[u,d]=(0,V.useState)(!1),f=t.findIndex(e=>e.id===l),p=t[f];return(0,V.useEffect)(()=>{document.title=p?`${p.title} · ${i}`:i,document.getElementById(`learn-main`)?.focus(),window.scrollTo(0,0)},[p,i]),l?(0,H.jsxs)(`div`,{className:`md:grid md:grid-cols-[18rem_1fr]`,children:[(0,H.jsx)(`div`,{className:`border-b border-line p-3 md:hidden`,children:(0,H.jsx)(`button`,{type:`button`,className:`btn-ghost`,"aria-expanded":u,"aria-controls":`learn-sidebar`,onClick:()=>d(!u),children:`Guide menu`})}),(0,H.jsx)(`aside`,{id:`learn-sidebar`,className:`${u?`block`:`hidden`} border-r border-line bg-bg md:sticky md:top-[3.25rem] md:block md:h-[calc(100vh-3.25rem)] md:overflow-y-auto`,children:(0,H.jsx)(te,{topic:e,current:l,onNavigate:()=>d(!1)})}),(0,H.jsx)(`main`,{id:`learn-main`,tabIndex:-1,className:`min-w-0 p-5 md:p-10`,children:p?(0,H.jsxs)(`article`,{className:`prose mx-auto max-w-3xl dark:prose-invert`,children:[(0,H.jsx)(`p`,{className:`label !mb-0`,children:n.find(([e])=>e===p.level)?.[1]}),(0,H.jsx)(s,{remarkPlugins:[c],components:$,children:p.body}),(0,H.jsxs)(`div`,{className:`not-prose mt-10 flex flex-wrap items-center gap-3 border-t border-line pt-4`,children:[f>0&&(0,H.jsxs)(r,{className:`underline`,to:`/learn/${e}/${t[f-1].id}`,children:[`← `,t[f-1].title]}),f<t.length-1&&(0,H.jsxs)(r,{className:`ml-auto underline`,to:`/learn/${e}/${t[f+1].id}`,children:[t[f+1].title,` →`]})]})]}):(0,H.jsxs)(`p`,{children:[`Page not found. `,(0,H.jsx)(r,{className:`underline`,to:`/learn`,children:`Back to Learning`})]})})]}):(0,H.jsx)(a,{to:`/learn/${e}/${t[0].id}`,replace:!0})}export{ne as default};