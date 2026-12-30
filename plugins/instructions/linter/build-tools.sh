#!/bin/sh
set -eu

EXIT_NIX_MISSING=3
EXIT_BUILD_FAILED=5

fail() {
  echo "instructions lint: $2" >&2
  exit "$1"
}

LINTER_DIR=$(cd "${0%/*}" && pwd -P)
PLUGIN_ROOT=${LINTER_DIR%/*}
TOOLS_LINK=$PLUGIN_ROOT/.vale-gcroot

command -v nix >/dev/null 2>&1 || fail "$EXIT_NIX_MISSING" "nix is not installed, see https://nixos.org/download"
build_log=$(nix --extra-experimental-features 'nix-command flakes' --option warn-dirty false \
  build --out-link "$TOOLS_LINK" --quiet "$PLUGIN_ROOT#lint-tools" 2>&1) ||
  fail "$EXIT_BUILD_FAILED" "nix could not build the lint tools from $PLUGIN_ROOT/flake.nix: $build_log"
echo "$TOOLS_LINK"
