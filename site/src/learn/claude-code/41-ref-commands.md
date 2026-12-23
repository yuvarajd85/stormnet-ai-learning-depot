# Reference: slash commands and bundled skills

Two kinds of `/` entries exist and they behave differently:

- **Built-in commands** run fixed logic inside Claude Code.
- **Bundled skills** are prompt-based: they give Claude detailed instructions and let it orchestrate the work with its tools. They are marked **Skill** in the official commands reference. They can be turned off with `disableBundledSkills`.

## The ones you asked about

| Command | Type | What it does |
|---|---|---|
| `/btw [question]` | built-in | side question about the session without adding to the conversation |
| `/tasks` | built-in | view and manage background work in this session (alias `/bashes`) |
| `/background [prompt]` | built-in | detach the session to run as a background agent; monitor with `claude agents` (alias `/bg`) |
| `/goal [condition\|clear]` | built-in | keep working across turns until the condition is met |
| `/doctor [prompt-audit [path]]` | **bundled skill** | setup checkup; `prompt-audit` (v2.1.283+) audits instruction files. Alias `/checkup` |
| `/loop [interval] [prompt]` | **bundled skill** | repeat a prompt while the session is open; omit the interval and Claude self-paces. Alias `/proactive` |
| `/batch <instruction>` | **bundled skill** | parallel large-scale change: 5-30 units, one background subagent + worktree each |
| `/compact [instructions]` | built-in | summarize the conversation to free context, same session continues |
| `/compress` | **does not exist** | ❌ not in the official commands reference. Use **`/compact`** |
| `/clear [name]` | built-in | new conversation with empty context (aliases `/reset`, `/new`) |
| `/rewind` | built-in | rewind conversation and/or code to an earlier point (aliases `/checkpoint`, `/undo`) |

## Other commands used in this guide

| Command | Type | Purpose |
|---|---|---|
| `/init` | built-in | create a starter `CLAUDE.md` |
| `/context [all]` | built-in | context-usage grid; `all` lists memory files |
| `/memory` | built-in | edit CLAUDE.md files, toggle auto memory |
| `/plan [open\|description]` | built-in | plan before editing |
| `/model [model]`, `/effort [level\|auto\|status]` | built-in | pick model / effort |
| `/mcp` | built-in | manage MCP servers and sign-in |
| `/plugin` | built-in | manage plugins and marketplaces |
| `/hooks` | built-in | view hook configuration |
| `/permissions` | built-in | manage allow/ask/deny rules |
| `/config`, `/status` | built-in | settings UI / status tab |
| `/agents` | built-in | prints a reminder to ask Claude or edit `.claude/agents/` |
| `/skills` | built-in | list available skills |
| `/code-review [level] [--fix] [--comment] [target]` | **bundled skill** | review a diff/PR. `/review` is an alias |
| `/simplify [target]` | **bundled skill** | cleanup review of changed code and apply fixes |
| `/debug [description]` | **bundled skill** | enable debug logging and troubleshoot |
| `/run` | **bundled skill** | launch and drive your app to see a change working |
| `/fewer-permission-prompts` | **bundled skill** | propose an allow-list from your transcripts |
| `/ship`, `/steward` | **bundled skill** | commit/push, watch a PR |
| `/claude-api` | **bundled skill** | Claude API / SDK help and migration |
| `/security-review` | built-in | security review of the branch diff |
| `/schedule` | built-in | cloud scheduled tasks |

Shell-level commands (typed in your normal terminal, not inside a session): `claude`, `claude doctor`, `claude update`, `claude agents`, `claude mcp ...`, `claude plugin ...` (`validate`, `install`, `list`, `details`, `disable`, `eval`, `marketplace add`), `claude --worktree <name>`, `claude --plugin-dir <path>`.

Keyboard: `Shift+Tab` cycles permission mode (including plan mode).
