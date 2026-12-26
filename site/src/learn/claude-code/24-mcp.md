# MCP and `.mcp.json`

**What it is for.** The **Model Context Protocol (MCP)** is a standard way to connect AI apps to external tools and data: a database, GitHub, a ticket system, Slack. An *MCP server* exposes tools; Claude Code is the *client*. Tools appear to Claude like built-in ones, named `mcp__<server>__<tool>`.

**Where and when.** Servers connect when a session starts. `/mcp` shows connected servers, handles sign-in (OAuth), and can `reconnect`, `enable` or `disable` a server.

## Where to declare it (three scopes)

| Scope | Stored in | Loads in | Shared with team |
|---|---|---|---|
| `local` (the **default**) | `~/.claude.json`, under the project's path | this project only | no |
| `project` | **`.mcp.json`** in the project root | this project | **yes**, via git |
| `user` | `~/.claude.json` | all your projects | no |

```flow
mcpscope
```

If the same server name exists in several places, Claude Code connects once, using the highest-precedence definition (local → project → user → plugin → claude.ai connectors). Entries are **not** merged field by field. `~/.claude.json` is managed by Claude Code; don't hand-edit it.

> **Security:** for a project-scoped server from `.mcp.json`, Claude Code asks you to **review and approve it** before first use, because it connects Claude to external tools. `claude mcp reset-project-choices` resets your answers.

## Add a server (CLI)

```bash
# remote HTTP server, shared with the team (writes .mcp.json)
claude mcp add --transport http --scope project github https://example.com/mcp

# local stdio server (note the -- separator)
claude mcp add --transport stdio --scope project airtable \
  --env AIRTABLE_API_KEY='${AIRTABLE_API_KEY}' -- npx -y airtable-mcp-server

claude mcp list
claude mcp get github
claude mcp add-json <name> '<json>'
```

## `.mcp.json` format

There is **no `$schema` required**. The top-level key is `mcpServers`; each server is an object:

| Field | Applies to | Meaning |
|---|---|---|
| `type` | all | `stdio`, `http`, `sse`, or `ws`. A `url` with **no** `type` is a configuration error (read as stdio) |
| `command`, `args`, `env` | stdio | program to run, its arguments, environment |
| `url`, `headers` | http / sse / ws | endpoint and request headers |
| `oauth` | remote | pre-configured OAuth (`clientId`, `callbackPort`, …) |

**Environment variable expansion** works in `command`, `args`, `env`, `url` and `headers`: `${VAR}` or `${VAR:-default}`. This is how you commit the file without committing secrets.

```json
{
  "mcpServers": {
    "api-server": {
      "type": "http",
      "url": "${API_BASE_URL:-https://api.example.com}/mcp",
      "headers": { "Authorization": "Bearer ${API_KEY}" }
    },
    "airtable": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "airtable-mcp-server"],
      "env": { "AIRTABLE_API_KEY": "${AIRTABLE_API_KEY}" }
    }
  }
}
```

(The package names above are examples, not recommendations: check any MCP server before you run it, since it executes with your permissions.)

## Controlling MCP in settings

- `enableAllProjectMcpServers`, `enabledMcpjsonServers`, `disabledMcpjsonServers` decide which `.mcp.json` servers load.
- Permission rules name MCP tools as `mcp__<server>__<tool>`. Deny and ask rules also accept globs in the tool-name position, e.g. `"deny": ["mcp__*"]`; a deny rule can match a parameter: `mcp__github__create_pull_request(repo:acme-private*)`.
- `claude --strict-mcp-config --mcp-config file.json` loads only the servers you pass.

## When to use MCP vs. other options

| Need | Use |
|---|---|
| a live system (DB, issue tracker, browser) | MCP server |
| a repeatable workflow of instructions | a skill |
| deterministic reaction to an event | a hook |
| all of the above, packaged for sharing | a plugin |
