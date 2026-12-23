# Prompting with RICE

**RICE** is a simple checklist for a prompt: **R**ole, **I**nstruction, **C**ontext, **E**xample. It is a *useful structure*, not a guarantee: a well-structured prompt raises the odds of a good answer, but you still need to verify the result (run the tests, read the diff).

| Letter | Meaning | Ask yourself |
|---|---|---|
| **R**ole | Who Claude should act as | "Reviewer? Test writer? Migration engineer?" |
| **I**nstruction | The exact task and its limits | "What counts as done? What must not change?" |
| **C**ontext | Files, constraints, background | "Which files? Which versions? What did I already try?" |
| **E**xample | A sample of the desired output | "What would a good result look like?" |

## Weak prompt

```text
fix the tests
```

Which tests? What is failing? May Claude change the tests, or only the code? Claude has to guess.

## Improved prompt (RICE)

```text
Role: You are a careful Python backend engineer.

Instruction: Make tests/test_refunds.py pass. Change only src/orders/refunds.py.
Do not edit any test. Run `pytest -q tests/test_refunds.py` and show me the final output.

Context: The failure is "KeyError: currency" in refund_total(). Orders are stored as
dicts (see @src/orders/models.py). We support EUR and USD only.

Example: A refund of order {"total": 10.0, "currency": "EUR"} should return
{"refund": 10.0, "currency": "EUR"}.
```

## Where RICE lives in Claude Code

- **Role** often belongs in a [subagent](#/learn/claude-code/22-agents) or skill (the system prompt of a reviewer agent), so you don't repeat it.
- **Context** that is true for every task belongs in `CLAUDE.md`; use `@file` for the rest.
- **Instruction** with a *verifiable end state* is what `/goal` is built for (see 301).
- **Example** can be a file in a skill folder (`examples/`) that `SKILL.md` references.

## Common mistakes

- Putting a rule the model must obey in prose only: use a hook or permission rule instead.
- Asking for several unrelated things in one prompt: split them across sessions.
- No success check: always say how to prove it works.
