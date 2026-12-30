#!/bin/sh
set -eu

EXIT_SHOW_ALERTS_TO_MODEL=2
EXIT_SHOW_ERROR_TO_USER=1
LINTER_RAN_WITH_ALERTS=1

mentions_markdown() {
  case $1 in
    *.md\"* | *.markdown\"*) return 0 ;;
    *) return 1 ;;
  esac
}

is_markdown() {
  case $1 in
    *.md | *.markdown) return 0 ;;
    *) return 1 ;;
  esac
}

query_payload() {
  printf '%s' "$PAYLOAD" | "$JQ" -r "$@"
}

lint_file() {
  status=0
  "$LINTER_DIR/lint.sh" "$1" || status=$?
  [ "$status" -le "$LINTER_RAN_WITH_ALERTS" ] || exit "$EXIT_SHOW_ERROR_TO_USER"
}

keep_changed_lines() {
  changed_lines=$(query_payload -f "$HOOKS_DIR/changed-lines.jq")
  LINTED_FILE=$1 CHANGED_LINES=$changed_lines awk '
    BEGIN {
      count = split(ENVIRON["CHANGED_LINES"], numbers, "\n")
      for (i = 1; i <= count; i++) changed[numbers[i]] = 1
      prefix_length = length(ENVIRON["LINTED_FILE"]) + 1
    }
    {
      split(substr($0, prefix_length + 1), fields, ":")
      if (fields[1] in changed) print
    }
  '
}

PAYLOAD=$(cat)
mentions_markdown "$PAYLOAD" || exit 0

HOOKS_DIR=$(cd "${0%/*}" && pwd -P)
LINTER_DIR=$HOOKS_DIR/../linter
TOOLS=$("$LINTER_DIR/build-tools.sh") || exit "$EXIT_SHOW_ERROR_TO_USER"
JQ=$TOOLS/bin/jq

FILE=$(query_payload '.tool_input.file_path')
is_markdown "$FILE" || exit 0

ALERTS=$(lint_file "$FILE")
NEW_ALERTS=$(printf '%s\n' "$ALERTS" | keep_changed_lines "$FILE")
[ -n "$NEW_ALERTS" ] || exit 0

printf '%s\n' "$NEW_ALERTS" "Fix each alert, except in text that must stay verbatim." >&2
exit "$EXIT_SHOW_ALERTS_TO_MODEL"
