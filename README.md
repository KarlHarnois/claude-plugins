# Claude Plugins

My collection of coding assistant skills and hooks, published as a
[Claude Code plugin marketplace](https://code.claude.com/docs/en/plugin-marketplaces)
named `karl-plugins`. They are grouped by area into plugins under
`plugins/`, so a repository enables only the areas it needs.

| Plugin | Skills | Agents | Depends on |
| --- | --- | --- | --- |
| `clean-code` | `writing-clean-code` | none | none |
| `instructions` | none, only a hook that lints Markdown edits | none | none |
| `prs` | the four PR skills listed below | `reviewer` | none |
| `wikis` | `building-discovery-wikis` | `surface-crawler` | none |
| `roadmaps` | `running-roadmaps`, `presenting-decisions` | none | `prs` |
| `summaries` | `summarizing` | none | none |

The `prs` plugin ships these skills:

- `creating-prs`
- `describing-prs`
- `reviewing-prs`
- `refining-prs`

Claude Code installs a plugin's dependencies with the plugin. It prefixes
every skill and agent with its plugin name. The `reviewing-prs` skill runs as
`/prs:reviewing-prs`, and the reviewer agent is `prs:reviewer`.

## Add skills to a repository

**Commit this to the repository's `.claude/settings.json`.** List only the
plugins the repository needs under `enabledPlugins`:

```json
{
  "extraKnownMarketplaces": {
    "karl-plugins": {
      "source": { "source": "github", "repo": "KarlHarnois/claude-plugins" }
    }
  },
  "enabledPlugins": {
    "clean-code@karl-plugins": true
  }
}
```

When a contributor trusts the repository folder, Claude Code prompts them to
add the marketplace and install the listed plugins.

## Versions

Each plugin sets `version` in its `.claude-plugin/plugin.json`. Users stay on
that version until the string changes. A change to a plugin reaches users only
after its version is bumped.

To release a plugin:

1. Bump `version` in the plugin's `.claude-plugin/plugin.json`, following
   semver.
2. Merge the change to `master`.
3. From the plugin's directory on `master`, run `claude plugin tag --push`.
   The command creates and pushes a tag such as
   `clean-code--v1.1.0`. Dependency version ranges resolve against
   these tags. If the command refuses, fix the problem it reports and run it
   again.

## Installation on your own machine

```sh
make install
```

This registers this checkout as the `karl-plugins` marketplace and installs
every plugin at user scope. Claude Code reads the plugins from this checkout,
so edits take effect at the next session start or after `/reload-plugins`.

**To install into a separate config directory, set `CLAUDE_HOME`:**

```sh
make install CLAUDE_HOME=~/.claude-work
```

**To remove the marketplace and its plugins, run:**

```sh
make uninstall
```

`make status` lists the installed plugins.

## Requirements

`make install` needs the [`claude` CLI](https://code.claude.com/docs/en/setup)
and [Nix](https://nixos.org/download). The `instructions` plugin needs Nix
however you install it, and its first run builds the linter. After Claude edits a Markdown file, the `instructions` hook lints the changed
lines with [Vale](https://vale.sh) and sends each alert back to Claude. The
flake in `plugins/instructions/` pins the Vale build, so every machine runs the
same version. Apple Silicon Macs work. Intel Macs do not, since
nixpkgs-unstable dropped them.

Without nix, `make install` stops with `nix not found, see README` before it
installs anything. If the linter cannot run later, the hook shows you the
reason and Claude carries on.

## Testing

```sh
make test
```

This runs two suites, and each has its own target:

- `make test-node` runs every `*.test.mjs` under `plugins/` and `tests/` with
  `node --test`, so it needs [Node](https://nodejs.org) and nix.
- `make test-instructions` lints the fixtures in
  `tests/instructions/fixtures/`, so it needs nix. It diffs the alerts
  against each `.expected` file. The fixtures include lists and tables, which
  Vale skipped before 3.17. After every `nix flake update`, run
  `make test-instructions`.

`make validate` runs `claude plugin validate --strict` on the marketplace and
on every plugin.
