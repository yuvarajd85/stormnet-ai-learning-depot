# Project setup walkthrough

We build a small project, **orders-api**, and add **every component** from this guide. Run the commands in a terminal. File contents are short on purpose.

```flow
project
```

*Click a node: it shows the path, scope, and when it loads.*

## The finished tree (annotated)

```text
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
    └── worktrees/                  # created by `claude --worktree` (gitignored)

~/.claude/                          # YOUR personal config, all projects
├── CLAUDE.md   settings.json   skills/   agents/   rules/
└── projects/<project>/memory/MEMORY.md   # auto memory, local only
~/.claude.json                      # managed by Claude Code (account, local/user MCP)
```

## Step by step

**1. Create the project and start Claude**

```bash
mkdir orders-api && cd orders-api && git init
claude
```

**2. `CLAUDE.md`**: type `/init`, review, then keep it short:

```markdown
@AGENTS.md
# Orders API
- Python 3.12, FastAPI. Run `pytest -q` before finishing.
```

**3. `AGENTS.md`** (shared with other tools):

```markdown
- Use type hints. Follow PEP 8.
```

**4. `CLAUDE.local.md` and `.gitignore`**

```bash
echo "- My DB: postgresql://localhost:5433/orders_dev" > CLAUDE.local.md
printf "CLAUDE.local.md\n.env\n.claude/settings.local.json\n.claude/worktrees/\n" >> .gitignore
```

**5. Rules**

```bash
mkdir -p .claude/rules src/api
printf -- "- Every new function gets a pytest test.\n" > .claude/rules/testing.md
cat > .claude/rules/api.md <<'EOF'
---
paths:
  - "src/api/**/*.py"
---
- Validate request bodies with pydantic models.
EOF
echo "# API layer: routes only, no business logic" > src/api/CLAUDE.md
```

**6. `settings.json` + hook**

```bash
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
    "hooks": [ { "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" } ] } ] }
}
EOF
echo '{ "permissions": { "allow": ["Bash(docker compose up *)"] } }' > .claude/settings.local.json
```

(`jq` and `ruff` must be installed; swap in your own tools.)

**7. Skill and agent**

```bash
mkdir -p .claude/skills/code-review .claude/agents
cat > .claude/skills/code-review/SKILL.md <<'EOF'
---
description: Review the current diff for bugs, security issues and missing tests
disable-model-invocation: true
---
## Changes
!`git diff HEAD`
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
```

**8. MCP**

```bash
claude mcp add --transport http --scope project docs https://example.com/mcp   # replace with a real server
```

This writes `.mcp.json`. Teammates are asked to approve it on first use.

**9. Worktrees**

```bash
printf ".env\n" > .worktreeinclude
echo "SECRET=demo" > .env
git add -A && git commit -m "setup"
claude --worktree feature-refunds     # new branch worktree-feature-refunds, .env copied in
```

**10. Memory and plugin**

- In a session, say "remember that tests need `docker compose up db`", then `/memory` to see the saved entry.
- Package the skill and agent as a plugin (see *Plugins*) and publish it from a marketplace (see *Marketplaces*).

**11. Verify it all loaded**

```text
/context all     # memory files and rules
/hooks           # your PostToolUse hook
/mcp             # servers
/skills          # code-review
/doctor          # overall checkup
```

## Scope cheat table

| File | Scope | Shared via git | Loads |
|---|---|---|---|
| `CLAUDE.md`, `AGENTS.md`, rules without `paths` | project | yes | session start |
| `CLAUDE.local.md`, `settings.local.json` | you + this project | no | session start |
| `src/api/CLAUDE.md`, rules with `paths` | subtree | yes | on demand |
| `settings.json`, `.mcp.json` | project | yes | session start (MCP asks approval) |
| skills / agents | project | yes | description at start; body on use |
| `~/.claude/*` | all your projects | no | session start |
| auto memory | you, this repo | no | first 200 lines / 25 KB of `MEMORY.md` |
