# Reference: useful bundled skills and plugins

## Bundled skills (ship inside Claude Code, no install)

Verified in the commands reference. Turn them off with `disableBundledSkills`.

| Skill | What it improves |
|---|---|
| `/doctor` | Finds install, settings, extension and `CLAUDE.md` problems and proposes fixes. `prompt-audit` finds untrue/dead/unowned instructions |
| `/code-review` | Reviews a diff or PR *before* a human does (levels `low`…`max`, `--fix`, `--comment`) |
| `/simplify` | Cleans up changed code for reuse, simplification and efficiency, then applies fixes |
| `/batch` | Parallel large refactors: plan → approval → one subagent + worktree per unit |
| `/loop` | Repeats a prompt on an interval or self-paced (polling, babysitting) |
| `/debug` | Turns on debug logging and diagnoses a session problem |
| `/run` | Launches and drives your app to prove a change works beyond passing tests |
| `/fewer-permission-prompts` | Builds an allow-list from your own transcripts |
| `/ship`, `/steward` | Commit/push work; watch a PR and push fixes |
| `/claude-api` | Claude API / SDK reference, migration, caching, tool-use help |

## Plugins

- **Installed from a marketplace**, never bundled in the binary. Anthropic's official marketplace is `claude-plugins-official`, added automatically the first time you open an interactive session (unless blocked by policy).
- **Verified in the docs:** `commit-commands@claude-plugins-official`: git commit workflow commands (`/commit`, `/commit-push-pr`).
- **Other official-marketplace plugins seen in a real installation** (descriptions come from that installation's own listing, *not* from a docs page: treat as **unverified** and check the **Context cost** shown in `/plugin` before installing):

| Plugin | What it adds |
|---|---|
| `commit-commands` | commit, commit-push-pr, clean_gone |
| `code-review` | PR code-review skill |
| `claude-md-management` | audit and improve `CLAUDE.md` |
| `frontend-design` | design guidance for building UI |
| `skill-creator` | create, test and benchmark skills |
| `agent-sdk-dev` | Agent SDK app scaffolding and verification |

Check what a plugin adds before and after install: **Marketplaces** tab (context cost), **Installed** tab ("Not used recently"), `claude plugin details <name>`. Disable without uninstalling: `claude plugin disable <name>`.
