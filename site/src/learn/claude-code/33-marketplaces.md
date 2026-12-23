# Marketplaces

**What it is for.** A **marketplace** is a *catalog*, not a store: a directory or git repo with `.claude-plugin/marketplace.json` that lists plugins and where to fetch each one. Create your own so a group you choose (your team, your company) can install your skills and plugins and keep receiving updates.

**Where and when.** Registered once with `/plugin marketplace add`; then plugins install by name. The repo can be **private**.

```flow
marketplace
```

## 1. Create the marketplace

```bash
mkdir -p my-marketplace/.claude-plugin my-marketplace/plugins
cp -r my-first-plugin my-marketplace/plugins/
claude plugin validate ./my-marketplace/plugins/my-first-plugin
```

`my-marketplace/.claude-plugin/marketplace.json` (required: `name`, `owner`, `plugins`):

```json
{
  "name": "my-marketplace",
  "description": "Plugins for my team",
  "owner": { "name": "Your Name" },
  "plugins": [
    {
      "name": "my-first-plugin",
      "source": "./plugins/my-first-plugin",
      "description": "A greeting plugin to learn the basics"
    }
  ]
}
```

Each plugin entry needs `name` and `source`; `description` is what users see in `/plugin`.

```bash
claude plugin validate ./my-marketplace
```

## 2. Hosting skills (and agents, hooks, MCP) in it

A marketplace lists **plugins**, so to distribute a *skill* you wrap it in a plugin: put `skills/<name>/SKILL.md` inside a plugin directory under `plugins/`, and list that plugin. One plugin can hold one skill or twenty.

## 3. Choose a `source` per plugin

| Source | Use when | Value |
|---|---|---|
| relative path | plugin lives inside the marketplace repo | `"./plugins/my-first-plugin"` |
| `github` | plugin is its own GitHub repo | `{ "source": "github", "repo": "your-org/my-first-plugin" }` |
| `git-subdir` | plugin is a subfolder of another repo | `{ "source": "git-subdir", "url": "your-org/monorepo", "path": "tools/my-first-plugin" }` |
| `url`, `archive`, `npm`, `command` | other hosts, zip over HTTPS, npm package, built by a command | see *Plugin sources* in the docs; pin with `ref` or `sha` |

**Rules that trip people up:**
- Relative paths start at the marketplace root (the folder that *contains* `.claude-plugin/`); no `..`.
- The entry `name` and the `name` inside the plugin's `plugin.json` must match.
- Release: change the plugin's `version` (or omit `version` to use the commit); users only get a new copy when the computed version changes.

## 4. Host it and install from it

```bash
git init && git add . && git commit -m "marketplace"   # push to GitHub/GitLab/...
```

| Where hosted | Users add it with |
|---|---|
| GitHub | `/plugin marketplace add your-org/my-marketplace` |
| other git host | `/plugin marketplace add https://gitlab.example.com/team/plugins.git` |
| a hosted `marketplace.json` | `/plugin marketplace add https://plugins.example.com/marketplace.json` |
| shared directory | `/plugin marketplace add /Volumes/shared/claude-plugins` |
| local (testing) | `claude plugin marketplace add ./my-marketplace` |

Then:

```bash
claude plugin install my-first-plugin@my-marketplace
claude plugin list
```

Run the skill: `/my-first-plugin:hello`.

## Share automatically with a team

Commit to `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "my-marketplace": { "source": { "source": "github", "repo": "your-org/my-marketplace" } }
  },
  "enabledPlugins": { "my-first-plugin@my-marketplace": true }
}
```

Only honored from a repo's settings after the person accepts the workspace trust dialog.

> **Not the same thing:** Anthropic's website *Claude Marketplace* (claude.com/marketplace) is not a marketplace you add with `/plugin marketplace add`.
