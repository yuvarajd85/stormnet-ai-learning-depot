export type FlowNode = { id: string; label: string; x: number; y: number; what: string; where: string; when: string }
export type Flow = { nodes: FlowNode[]; edges: [string, string, string?][] }

const n = (id: string, label: string, x: number, y: number, what: string, where: string, when: string): FlowNode => ({ id, label, x, y, what, where, when })

export const flows: Record<string, Flow> = {
  loop: {
    nodes: [
      n('prompt', 'Your prompt', 0, 80, 'The goal you type, plus any @file references.', 'Typed at the claude prompt.', 'Start of every turn.'),
      n('ctx', 'Context', 200, 80, 'Everything the model sees: prompt, CLAUDE.md, rules, memory, skill and agent descriptions.', 'CLAUDE.md, .claude/rules/, ~/.claude/projects/.../memory/', 'Assembled each turn; some files load on demand.'),
      n('model', 'Model decides', 400, 80, 'Answers, or asks to call a tool.', 'Chosen with /model and /effort.', 'Each step of the loop.'),
      n('pre', 'PreToolUse hook + permissions', 600, 0, 'Your hooks can block; permission rules allow, ask or deny.', 'settings.json → hooks and permissions', 'Before every tool call.'),
      n('tool', 'Tool runs', 800, 80, 'Read, Edit, Bash, MCP tools, subagents.', 'Built in, or from .mcp.json and plugins.', 'After the guard rails pass.'),
      n('post', 'PostToolUse hook', 600, 160, 'Your code reacts to the result, e.g. formatter or check.', 'settings.json → hooks', 'After a tool succeeds.'),
      n('stop', 'Stop', 400, 200, 'Claude finishes. A Stop hook (or /goal) can force another turn.', 'settings.json → hooks, or /goal', 'When the model has no more tool calls.'),
    ],
    edges: [['prompt', 'ctx'], ['ctx', 'model'], ['model', 'pre', 'tool call'], ['pre', 'tool'], ['tool', 'post'], ['post', 'model', 'result'], ['model', 'stop', 'done']],
  },
  files: {
    nodes: [
      n('user', '~/.claude/CLAUDE.md', 0, 0, 'Your personal instructions for every project.', '~/.claude/CLAUDE.md', 'Session start.'),
      n('proj', 'CLAUDE.md', 0, 90, 'Team instructions. Root or .claude/ (one is enough).', './CLAUDE.md or ./.claude/CLAUDE.md', 'Session start. Commit it.'),
      n('local', 'CLAUDE.local.md', 0, 180, 'Your private project notes.', './CLAUDE.local.md (gitignore it)', 'Session start.'),
      n('agents', 'AGENTS.md', 0, 270, 'Cross-tool instructions. Read only if no CLAUDE.md applies, unless imported.', './AGENTS.md, needs v2.1.277+', 'Session start, per the rule table.'),
      n('rules', '.claude/rules/*.md', 0, 360, 'Topic files. paths: front matter limits them to matching files.', '.claude/rules/', 'Session start, or when a matching file is used.'),
      n('sub', 'src/CLAUDE.md', 0, 450, 'Instructions for one part of the codebase.', 'any subdirectory', 'When Claude works with files there.'),
      n('claude', 'Claude’s context', 320, 220, 'All loaded instruction files are combined in context.', 'in memory only', 'Every turn.'),
    ],
    edges: [['user', 'claude'], ['proj', 'claude'], ['local', 'claude'], ['agents', 'claude', 'if no CLAUDE.md'], ['rules', 'claude'], ['sub', 'claude', 'on demand']],
  },
  precedence: {
    nodes: [
      n('m', '1 Managed', 0, 0, 'Deployed by your organization. Cannot be overridden (a few security keys let stricter lower values win).', 'managed-settings.json / MDM / server-managed', 'Always.'),
      n('c', '2 Command line', 0, 80, 'JSON or file passed with --settings.', 'claude --settings ...', 'That session only.'),
      n('l', '3 Project local', 0, 160, 'Your personal overrides for this project.', '.claude/settings.local.json', 'This project, gitignored.'),
      n('p', '4 Shared project', 0, 240, 'Team settings, committed.', '.claude/settings.json', 'Everyone in the project.'),
      n('u', '5 User', 0, 320, 'Your settings for every project.', '~/.claude/settings.json', 'All projects on this machine.'),
    ],
    edges: [['m', 'c', 'overrides'], ['c', 'l', 'overrides'], ['l', 'p', 'overrides'], ['p', 'u', 'overrides']],
  },
  hooks: {
    nodes: [
      n('ss', 'SessionStart', 0, 0, 'Session begins or resumes.', 'matcher: startup, resume, clear, compact, fork', 'Once per session.'),
      n('ups', 'UserPromptSubmit', 220, 0, 'Prompt submitted, before Claude processes it.', 'no matcher', 'Every turn.'),
      n('pre', 'PreToolUse', 440, 0, 'Before a tool runs. Exit 2 or a deny decision blocks it.', 'matcher: tool name', 'Every tool call.'),
      n('perm', 'PermissionRequest', 440, 90, 'A call needs a permission decision.', 'matcher: tool name', 'When a prompt would be shown.'),
      n('post', 'PostToolUse', 660, 0, 'After a tool succeeds (formatters, checks).', 'matcher: tool name', 'Every successful tool call.'),
      n('fail', 'PostToolUseFailure', 660, 90, 'After a tool fails.', 'matcher: tool name', 'On failure.'),
      n('sub', 'SubagentStart / Stop', 440, 180, 'A subagent spawns or finishes.', 'matcher: agent type', 'Around subagent runs.'),
      n('stop', 'Stop', 880, 0, 'Claude finishes responding. Can block to keep going.', 'no matcher', 'End of each turn.'),
      n('end', 'SessionEnd', 1100, 0, 'Session terminates.', 'matcher: reason', 'Once per session.'),
    ],
    edges: [['ss', 'ups'], ['ups', 'pre'], ['pre', 'post', 'ok'], ['pre', 'perm'], ['post', 'stop'], ['pre', 'fail', 'error'], ['pre', 'sub'], ['stop', 'end']],
  },
  plugin: {
    nodes: [
      n('root', 'my-plugin/', 0, 130, 'The plugin root directory.', 'anywhere; load with --plugin-dir or install from a marketplace', 'Enabled in every session once installed.'),
      n('man', '.claude-plugin/plugin.json', 260, 0, 'Manifest: name (required), description, version, author.', '.claude-plugin/plugin.json', 'Read when the plugin loads.'),
      n('sk', 'skills/<name>/SKILL.md', 260, 80, 'Skills, run as /plugin-name:skill-name.', 'skills/', 'Description at start; body on use.'),
      n('ag', 'agents/*.md', 260, 160, 'Subagent definitions.', 'agents/', 'On delegation.'),
      n('hk', 'hooks/hooks.json', 260, 240, 'Hooks active while the plugin is enabled.', 'hooks/hooks.json', 'At their events.'),
      n('mcp', '.mcp.json', 260, 320, 'MCP servers started with the plugin.', '.mcp.json at plugin root', 'While enabled.'),
    ],
    edges: [['root', 'man'], ['root', 'sk'], ['root', 'ag'], ['root', 'hk'], ['root', 'mcp']],
  },
  marketplace: {
    nodes: [
      n('plug', 'plugins/my-first-plugin/', 0, 0, 'A plugin directory (may hold skills, agents, hooks, MCP).', 'inside the marketplace repo, or its own repo', 'Fetched at install.'),
      n('mj', '.claude-plugin/marketplace.json', 260, 0, 'The catalog: name, owner, plugins[] with name and source.', 'marketplace root', 'Read when a user adds the marketplace.'),
      n('git', 'Git host', 520, 0, 'GitHub, GitLab, any git URL, or a hosted marketplace.json.', 'push the marketplace directory', 'Before sharing.'),
      n('add', '/plugin marketplace add', 780, 0, 'Registers the catalog on a user’s machine.', 'user terminal', 'Once per user (or via extraKnownMarketplaces).'),
      n('inst', 'plugin install name@market', 1040, 0, 'Installs and enables the plugin.', 'user terminal or /plugin', 'After adding.'),
    ],
    edges: [['plug', 'mj', 'listed by'], ['mj', 'git', 'push'], ['git', 'add'], ['add', 'inst']],
  },
  project: {
    nodes: [
      n('r', 'orders-api/', 0, 220, 'The project root.', 'your repo', 'cwd of the session.'),
      n('cm', 'CLAUDE.md', 280, 0, 'Shared instructions (imports AGENTS.md).', 'project root; commit', 'Session start.'),
      n('cl', 'CLAUDE.local.md', 280, 60, 'Personal notes.', 'project root; gitignored', 'Session start.'),
      n('am', 'AGENTS.md', 280, 120, 'Cross-tool instructions.', 'project root', 'Via the @AGENTS.md import.'),
      n('mj', '.mcp.json', 280, 180, 'Project MCP servers.', 'project root; commit', 'Session start; asks approval.'),
      n('wi', '.worktreeinclude', 280, 240, 'Ignored files to copy into new worktrees.', 'project root', 'When a worktree is created.'),
      n('st', '.claude/settings.json', 280, 300, 'Permissions, hooks, plugins.', '.claude/; commit', 'Session start.'),
      n('sl', '.claude/settings.local.json', 280, 360, 'Your personal permissions.', '.claude/; gitignored', 'Session start.'),
      n('ru', '.claude/rules/', 280, 420, 'testing.md (always), api.md (paths: src/api/**).', '.claude/rules/', 'Start, or on matching files.'),
      n('sk', '.claude/skills/code-review/', 280, 480, 'SKILL.md workflow.', '.claude/skills/', 'Description at start; body on use.'),
      n('ag', '.claude/agents/code-reviewer.md', 280, 540, 'Subagent with its own context.', '.claude/agents/', 'On delegation.'),
      n('hk', '.claude/hooks/format.sh', 280, 600, 'Script run by the PostToolUse hook.', '.claude/hooks/ (referenced from settings.json)', 'After Edit/Write.'),
      n('sub', 'src/api/CLAUDE.md', 280, 660, 'Subdirectory instructions.', 'src/api/', 'When working in src/api/.'),
      n('mem', '~/.claude/projects/…/memory/', 600, 420, 'Auto memory, local only.', 'home directory', 'First 200 lines / 25 KB of MEMORY.md at start.'),
    ],
    edges: [['r', 'cm'], ['r', 'cl'], ['r', 'am'], ['r', 'mj'], ['r', 'wi'], ['r', 'st'], ['r', 'sl'], ['r', 'ru'], ['r', 'sk'], ['r', 'ag'], ['st', 'hk', 'runs'], ['r', 'sub']],
  },
}
