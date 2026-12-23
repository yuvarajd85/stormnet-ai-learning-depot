# Reference: keys, front matter and syntax

Where a file has **no reserved words or schema**, that is stated. Everything here was checked against code.claude.com/docs on the date shown on the *Sources* page.

## `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`

| Item | Detail |
|---|---|
| Format | plain Markdown. **No front matter, no reserved words, no schema** |
| `@path/to/file` | import another file. Relative to the importing file; max 4 hops deep; skipped inside code spans and fenced blocks; spaces in paths need `\ `; on Windows use forward slashes |
| Size guidance | under ~200 lines per file |
| Excluding files | `claudeMdExcludes` setting |

## `.claude/rules/*.md`

| Key | Meaning |
|---|---|
| `paths` | YAML list of globs. Rule loads only when Claude works on a matching file. Omit = loads at session start |

## `settings.json` (selected keys)

| Key | Type | Purpose |
|---|---|---|
| `$schema` | string | editor autocomplete/validation |
| `permissions.allow` / `ask` / `deny` | string[] | rules like `Bash(npm run *)`, `Read(./.env)`. Lists **merge** across files |
| `permissions.defaultMode` | string | `default`, `plan`, `acceptEdits`, `auto`, `dontAsk`, `bypassPermissions` |
| `permissions.additionalDirectories` | string[] | extra directories Claude may work in |
| `env` | object | environment variables for every session |
| `hooks` | object | event → matcher groups → handlers (see Hooks) |
| `disableAllHooks` | bool | turn hooks (and custom status line) off |
| `model` | string | default model |
| `effortLevel` | string | default effort for models without a saved level |
| `enabledPlugins` | object | `"plugin@marketplace": true/false` |
| `extraKnownMarketplaces` | object | name → `{ source: {...}, autoUpdate? }` |
| `autoMemoryEnabled` / `autoMemoryDirectory` | bool / string | auto memory on/off, storage location |
| `claudeMdExcludes` | string[] | skip specific CLAUDE.md files |
| `enableAllProjectMcpServers`, `enabledMcpjsonServers`, `disabledMcpjsonServers` | | which `.mcp.json` servers load |
| `statusLine` | object | custom status line command |
| `outputStyle` | string | output style by name |
| `language` | string | preferred response language |
| `agent` | string | run the main thread as a named subagent |
| `worktree.baseRef` / `symlinkDirectories` / `sparsePaths` | | worktree creation behaviour |
| `disableBundledSkills`, `skillOverrides` | | turn bundled skills off / override visibility |
| `cleanupPeriodDays` | number | how long transcripts are kept |
| `includeGitInstructions` | bool | built-in git/PR instructions in context |

The full list is the *Settings reference* page (hundreds of keys, incl. managed-only ones).

## `SKILL.md` front matter (all optional)

| Field | Meaning |
|---|---|
| `name` | command name; defaults to folder name |
| `description` | what/when. Recommended. Listing text is cut at 1,536 chars with `when_to_use` |
| `when_to_use` | extra trigger phrases |
| `argument-hint`, `arguments` | autocomplete hint; named positional args |
| `disable-model-invocation` | `true` = only you can run it |
| `user-invocable` | `false` = only Claude uses it |
| `allowed-tools`, `disallowed-tools` | tools pre-approved / denied while active |
| `model`, `effort` | override for the turn |
| `context`, `agent`, `background` | `context: fork` runs in a subagent; `agent` picks its type |
| `hooks` | hooks scoped to the skill |
| `paths` | globs that activate the skill |
| `shell` | `bash` or `powershell` for `` !`...` `` blocks |
| `metadata`, `license`, `compatibility` | free-form data / spec fields |

Unknown fields are ignored without error. Substitutions include `${CLAUDE_SKILL_DIR}` and `${CLAUDE_PROJECT_DIR}`.

## Subagent front matter

`name`*, `description`*, `tools`, `disallowedTools`, `model`, `permissionMode`, `maxTurns`, `skills`, `mcpServers`, `hooks`, `memory`, `background`, `effort`, `isolation`, `color`, `initialPrompt` (\* required). Details on the *Agents* page.

## `.mcp.json`

| Key | Meaning |
|---|---|
| `mcpServers` | object: server name → config |
| `type` | `stdio`, `http`, `sse`, `ws` |
| `command`, `args`, `env` | stdio server |
| `url`, `headers` | remote server |
| `oauth` | pre-configured OAuth |
| `${VAR}`, `${VAR:-default}` | expansion in `command`, `args`, `env`, `url`, `headers` |

## `.worktreeinclude`

**`.gitignore` syntax only.** No reserved words, no schema. A file is copied only if it matches a pattern **and** is git-ignored.

## Hooks (summary)

Events: see *Hooks*. Handler `type`: `command`, `http`, `mcp_tool`, `prompt`, `agent`. Common handler fields: `type`, `if`, `timeout`, `statusMessage`, `once`. Matcher: `*`/empty = all; letters/digits/`_`/`-`/space/`,`/`|` = exact list; anything else = unanchored JavaScript regex. Exit `0` = ok, `2` = block, other = non-blocking error.

## `plugin.json` and `marketplace.json`

| File | Keys |
|---|---|
| `.claude-plugin/plugin.json` | `name` (required), `description`, `version`, `author{name,email?,url?}` (more in the manifest reference) |
| `.claude-plugin/marketplace.json` | `name`, `owner`, `plugins[]` required; `description` optional. Each plugin: `name`, `source` required; `description` |
