# Hooks (deep dive)

**What it is for.** Hooks run *your* code automatically at specific points in Claude Code's lifecycle: format after an edit, block a dangerous command, notify when done, check that tests pass before Claude stops. They are **deterministic**: unlike an instruction in `CLAUDE.md`, they always run.

**Where and when.** Configured in JSON under the `hooks` key. There is **no hooks folder**; keep your scripts anywhere (commonly `.claude/hooks/`) and reference them.

## Where to declare it

| Location | Scope | Shareable |
|---|---|---|
| `~/.claude/settings.json` | all your projects | no |
| `.claude/settings.json` | one project | yes (commit) |
| `.claude/settings.local.json` | one project | no |
| managed policy settings | organization | admin-controlled |
| plugin `hooks/hooks.json` | while plugin enabled | with the plugin |
| skill or subagent front matter | while that skill/agent is active | with the file |

Hook entries **merge** across levels. Use `/hooks` to view them.

## Three levels of nesting

```json
{
  "hooks": {
    "PreToolUse": [                          // 1. EVENT
      {
        "matcher": "Bash",                   // 2. MATCHER GROUP (filter)
        "hooks": [                           // 3. HANDLER(S)
          {
            "type": "command",
            "if": "Bash(rm *)",
            "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh"
          }
        ]
      }
    ]
  }
}
```

(Remove the `//` comments in real JSON.)

## Events and when each fires

```flow
hooks
```

| Cadence | Event | Fires |
|---|---|---|
| Session | `SessionStart` | session begins/resumes |
| | `SessionEnd` | session ends |
| | `Setup` | `--init-only`, or `--init`/`--maintenance` with `-p` |
| Turn | `UserPromptSubmit` | prompt submitted, before Claude processes it |
| | `UserPromptExpansion` | a typed command expands into a prompt |
| | `Stop` | Claude finishes responding |
| | `StopFailure` | turn ended by an API error |
| | `Interrupt` | an interrupt ends the turn |
| Tool loop | `PreToolUse` | before a tool runs; **can block** |
| | `PermissionRequest` | a call needs a permission decision |
| | `PermissionDenied` | auto mode denied a call |
| | `PostToolUse` | after a tool succeeds |
| | `PostToolUseFailure` | after a tool fails |
| | `PostToolBatch` | after a parallel batch resolves |
| Agents/tasks | `SubagentStart`, `SubagentStop` | subagent spawned / finished |
| | `TaskCreated`, `TaskCompleted`, `TeammateIdle` | task and agent-team events |
| Context | `PreCompact`, `PostCompact` | around compaction |
| | `InstructionsLoaded` | a CLAUDE.md or rule file loads |
| Environment | `ConfigChange`, `CwdChanged`, `DirectoryAdded`, `FileChanged` | config / cwd / dir / watched file changes |
| | `WorktreeCreate`, `WorktreeRemove` | worktree created (replaces git behaviour) / removed |
| Other | `Notification`, `MessageDisplay`, `PreSkillShellCommand`, `PreModelSwitch`, `PostModelSwitch`, `Elicitation`, `ElicitationResult` | see docs |

## Matchers

| Matcher value | Evaluated as |
|---|---|
| `"*"`, `""` or omitted | match everything |
| letters, digits, `_`, `-`, spaces, `,`, `|` only | exact name, or a list: `Edit|Write` |
| any other character | JavaScript regex, **unanchored** (`^Edit$` for exact) |

What the matcher tests depends on the event: tool name for tool events; `startup/resume/clear/compact/fork` for `SessionStart`; agent type for `SubagentStart/Stop`; `manual/auto` for compaction; MCP tools are named `mcp__<server>__<tool>` so `mcp__memory__.*` matches a whole server. `UserPromptSubmit`, `Stop` and several others have **no matcher** (a matcher there is ignored).

Narrow further with **`if`** on a handler, using permission-rule syntax: `"Bash(git *)"`, `"Edit(*.ts)"`. One rule per handler. The `if` filter on Bash is best-effort: use permissions to *enforce* a policy.

## Handler types

`command` (shell), `http` (POST), `mcp_tool`, `prompt` (single-turn LLM check) and `agent` (a verifying subagent, experimental). Common fields: `type`, `if`, `timeout`, `statusMessage`, `once`. Command extras: `command`, `args` (exec form, no shell), `async`, `asyncRewake`, `shell`, `onFailure`.

## How commands execute and what they receive

The command gets **JSON on stdin**:

```json
{
  "session_id": "abc123",
  "cwd": "/home/me/project",
  "permission_mode": "default",
  "hook_event_name": "PreToolUse",
  "tool_name": "Bash",
  "tool_input": { "command": "npm test" },
  "tool_use_id": "toolu_01..."
}
```

Matching hooks run **in parallel**. Handlers run from the current directory with Claude Code's environment; `${CLAUDE_PROJECT_DIR}` points at the project root (it stays on the session's start directory even inside a worktree). On macOS/Linux a hook has no controlling terminal.

## Exit codes and output

| Result | Meaning |
|---|---|
| exit **0** | success; JSON printed on stdout is applied |
| exit **2** | **blocking error**: on blockable events the action stops and **stderr is shown to Claude** |
| any other code | non-blocking error; the action proceeds |

Print one JSON object on exit 0 for structured control (for example a `PreToolUse` decision). Exit 2 blocks `PreToolUse`; some events (`WorktreeCreate`) fail on *any* non-zero. Check the docs' "Exit code 2 behavior per event" table for each event.

## Example 1: format after edits

`.claude/hooks/format.sh` (`chmod +x`):

```bash
#!/usr/bin/env bash
f=$(jq -r '.tool_input.file_path // empty')
[ -n "$f" ] && npx prettier --write "$f" >/dev/null 2>&1
exit 0
```

`.claude/settings.json`:

```json
{
  "hooks": {
    "PostToolUse": [
      { "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh" }] }
    ]
  }
}
```

## Example 2: block `rm -rf`

`.claude/hooks/block-rm.sh`:

```bash
#!/usr/bin/env bash
cmd=$(jq -r '.tool_input.command')
if echo "$cmd" | grep -qE 'rm +-[a-z]*r[a-z]*f'; then
  echo "Blocked: recursive force delete. Ask the user first." >&2
  exit 2
fi
exit 0
```

```json
{ "hooks": { "PreToolUse": [ { "matcher": "Bash",
  "hooks": [ { "type": "command", "if": "Bash(rm *)", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/block-rm.sh" } ] } ] } }
```

### Guardrail, not a security boundary

String matching is easy to evade. The `rm` and `git push` guards miss `git -C . push`, a script that calls `git push`, or `sh -c "..."` wrappers. Use them to stop honest mistakes. For hard limits combine them with `deny` rules, and write down every bypass you find in the *Self-test* exercises.

Same pattern for pushes:

```bash
#!/usr/bin/env bash
cmd=$(jq -r '.tool_input.command // empty')
if [[ "$cmd" == *"git push"* ]]; then
  echo "Blocked: push by hand after review." >&2
  exit 2
fi
```

## Example 3: a `Stop` hook as "definition of done"

A `Stop` hook can stop Claude from finishing until your check passes. It receives `stop_hook_active` (true when Claude is already continuing because of a stop hook) and may return `{"decision":"block","reason":"..."}`. Claude Code caps this at 8 consecutive continuations. For a plain "keep going until X" use **`/goal`**, which is a built-in shortcut for a session-scoped prompt-based Stop hook.

`.claude/hooks/tests-pass.sh`:

```bash
#!/usr/bin/env bash
input=$(cat)
# already continuing because of this hook? let Claude stop to avoid a loop
[ "$(echo "$input" | jq -r '.stop_hook_active')" = "true" ] && exit 0
if ! out=$(npm test --silent 2>&1); then
  jq -n --arg r "Tests still fail:\n$(echo "$out" | tail -20)" '{decision:"block", reason:$r}'
fi
exit 0
```

```json
{ "hooks": { "Stop": [ { "hooks": [ { "type": "command", "command": "${CLAUDE_PROJECT_DIR}/.claude/hooks/tests-pass.sh", "timeout": 120 } ] } ] } }
```

Use sparingly: it adds a test run to every turn.

## Security

- **Command hooks run with your full user permissions.** Review and test every hook before adding it, including ones you copy from others.
- Hooks from settings files are held back until you accept the **workspace trust** dialog for the folder. In `-p`/SDK mode there is no dialog, so review a repo's `.claude/settings.json` before scripting `claude -p` over it.
- Quote variables (`"$VAR"`), use absolute paths (`${CLAUDE_PROJECT_DIR}/...`), reject `..` in paths, skip `.env`, `.git/` and key files, and validate input.
- `disableAllHooks` turns hooks off; managed hooks cannot be disabled from outside managed settings.

## Using hooks efficiently

- Narrow with `matcher` **and** `if` so scripts don't spawn on every call.
- Format only the **edited file** (from `tool_input.file_path`), not the whole repo.
- Use `"async": true` for slow side-effects (notifications, test runs) that shouldn't block Claude.
- Keep scripts fast and quiet; set a `timeout`.
- Prefer permissions to enforce policy, hooks to add behaviour.
