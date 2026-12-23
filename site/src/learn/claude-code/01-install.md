# Installation (step by step)

> **Recommended by Anthropic:** the *native installer*. The npm package installs the **same native binary**, so both work. This page uses npm as the main path because you asked for it, and shows the native installer as the fallback at the end.

**You will need:** a terminal (Terminal on macOS, any shell on Linux, PowerShell on Windows), an internet connection, and a Claude account (see step 5). Supported systems: macOS 13+, Windows 10 1809+, Ubuntu 20.04+, Debian 10+, Alpine 3.19+; 4 GB RAM.

## Step 1: Check for Node.js and npm

```bash
node --version
npm --version
```

The npm package requires **Node.js 18 or later**. On an older Node, npm prints an `EBADENGINE` warning and still installs, but treat it as a sign to upgrade.

> **Check the npm version too.** If `npm --version` starts with `12`, read *Troubleshooting → npm 12* below **before** installing.

## Step 2: Install (or upgrade) Node.js if needed

Install the current **LTS** (long-term support) release. Pick your system:

### macOS

Easiest: download the **LTS** installer from <https://nodejs.org> and run it. Or use nvm (a Node version manager):

```bash
# 1. Get the current install command from https://github.com/nvm-sh/nvm (copy it from the README, it contains the latest version number)
# 2. Open a NEW terminal window, then:
nvm install --lts
nvm use --lts
```

### Linux

Same as macOS: use your distribution's instructions on <https://nodejs.org/en/download>, or nvm:

```bash
# After installing nvm from its README, in a new shell:
nvm install --lts
nvm use --lts
```

### Windows

Download the **LTS** installer from <https://nodejs.org>, or in PowerShell (winget package id not verified against Anthropic docs):

```powershell
winget install OpenJS.NodeJS.LTS
```

Close and re-open the terminal, then verify again:

```bash
node --version   # should print v18 or higher
npm --version
```

## Step 3: Install Claude Code

```bash
npm install -g @anthropic-ai/claude-code@latest
```

- `-g` installs it globally so the `claude` command works anywhere.
- To upgrade later run the same command. Avoid `npm update -g`: it respects the old version range and may not reach the newest release.
- **Never use `sudo npm install`.** Claude Code updates itself without `sudo`, so an install that needed it cannot auto-update.

## Step 4: Verify

```bash
claude --version
claude doctor
```

`claude --version` prints a version number. `claude doctor` checks your installation and lists fixes (for example, if auto-update cannot run).

## Step 5: Authenticate

```bash
cd your-project-folder
claude
```

Claude Code opens a browser to log in. You need **one** of:

- a claude.ai **Pro, Max, Ultra, Team or Enterprise** plan (the free claude.ai plan does *not* include Claude Code), or
- a **Claude Console** account, or
- a supported cloud provider (Amazon Bedrock, Google Cloud, Microsoft Foundry).

If the `ANTHROPIC_API_KEY` environment variable is set and you approve it when asked, the login prompt is skipped.

## Troubleshooting

### `claude: command not found` / `'claude' is not recognized`

The folder that holds `claude` is not on your **PATH**. Open a **new** terminal first. If it persists, run `npm config get prefix` and make sure `<prefix>/bin` (macOS/Linux) or `<prefix>` (Windows) is on your PATH. The official page [Troubleshoot installation](https://code.claude.com/docs/en/troubleshoot-install) has a "Verify your PATH" section per shell.

### `EACCES: permission denied`

npm cannot write to its global folder. **Do not run with `sudo`.** Two safe options:

```bash
# Option A (standard npm practice, not from the Claude docs): give npm a folder you own
mkdir -p ~/.npm-global
npm config set prefix ~/.npm-global
# then add ~/.npm-global/bin to PATH in ~/.zshrc or ~/.bashrc, open a new terminal, and re-run step 3
```

```bash
# Option B (Anthropic's recommended route): switch to the native installer (see below)
```

### npm 12: `Error: claude native binary not installed.`

npm 12 and later skip install scripts by default, so the postinstall step that puts the binary in place does not run. Either switch to the native installer, or allow the step:

```bash
npm --version                       # if 12.0.x, first: npm install -g npm@latest
npm config get allow-scripts        # note anything already listed; the next command REPLACES the value
npm config set "allow-scripts=@anthropic-ai/claude-code" --location=user
npm install -g @anthropic-ai/claude-code@latest
```

### Auto-update fails

Run `claude doctor` and follow its suggestions, or run `claude update` from your shell.

## The native installer (Anthropic's recommended method)

```bash
# macOS, Linux, WSL
curl -fsSL https://claude.ai/install.sh | bash
```

```powershell
# Windows PowerShell
irm https://claude.ai/install.ps1 | iex
```

```batch
:: Windows CMD
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
```

It needs no Node.js at all and updates itself. If you switch from npm, uninstall the old package: `npm uninstall -g @anthropic-ai/claude-code`.

## Your first session

```bash
cd my-project
claude
> /init
> explain the structure of this project
```

`/init` writes a starter `CLAUDE.md` (next page).
