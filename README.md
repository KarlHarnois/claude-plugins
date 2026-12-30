# Claude Plugins

My collection of coding assistant skills and hooks, published as a
[Claude Code plugin marketplace](https://code.claude.com/docs/en/plugin-marketplaces)
named `karl-plugins`. They are grouped by area into plugins under
`plugins/`, so a repository enables only the areas it needs.

| Plugin | Skills | Agents | Depends on |
| --- | --- | --- | --- |
| `clean-code` | `writing-clean-code` | none | none |
| `instructions` | none, only a hook that lints Markdown edits | none | none |
| `prs` | `creating-prs`, `describing-prs`, `reviewing-prs`, `refining-prs` | `reviewer` | none |
| `wikis` | `building-discovery-wikis` | `surface-crawler` | none |
| `roadmaps` | `running-roadmaps`, `presenting-decisions` | none | `prs` |
| `summaries` | `summarizing` | none | none |

## Installation on your own machine

```sh
make install
```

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
and [Nix](https://nixos.org/download).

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
