---
name: writing-human-instructions
description: "Use before writing, editing, or reviewing a README, a runbook, or a how-to guide for people."
allowed-tools: Bash(${CLAUDE_SKILL_DIR}/scripts/lint.sh *)
---

A README covers what the project does, how to install and start it, and a summary of each interface. Leave out what `--help`, error messages, or config comments already say.

After each edit, run `${CLAUDE_SKILL_DIR}/scripts/lint.sh <absolute path>`. In the text you changed, fix each `error` and judge the other alerts.
