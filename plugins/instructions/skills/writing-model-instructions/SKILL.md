---
name: writing-model-instructions
description: "Use before writing, editing, or reviewing text that a model follows: CLAUDE.md, AGENTS.md, SKILL.md and its reference files, agent definitions, slash commands, and prompts. For READMEs, runbooks, and guides for people, use instructions:writing-human-instructions."
allowed-tools: Bash(${CLAUDE_SKILL_DIR}/scripts/lint.sh *)
---

# Writing Model Instructions

Write for a capable model. Leave out what it would do unprompted. If a rule's reason is not obvious, give the reason, so the model can judge cases the rule does not name.

- **Fix the rule, not the case.** If a model misjudged one input, restate the rule that allowed the mistake. A special case for that input breaks on the next one.
- **Know what the reader loads.** A fork inherits the whole conversation. Any other subagent sees only its prompt, its agent definition, the skills that definition lists, the CLAUDE.md files, and what it opens itself. An agent definition with `omitClaudeMd: true` drops the CLAUDE.md files. Repeat a rule for a subagent only if the rule would not reach it otherwise.
- **Cut first what loads most.** CLAUDE.md files and every skill and agent description load in every session. A skill body loads only on use.

After each edit, run `${CLAUDE_SKILL_DIR}/scripts/lint.sh <absolute path>`. In the text you changed, fix each `error`, and treat each `warning` or `suggestion` as a question. Leave text that must stay verbatim.
