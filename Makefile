.PHONY: all install uninstall status reinstall test test-node test-instructions validate lint-tools

all: install

REPO_ROOT := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))
CLAUDE_HOME := $(HOME)/.claude
CLAUDE := CLAUDE_CONFIG_DIR="$(CLAUDE_HOME)" claude

MARKETPLACE := karl-skills
PLUGINS_SOURCE := $(REPO_ROOT)plugins
PLUGINS := $(shell find "$(PLUGINS_SOURCE)" -mindepth 1 -maxdepth 1 -type d -exec basename {} \;)

TESTS := $(shell find "$(PLUGINS_SOURCE)" "$(REPO_ROOT)tests" -name '*.test.mjs')

INSTRUCTIONS_PLUGIN := $(PLUGINS_SOURCE)/instructions
VALE_GC_ROOT := $(INSTRUCTIONS_PLUGIN)/.vale-gcroot
BUILD_LINT_TOOLS := $(INSTRUCTIONS_PLUGIN)/linter/build-tools.sh
INSTRUCTIONS_LINT := $(INSTRUCTIONS_PLUGIN)/linter/lint.sh
INSTRUCTIONS_FIXTURES := tests/instructions/fixtures

define expect_lint_exit
@$(2) >/dev/null 2>&1; status=$$?; \
[ $$status -eq $(1) ] || { echo "lint.sh exited $$status, expected $(1): $(3)"; exit 1; }
endef

install: lint-tools
	@$(CLAUDE) plugin marketplace add "$(REPO_ROOT)"
	@for plugin in $(PLUGINS); do \
		$(CLAUDE) plugin install "$$plugin@$(MARKETPLACE)" || exit 1; \
	done

uninstall:
	@$(CLAUDE) plugin marketplace remove $(MARKETPLACE)
	@rm -f "$(VALE_GC_ROOT)"

status:
	@$(CLAUDE) plugin list

reinstall: uninstall install

validate:
	claude plugin validate --strict "$(REPO_ROOT)"
	@for plugin in $(PLUGINS); do \
		claude plugin validate --strict "$(PLUGINS_SOURCE)/$$plugin" || exit 1; \
	done

lint-tools:
	@command -v nix >/dev/null || { echo "nix not found, see README"; exit 1; }
	@"$(BUILD_LINT_TOOLS)" >/dev/null

test: test-node test-instructions

test-node: lint-tools
	node --test $(TESTS)

test-instructions: lint-tools
	@cd "$(REPO_ROOT)" && failed=0; \
	for fixture in $(INSTRUCTIONS_FIXTURES)/*.md $(INSTRUCTIONS_FIXTURES)/*.markdown; do \
		$(INSTRUCTIONS_LINT) "$$fixture" | diff -u "$${fixture%.*}.expected" - || failed=1; \
	done; \
	exit $$failed
	$(call expect_lint_exit,2,$(INSTRUCTIONS_LINT) $(REPO_ROOT)$(INSTRUCTIONS_FIXTURES)/invalid/FrontMatter.md,invalid front matter)
	$(call expect_lint_exit,4,$(INSTRUCTIONS_LINT) $(REPO_ROOT)$(INSTRUCTIONS_FIXTURES)/Missing.md,missing file)
	$(call expect_lint_exit,3,env PATH=/nonexistent /bin/sh $(BUILD_LINT_TOOLS),nix not on PATH)
	$(call expect_lint_exit,5,env PATH="$(REPO_ROOT)$(INSTRUCTIONS_FIXTURES)/bin:$$PATH" $(INSTRUCTIONS_LINT) $(REPO_ROOT)$(INSTRUCTIONS_FIXTURES)/Scopes.md,nix build fails)
	@echo "instructions lint fixtures pass"
