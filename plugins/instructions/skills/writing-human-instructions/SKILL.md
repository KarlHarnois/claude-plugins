---
name: writing-human-instructions
description: "Use before writing, editing, or reviewing a README, a runbook, or a how-to guide for people."
allowed-tools: Bash(${CLAUDE_SKILL_DIR}/scripts/lint.sh *)
---

After each edit, run `${CLAUDE_SKILL_DIR}/scripts/lint.sh <absolute path>`. In the text you changed, fix each `error` and judge the other alerts.
