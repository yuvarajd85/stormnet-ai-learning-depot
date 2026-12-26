# Skills and commands

**What a skill is for.** A reusable workflow or body of knowledge you do not want to re-explain every time ("review code", "write a release note", "deploy"). Claude sees only each skill's **name and description** at session start; the full `SKILL.md` loads **only when the skill is used**. That keeps context small.

**Where and when it is used.** Two ways to trigger:

- **You:** type `/skill-name` (for example `/code-review`).
- **Claude:** automatically, when your request matches the skill's `description`.

## Where to declare it

| Scope | Path | Loads in |
|---|---|---|
| Enterprise | managed settings directory | all users where deployed |
| Personal | `~/.claude/skills/<name>/SKILL.md` | all your projects |
| Project | `.claude/skills/<name>/SKILL.md` | this repo (commit it) |
| Nested | `<subdir>/.claude/skills/<name>/SKILL.md` | sessions in/below that folder |
| Plugin | `<plugin>/skills/<name>/SKILL.md` | where enabled, as `/plugin-name:skill-name` |

```flow
skillload
```

A skill is a **folder**: `SKILL.md` plus any scripts, reference files and examples.

```text
.claude/skills/release-notes/
├── SKILL.md
├── scripts/collect-commits.sh
└── templates/notes.md
```

## `SKILL.md` front matter (all fields optional; `description` recommended)

`name`, `description`, `when_to_use`, `argument-hint`, `arguments`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context` (`fork`), `agent`, `background`, `hooks`, `paths`, `shell`, `metadata`, `license`, `compatibility`. Full table in *Reference → Keys*. Unknown field names are silently ignored, so spelling matters.

- `name` defaults to the folder name, which becomes the command name.
- `disable-model-invocation: true` → only you can run it (good for risky actions like deploy).
- `user-invocable: false` → only Claude uses it (background knowledge).

## Example

`.claude/skills/code-review/SKILL.md`:

```markdown
---
description: Review the current diff for bugs, security issues and weak error handling
disable-model-invocation: true
allowed-tools: Read Grep Bash(git diff *)
---

## Current changes
!`git diff HEAD`

## Instructions
1. List correctness bugs first, with file and line.
2. Then security issues, then error handling.
3. Suggest the smallest fix for each. Do not edit files.
```

The `` !`git diff HEAD` `` line is **dynamic context injection**: Claude Code runs the command and puts its output into the skill *before* Claude sees it. Run it with `/code-review`.

## Commands folder (older format)

`.claude/commands/review.md` still works and is invoked as `/review`. Custom commands were **merged into skills**: prefer `.claude/skills/review/SKILL.md`. Command files support the same front matter except `name` and `paths`. **If a skill and a command share a name, the skill wins.** You do not need to migrate old commands.

## Deep dive: why deterministic scripts matter

Instructions in prose are interpreted by a model each time, so results can vary. A **script** inside the skill folder does the same thing every run.

| | Prose instructions | Bundled script |
|---|---|---|
| Repeatable | approximately | yes |
| Testable | hard | run it, assert the output |
| Token use | model reasons through every step | model calls the script and reads a short result |
| Best for | judgement, review, writing | counting, parsing, formatting, API calls, file conversion |

**Pattern:** let the script do the mechanical work; let Claude do the judgement.

```markdown
---
description: Summarize test failures
---
Run `${CLAUDE_SKILL_DIR}/scripts/failures.sh` and explain the top 3 causes.
```

(`${CLAUDE_SKILL_DIR}` expands to the folder containing `SKILL.md`. For plugin skills it is the skill's subfolder, not the plugin root.)

**When plain instructions are enough:** the task is judgement-based, short, changes often, or has no mechanical step. Do not add a script just to have one.

## Measure whether a skill helps

The 301 cheat sheet's habits: compare against a **no-skill baseline**, change **one thing** at a time, read the failures (and check the judge too). `claude plugin eval` does this for skills shipped in a plugin, repeating each run with no plugin loaded. `skill-creator` can also run evals.
