# Everyday commands and workflow

The 101 loop is **Understand → Plan → Verify**. These are the commands and habits that go with each step. (Full command table: *Reference → Slash commands*.)

## Understand

| You type | What it does |
|---|---|
| `@src/app.py` | Points Claude at a specific file in your prompt |
| `/init` | Drafts a starter `CLAUDE.md` for the project |
| `/context` | Shows what is filling the context window (`/context all` also lists loaded memory files) |
| `/clear` | Starts a fresh conversation with empty context. Use it between unrelated tasks, like opening a new ticket |
| `/compact [focus]` | Summarizes the conversation to free space while continuing the same session |

**Where and when.** Type them at the `>` prompt inside a running `claude` session. They are built-in commands, so there is nothing to declare.

## Plan

- **`Shift+Tab`** cycles the permission mode. One of the modes is **plan mode**, where Claude analyses and proposes a plan instead of editing.
- **`/plan [description]`** has Claude write a plan before starting work.
- **`/model`** and **`/effort`** pick the model and the effort level (`low` to `xhigh`, `max`, or `auto`). Set them at the start of a task. On the 5.5 models the default effort is `medium`.
- Claude can interview you with its `AskUserQuestion` tool when your request is ambiguous. Ask it to: "ask me questions before you start".

## Verify

- **Test first:** ask for a failing test, then for the code that makes it pass.
- **Show the output:** have Claude run the command and read the real output rather than claim success.
- **`/code-review`:** a bundled skill that reviews your current diff before a human does.
- **`/rewind`:** go back a step: restore the conversation and/or code to an earlier point (aliases `/checkpoint`, `/undo`).

## Example session

```text
$ claude
> /init
> @src/orders/service.py add a refund method. Ask me what you need to know first.
  (answer Claude's questions)
> /plan
> write a failing test for refunds in tests/test_refunds.py, then implement until it passes
> /code-review
> /clear
```

## Prompt habits that pay off

1. One task per session; `/clear` between tasks.
2. Name the files (`@file`).
3. Say how success is checked ("run `pytest -q`").
4. If a session gets long, `/compact` with a focus: `/compact keep the refund design decisions`.
