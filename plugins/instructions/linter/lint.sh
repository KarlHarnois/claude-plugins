#!/bin/sh
set -eu

EXIT_FILE_MISSING=4
VALE_FOUND_ALERTS=1

fail() {
  echo "instructions lint: $2" >&2
  exit "$1"
}

require_files() {
  [ "$#" -gt 0 ] || fail "$EXIT_FILE_MISSING" "usage: lint.sh <file>..."
  for file in "$@"; do
    [ -f "$file" ] || fail "$EXIT_FILE_MISSING" "no such file: $file"
  done
}

prepare_copies() {
  count=0
  for file in "$@"; do
    count=$((count + 1))
    awk -v work_dir="$WORK_DIR" -v id="$count" -v source="$file" \
      -v map="$WORK_DIR/map.$count" -f "$LINTER_DIR/prepare.awk" "$file"
    cat "$WORK_DIR/map.$count" >>"$WORK_DIR/map"
  done
}

run_vale_on_copies() {
  set --
  while IFS="$TAB" read -r copy _; do
    set -- "$@" "$copy"
  done <"$WORK_DIR/map"
  set +e
  "$TOOLS/bin/vale" --no-global \
    --config="$LINTER_DIR/vale/vale.ini" \
    --output="$LINTER_DIR/vale/alerts.tmpl" \
    "$@" >"$WORK_DIR/alerts" 2>"$WORK_DIR/errors"
  vale_status=$?
  set -e
  awk -f "$LINTER_DIR/remap.awk" "$WORK_DIR/map" "$WORK_DIR/alerts" | sort -s -t: -k1,1 -k2,2n -k3,3n
  awk -f "$LINTER_DIR/remap.awk" "$WORK_DIR/map" "$WORK_DIR/errors" >&2
  [ "$vale_status" -le "$VALE_FOUND_ALERTS" ] || return "$vale_status"
}

LINTER_DIR=$(cd "${0%/*}" && pwd -P)
TAB=$(printf '\t')

require_files "$@"
TOOLS=${LINT_TOOLS:-$("$LINTER_DIR/build-tools.sh")}

WORK_DIR=$(mktemp -d)
trap 'rm -rf "$WORK_DIR"' EXIT
prepare_copies "$@"
run_vale_on_copies
