#!/usr/bin/env bash
# Publishes the installers of VelloScript Studio without making a new GitHub release.
#   publish-release.sh VERSION NOTES_FILE COMMIT FILES...
#
# Zenodo gives a DOI to each release that is published in this repository, for good, and those are meant for VelloScript, the
# language. It does nothing when a release that exists is edited. So there are two releases of Studio, always the same ones:
#   studio-vX.Y.Z   its tag changes to the new version. The installed apps look for the newest studio-v to tell about updates
#   studio-latest   for fixed download links
set -euo pipefail
V=$1 NOTES=$2 COMMIT=$3; shift 3
REPO=${GITHUB_REPOSITORY:-iagolirapasssos/velo-lang}

# the newest studio-v: its id and its tag
read -r ID TAG < <(gh api "repos/$REPO/releases?per_page=100" --jq '[.[] | select((.tag_name | test("^studio-v[0-9]+[.][0-9]+[.][0-9]+$")) and (.draft | not))]
  | sort_by(.tag_name[8:] | split(".") | map(tonumber)) | last // empty | "\(.id) \(.tag_name)"') || true
if [ -z "${ID:-}" ]; then echo "There is no studio-v release to update" >&2; exit 1; fi
echo "$TAG becomes studio-v$V"

# the files come first: the apps only hear about the version when everything is in place
gh release upload "$TAG" "$@" --clobber
if [ "$TAG" != "studio-v$V" ]; then
  # the tag may be there already, when this runs a second time
  gh api "repos/$REPO/git/ref/tags/studio-v$V" --silent 2>/dev/null || gh api "repos/$REPO/git/refs" -f ref="refs/tags/studio-v$V" -f sha="$COMMIT" --silent
fi
gh api -X PATCH "repos/$REPO/releases/$ID" -f tag_name="studio-v$V" -f name="VelloScript Studio $V" -F body=@"$NOTES" -f make_latest=false --silent

gh release upload studio-latest "$@" --clobber
gh release edit studio-latest --title "VelloScript Studio (latest: $V)" --notes-file "$NOTES"
