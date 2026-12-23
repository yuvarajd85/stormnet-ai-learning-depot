# Plugins

**What it is for.** A **plugin** bundles skills, subagents, hooks, MCP servers (and, for "mods", a JavaScript hooks module) into **one installable unit** with updates. Skills, agents, hooks and MCP all work *without* a plugin; use one when you want to **package and share** a setup, or install someone else's with one command.

**Where and when.** Enabled plugins are part of **every** session, not just ones where you use them: each auto-invocable skill/agent/command contributes its name and description to context every turn; plugin MCP servers run alongside the session; plugin hooks fire. What a plugin runs, it runs **as you**: review before installing.

## Anatomy

```flow
plugin
```

```text
my-first-plugin/
├── .claude-plugin/
│   └── plugin.json          # manifest (only this goes in .claude-plugin/)
├── skills/hello/SKILL.md    # → /my-first-plugin:hello
├── agents/reviewer.md
├── hooks/hooks.json
└── .mcp.json
```

`plugin.json` fields: `name` (required, no spaces, becomes the prefix on every skill and agent), `description`, `version` (optional), `author` (`name` required inside it; `email`, `url` optional).

```json
{
  "name": "my-first-plugin",
  "description": "A greeting plugin to learn the basics",
  "version": "1.0.0",
  "author": { "name": "Your Name" }
}
```

`skills/hello/SKILL.md`:

```markdown
---
name: hello
description: Greet the user with a friendly message
disable-model-invocation: true
---

Greet the user warmly and ask how you can help them today.
```

## Develop and test (no marketplace needed)

```bash
claude plugin validate ./my-first-plugin     # checks manifest and skill front matter
claude --plugin-dir ./my-first-plugin        # load for ONE session; repeat the flag for several
# in the session:  /my-first-plugin:hello
```

`claude plugin eval` runs your test cases **with and without** the plugin and scores the difference, so you can check it really changes Claude's behavior (needs git 2.31+).

## Install and manage

```text
/plugin                                              # menu: Discover, Installed, Marketplaces
/plugin install commit-commands@claude-plugins-official
```

```bash
claude plugin list
claude plugin details my-first-plugin
claude plugin disable my-first-plugin      # stop it without uninstalling
```

An install id is `<plugin-name>@<marketplace-name>`. Install scope can be user, project or local. Claude Code adds **Anthropic's official marketplace** (`claude-plugins-official`) the first time you start an interactive session (unless blocked by managed policy). Plugins there show a **Context cost** estimate before you install.

## Enable plugins for a team

In `.claude/settings.json`, `enabledPlugins` turns plugins on and `extraKnownMarketplaces` registers marketplaces so teammates get prompted. (See *Reference → Keys*.)

## Moving a `.claude/` setup into a plugin

Copy `skills/`, `agents/`, hooks and `.mcp.json` into the plugin root. Names gain the plugin prefix (`/my-plugin:hello`) so two plugins can each have a `hello` skill. Hooks in plugins live in `hooks/hooks.json`.
