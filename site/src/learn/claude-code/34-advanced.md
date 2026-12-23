# Advanced workflows (301)

The 301 cheat sheet's themes are **Context · Proof · Skills · Agents · Efficiency**. This page turns each into concrete practice.

## Context: keep instructions true and small

- **Audit in three lists:** *untrue* (no longer correct), *dead* (nothing uses it), *unowned* (nobody maintains it). Delete from the first two; assign an owner to the third.
- **`/doctor prompt-audit [path]`** audits your instruction files (CLAUDE.md, CLAUDE.local.md, AGENTS.md, plus rules, skills, commands, subagents and output styles). Requires v2.1.283 or later.
- **Give every rule a value, an owner and a date**, e.g. in `docs/rules.md`.
- **`.claude/rules/` with `paths`** → context by path, so rules load only where they apply.

## Proof: make "done" checkable

- **Pin, then break:** write a test that pins current behaviour, make the change, and check the test fails when it should. Test the tests.
- **`/goal <condition>`**: Claude keeps working turn after turn until a model confirms the condition holds. State the **end state, the proof, and a limit**:

```text
/goal all tests in tests/auth pass, `npm run lint` is clean, and no files outside src/auth changed; stop after 20 turns
```

- **Held-back data:** keep some examples out of what Claude sees and compare on them last.
- **`PostToolUse` hook** to check each edit's result; **`Stop` hook** as the definition of done (see Hooks).

## Skills: treat them like code

- Measure a **no-skill baseline** first: what does the skill actually add?
- Change **one thing** at a time; keep or revert.
- Read the **failures**, and check the judge (the grader) too.
- **`claude plugin eval`** gates shared plugins: repeats each case with no plugin loaded and scores the difference.

## Agents: delegate with control

- Define a **builder** and a **reviewer** under `.claude/agents/`.
- **Stop for approval after the plan**, before fan-out.
- **`/batch <instruction>`** (bundled skill): researches the codebase, splits the work into 5-30 independent units, shows a plan, and after approval spawns one background subagent per unit, each in its own **worktree**; each runs tests and opens a PR or reports. Needs a git repo (or a `WorktreeCreate` hook).
- **`/loop [interval] [prompt]`** (bundled skill): repeat a prompt while the session is open. **Include a stop rule** in the prompt, e.g. `/loop 5m check if the deploy finished; stop once it succeeds`.
- **`claude agents`** shows all background sessions; **`/background`** detaches the current one; **`/tasks`** lists background work.

## Efficiency: spend tokens on purpose

| Habit | Why |
|---|---|
| `/model` and `/effort` at the start | effort trades cost/latency for depth. `medium` is the default on the 5.5 models |
| Plan with a stronger model, build with a cheaper one | "Opus, then Sonnet" |
| `/clear` between tasks | "new ticket": no stale context |
| `/context` | see what is loaded and what is wasting space |
| `/compact [focus]` | continue a long session with a summary |
| Scripts in skills | deterministic work costs no reasoning tokens |

## Other 301 habits

- `` !`command` `` in a skill injects live command output.
- `/btw <question>` asks a side question without adding to the conversation.
- `/rewind` undoes conversation and/or code changes.
- `/fewer-permission-prompts` scans your transcripts and proposes an allow-list for common read-only commands.
