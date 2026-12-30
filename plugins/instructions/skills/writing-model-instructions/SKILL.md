---
name: writing-model-instructions
description: "Use before writing, editing, or reviewing text that a model follows: CLAUDE.md, AGENTS.md, skills, agent definitions, slash commands, and prompts."
allowed-tools: Bash(${CLAUDE_SKILL_DIR}/scripts/lint.sh *)
---

- Leave out what the model would do unprompted.
- If a rule's reason is not obvious, give it.
- If a model misjudged one input, restate the rule that allowed it. Do not add a special case.
- Unless it is a fork, a subagent sees only its prompt, agent definition, preloaded skills, CLAUDE.md, and what it opens. Repeat only the rules it would miss.

After each edit, run `${CLAUDE_SKILL_DIR}/scripts/lint.sh <absolute path>`. In the text you changed, fix each `error` and judge the other alerts.
