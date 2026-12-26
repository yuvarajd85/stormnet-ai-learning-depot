# Practice exercises and self-test

Reading a cheat sheet is not learning it. Do these in a **scratch repo** and write down what actually happens.

## Exercises (in guide order)

### 1. Instructions (101)

- [ ] Add only `AGENTS.md`. Start `claude`, run `/context all`, confirm it loaded.
- [ ] Add `CLAUDE.local.md`. Run `/context all` again. Expected: `AGENTS.md` is **gone**.
- [ ] Add `@AGENTS.md` as the first line of `CLAUDE.md`. Expected: both load.
- [ ] Scope a rule to `src/api/**`, then change a matching file with `sed -i`. Expected: the rule stays **unloaded**.

```markdown
---
paths:
  - "src/api/**/*.py"
---
- Validate every request body with a Pydantic model.
```

### 2. Settings and permissions (201)

- [ ] Deny `Read(./.env)`, then ask Claude to get the value another way. Note **what stops it and what does not**.
- [ ] Put an allow rule in user settings and the same command in a project deny. Expected: blocked.

```json
{ "permissions": { "allow": ["Bash(pytest *)"], "deny": ["Read(./.env)", "Read(./.env.*)"] } }
```

### 3. Hooks (201)

- [ ] Install the `git push` guard below. Then try to get past it. **Write down every bypass you find.**

```bash
#!/usr/bin/env bash
cmd=$(jq -r '.tool_input.command // empty')
if [[ "$cmd" == *"git push"* ]]; then
  echo "Blocked: push by hand after review." >&2
  exit 2
fi
```

- Hint: `git -C . push` slips past string matching. Treat this as a guardrail, not a security boundary.

### 4. Agents and skills (201)

- [ ] Create a `test-triage` agent with "Do not edit files" and `Bash` in its tools. Ask it to write a file. Expected: it can.
- [ ] Remove `Bash` from `tools:`. Retry. Expected: it cannot.
- [ ] Create `.claude/skills/review-rag/SKILL.md`, run it as `/review-rag`.

### 5. MCP and worktrees (201 and 301)

- [ ] Add a `.mcp.json` with `${DOCS_TOKEN}`. Start Claude. Expected: an approval prompt.
- [ ] Start `claude --worktree` **without** `.worktreeinclude`. Check for `.env`. Then add the file and repeat.

## Self-test: answer without looking

1. A user setting allows a command and the project setting denies it. What happens?
2. Why can a committed `permissions.allow` rule still prompt a new teammate?
3. When does an instruction belong in a hook instead of `CLAUDE.md`?
4. Why does splitting `CLAUDE.md` into imports not reduce context use?
5. Why does `AGENTS.md` stop loading after you add `CLAUDE.local.md`?
6. Why can "Do not edit files" in an agent still be broken?
7. What two conditions must hold for `.worktreeinclude` to copy a file?

## Answers

- **1.** Blocked. Deny wins, and list rules merge across files.
- **2.** Allow rules apply only after that person **trusts the folder**.
- **3.** When it must happen, or be blocked, regardless of what the model decides.
- **4.** Imported files load **together** with the file that imports them. Imports tidy, they do not save.
- **5.** `CLAUDE.local.md` counts as an applicable project instruction file, so the default `AGENTS.md` fallback no longer fires. Add `@AGENTS.md` to load both.
- **6.** It is only a request. `Bash` can still write, so only tool limits or a hook enforce it.
- **7.** The file matches a pattern **and** is git-ignored.
