#!/usr/bin/env bash
# Ships the current commit to the people who have the app, platform by platform: an over-the-air update when a
# store build with the same native fingerprint exists, or else a new store build submitted with the `production`
# submit profile (TestFlight and the Play closed test).
#
#   scripts/release-app.sh            ships
#   DRY_RUN=1 scripts/release-app.sh  only says what it would do
#
# A new fingerprint also needs a new "version" in app.json. Builds of one version share a runtime, so later updates
# would reach the old store build too, and App Store Connect refuses new builds for a version it already released.
set -euo pipefail

cd "$(dirname "$0")/.."

eas() { bunx eas-cli@latest "$@"; }

# Prints the value at PATH (`hash`, `0.id`) of the JSON on stdin. EAS prints notices before the JSON.
json() {
  node -e '
    let text = "";
    process.stdin.on("data", (chunk) => (text += chunk)).on("end", () => {
      const start = text.search(/^[[{]/m);
      if (start < 0) process.exit(1);
      const value = process.argv[1].split(".").reduce((node, key) => node?.[key], JSON.parse(text.slice(start)));
      process.stdout.write(value == null ? "" : String(value));
    });
  ' "$1"
}

# " ios android" → all, " ios" → ios.
target() {
  case "$1" in
    " ios android") echo all ;;
    *) echo "${1# }" ;;
  esac
}

version="$(node -p 'require("./app.json").expo.version')"
message="$(printf '%s\n' "${MESSAGE:-$(git log -1 --format=%s)}" | head -n 1 | cut -c 1-100) ($(git rev-parse --short HEAD))"

# Updates get the same public variables as the production store builds.
while IFS= read -r variable; do
  export "${variable?}"
done < <(node -e '
  const { build } = require("./eas.json");
  for (const [key, value] of Object.entries({ ...build.base?.env, ...build.production?.env })) console.log(`${key}=${value}`);
')
export EXPO_NO_DOTENV=1

updates=""
builds=""
for platform in ios android; do
  hash="$(eas fingerprint:generate --platform "$platform" --environment production --json --non-interactive | json hash)"
  build="$(eas build:list --platform "$platform" --build-profile production --status finished \
    --fingerprint-hash "$hash" --limit 1 --json --non-interactive | json 0.id)"
  if [ -n "$build" ]; then
    echo "$platform: store build $build has fingerprint ${hash:0:12}, so this ships as an update."
    updates="$updates $platform"
    continue
  fi
  released="$(eas build:list --platform "$platform" --build-profile production --status finished \
    --app-version "$version" --limit 1 --json --non-interactive | json 0.id)"
  if [ -n "$released" ]; then
    echo "::error::$platform: the native code changed (fingerprint ${hash:0:12}), but version $version already has store build $released. Raise \"version\" in app.json and merge again." >&2
    exit 1
  fi
  echo "$platform: no store build has fingerprint ${hash:0:12}, so this ships as a new $version build."
  builds="$builds $platform"
done

if [ -n "${DRY_RUN:-}" ]; then
  echo "Dry run. Update:${updates:- none}. Build and submit:${builds:- none}."
  exit 0
fi
if [ -n "$updates" ]; then
  eas update --channel production --environment production --platform "$(target "$updates")" \
    --message "$message" --non-interactive
fi
if [ -n "$builds" ]; then
  eas build --platform "$(target "$builds")" --profile production --auto-submit --wait \
    --message "$message" --non-interactive
fi
