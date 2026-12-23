# Sources and verification

The official documentation at **code.claude.com/docs** is the source of truth; where it disagrees with the study inputs, the docs won. Checked: 23 December 2026. Docs change quickly: re-check anything version-specific.

## Conflicts between the inputs and the docs

| Input said | Docs say | Handled |
|---|---|---|
| `/compress` exists (task brief) | not a command | marked as non-existent; use `/compact` |
| npm is the main install path | the **native installer** is the recommended method; the npm package installs the same binary | npm kept as main path, native installer documented as the recommendation |
| "Node 18" minimum | confirmed (older Node: `EBADENGINE` warning, install still completes) | kept |
| (not in the inputs) npm 12 | npm 12 skips postinstall by default → `claude native binary not installed` | added the npm 12 fix, as your brief asked |
| `AGENTS.md` v2.1.277 | confirmed; plus: before v2.1.281 some sessions (Bedrock, telemetry off) could not load it | added |
| Video: "Claude Code is `clot`", "`cloud.md`", "`workree include`", etc. | speech-to-text errors | corrected to `claude`, `CLAUDE.md`, `.worktreeinclude` |
| Video: `.claude/commands/` as a folder to use | merged into skills; still works; **skill wins** on a name clash | documented |
| Cheat sheet "default on 5.5 models: medium" | confirmed for Opus 5.5 / Sonnet 5.5 / Haiku 5.5 family default effort | kept |

## Unverified or deliberately limited

- **Official-marketplace plugin list** beyond `commit-commands` came from an installed copy, not a docs page (see *Reference → Plugins*).
- **winget package id** `OpenJS.NodeJS.LTS` and the **nvm** install route are standard but are not from Anthropic docs. nvm's version number is intentionally not given: copy the current command from its README.
- **`~/.npm-global` prefix** fix for `EACCES` is standard npm practice, not from the Claude docs (which point to native-installer fallback).
- The **settings keys** table is a selection; the reference documents many more.
- **Cheat-sheet-only items** not separately checked against a docs page: `AskUserQuestion` behaviour details, "Opus, then Sonnet" as a recommendation (a habit, not a documented rule), "held-back data", "pin, then break" (practices, not features).
- **RICE** is a prompting mnemonic, not an Anthropic feature.
- Version numbers in this guide (v2.1.277, v2.1.281, v2.1.283, v2.1.295, v2.1.327, and npm 12) are copied from the docs as of the check date.

## Inputs reviewed

`docs/input/Claude-code-cheatsheet.jpeg`, `Claude-code-301-cheatsheet.jpeg`, `claude-code-topics-content.md`, `claude-code-topics-detailed-content-transcript.txt`. No secrets, internal URLs or company-specific material were found. The cheat-sheet screenshots (which contain a desktop menu bar) are **not** published; their content is re-typed.

## Documentation pages used

- Setup: <https://code.claude.com/docs/en/setup>
- Troubleshoot installation: <https://code.claude.com/docs/en/troubleshoot-install>
- Memory (CLAUDE.md, AGENTS.md, rules, auto memory): <https://code.claude.com/docs/en/memory>
- Settings: <https://code.claude.com/docs/en/settings>, reference: <https://code.claude.com/docs/en/settings-reference>
- Permissions: <https://code.claude.com/docs/en/permissions>
- Skills: <https://code.claude.com/docs/en/skills>
- Subagents: <https://code.claude.com/docs/en/sub-agents>
- Hooks: <https://code.claude.com/docs/en/hooks>
- MCP: <https://code.claude.com/docs/en/mcp>
- Worktrees: <https://code.claude.com/docs/en/worktrees>
- Plugins: <https://code.claude.com/docs/en/plugins>, create: <https://code.claude.com/docs/en/plugins/create>
- Marketplaces: <https://code.claude.com/docs/en/plugin-marketplaces>, host: <https://code.claude.com/docs/en/plugins/host-marketplace>
- Commands: <https://code.claude.com/docs/en/commands>
- Goal: <https://code.claude.com/docs/en/goal>
- Interactive mode / permission modes: <https://code.claude.com/docs/en/interactive-mode>, <https://code.claude.com/docs/en/permission-modes>
