---
name: writing-human-instructions
description: "Use before writing, editing, or reviewing a README, a runbook, or a guide that tells a person how to do a task. For text that a model follows, such as CLAUDE.md or SKILL.md, use instructions:writing-model-instructions."
allowed-tools: Bash(${CLAUDE_SKILL_DIR}/scripts/lint.sh *)
---

# Writing Human Instructions

- **Keep a README an overview:** what the project does, how to install and start it, and a summary of each interface. Leave out what `--help`, an error message, or a config comment already tells the reader.
- **Do not invent an owner or a contact.** Name one only if the repository does. The reader of a personal repository is its owner.

After each edit, run `${CLAUDE_SKILL_DIR}/scripts/lint.sh <absolute path>`. In the text you changed, fix each `error`, and treat each `warning` or `suggestion` as a question. Leave text that must stay verbatim.
