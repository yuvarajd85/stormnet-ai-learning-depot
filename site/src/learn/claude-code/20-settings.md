# settings.json, settings.local.json, permissions and precedence

**What it is for.** `settings.json` is where Claude Code's *behavior* is configured: which tools it may run without asking (permissions), hooks, environment variables, the default model, enabled plugins and more. Unlike `CLAUDE.md`, these are **enforced by Claude Code**, not suggestions to the model.

**Where and when.** Read at startup and re-read when files change. Settings from several files are combined using the precedence rules below.

## Where to declare it

| Scope | File | Affects | Commit to git? |
|---|---|---|---|
| User | `~/.claude/settings.json` | you, every project | no |
| Shared project | `.claude/settings.json` | everyone in the project | **yes** |
| Project local | `.claude/settings.local.json` | you, this project only | no. Claude Code keeps it out of git when *it* creates the file; if you create it by hand, add it to `.gitignore` |
| Managed | `managed-settings.json` / MDM / server-managed | your whole organization | n/a, deployed by admins |

## Precedence (highest first)

1. **Managed settings**: nothing below can override them (a few security keys are special: a *stricter* value from a lower level can still apply).
2. **Command line**: `--settings <file-or-json>`, one session only.
3. **Project local**: `.claude/settings.local.json`
4. **Shared project**: `.claude/settings.json`
5. **User**: `~/.claude/settings.json`

A single value such as `model` is taken from the highest level that sets it. **Lists are merged, not replaced**: `permissions.allow` from all files combine, so adding a local permission never removes the team's. (Model-related keys such as `fallbackModel` and `modelPicker` have their own rules.) Environment variables are not a level in this stack; for pairs like `ANTHROPIC_MODEL` and `model` the docs decide per pair.

```flow
precedence
```

## How merging really works

- **Single values** (like `model`): the highest level that sets it wins.
- **Lists** (like `permissions.allow`): **merged** across all files. A local file cannot remove a team allow rule by listing fewer.
- **Deny wins**: if any level denies a command, it is blocked, even if another level allows it.
- **Trust gate**: allow rules in a committed `.claude/settings.json` apply only after each user **trusts the folder**. A new teammate may still see prompts.
- **Review `settings.json` like code**: it can run hooks and grant permissions.

## Permissions

`permissions` holds three rule lists, evaluated as **deny → ask → allow**:

```json
{
  "permissions": {
    "allow": ["Bash(npm run test *)", "Bash(npm run lint)", "Read(./src/**)"],
    "ask":   ["Bash(git push *)"],
    "deny":  ["Read(./.env)", "Read(./secrets/**)"],
    "defaultMode": "default"
  }
}
```

```flow
permissions
```

Rule format is `Tool` or `Tool(specifier)`. Examples: `Bash(npm run build)` matches exactly that command; `Read(./.env)` matches reading `.env`. `defaultMode` accepts the permission modes (`default`, `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions`).

Use `/permissions` to view and edit rules interactively.

## Example: a shared project file

`.claude/settings.json`:

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": ["Bash(npm test)", "Bash(npm run lint)"],
    "deny": ["Read(./.env)"]
  },
  "env": { "NODE_ENV": "development" },
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" }] }
    ]
  }
}
```

`.claude/settings.local.json` (yours only: adds to, never replaces, the team's allow list):

```json
{
  "permissions": { "allow": ["Bash(docker compose up *)"] }
}
```

> The `$schema` line gives editor autocomplete and validation.

## Common keys (see Reference → Keys for the table)

`permissions`, `env`, `hooks`, `model`, `effortLevel`, `enabledPlugins`, `extraKnownMarketplaces`, `autoMemoryEnabled`, `claudeMdExcludes`, `disableAllHooks`, `statusLine`, `worktree`, `disableBundledSkills`, `skillOverrides`.

## Check what loaded

Run `/status` (the *Setting sources* line) and `/config` to inspect and change settings. Run `/doctor` for a setup checkup.
