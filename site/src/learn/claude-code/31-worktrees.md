# Git worktrees and `.worktreeinclude`

## What a git worktree is

A **git worktree** is a second (third, fourth...) working directory for the **same repository**, each on its own branch, sharing one `.git` history. Instead of switching branches in one folder, you have a folder per branch.

```bash
git worktree add ../project-feature-a -b feature-a   # plain git, no Claude involved
```

## How Claude Code uses them

**Purpose:** run several Claude sessions in parallel without their edits colliding.

```bash
claude --worktree feature-auth      # or: claude -w feature-auth
```

- Creates `.claude/worktrees/feature-auth/` on a new branch **`worktree-feature-auth`** and starts Claude in it.
- No name → Claude picks one (e.g. `bright-running-fox`). Re-using a name re-opens that worktree.
- Add `.claude/worktrees/` to `.gitignore`.
- You can also say "work in a worktree" mid-session (the `EnterWorktree` tool).
- **Subagents** get one with `isolation: worktree` in their front matter; `/batch` gives every parallel unit its own.
- A worktree is a fresh checkout: install dependencies there.
- **Shared with the main checkout:** the `.git` directory, project-scope plugins, and "don't ask again" permission approvals (saved to the *main* checkout's `.claude/settings.local.json`). Untracked skills/agents/commands are read through from the main checkout.
- Hooks: `${CLAUDE_PROJECT_DIR}` stays at the directory the session started in. A `WorktreeCreate` hook can **replace** the git logic entirely (non-git version control).
- Settings under `worktree`: `baseRef` (`"fresh"` = branch from `origin/<default-branch>`, `"head"` = from your current local `HEAD`), `symlinkDirectories`, `sparsePaths`.

> **Warning:** if you remove a worktree with `git worktree remove` and later reuse its name, Claude Code overwrites the `worktree-<name>` branch without checking for unmerged commits. Push or merge first.

## `.worktreeinclude`

**The problem.** A worktree is a fresh checkout, so **git-ignored** files such as `.env.local` are missing.

**What it is for.** Lists which ignored files to **copy** into each new worktree.

```flow
worktree
```

**Where.** `.worktreeinclude` in the **project root**. It sits at the same level as `CLAUDE.md`.

**Syntax.** Exactly `.gitignore` syntax: one pattern per line, `#` comments, `!` negation, `**` globs. There are **no other reserved words and no schema**.

**Rules and limits.**

- A file is copied only if it **matches a pattern here AND is git-ignored**. Tracked files are never duplicated.
- Applies to worktrees Claude Code creates with git: `--worktree`, subagent worktrees, and parallel sessions in the desktop app.
- A pattern starting with `**/` inside a directory that is ignored *as a whole* is copied only if that directory itself matches, or the first name after `**/` is one of the directory's path names (see the docs for the exact rule).
- It copies files; it does not install dependencies or run setup.

**Example:**

`.worktreeinclude`

```gitignore
# secrets and local config that git ignores
.env
.env.local
config/secrets.json
```

`.gitignore` (must already ignore them):

```gitignore
.env
.env.local
config/secrets.json
.claude/worktrees/
```

> **Expect it to copy secrets** such as `.env`. That is the point, but the copies live in every worktree. Delete worktrees you no longer use.

> Do not put real secrets in files you commit. `.worktreeinclude` itself is safe to commit: it lists names, not contents.

## When to use it

Parallel sessions on different branches, `/batch` fan-outs, or letting a subagent experiment safely. For one branch at a time you don't need any of this.
