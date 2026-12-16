#!/usr/bin/env bash
#
# Applies the shared repository settings to a GitHub repository.
#
#   bin/setup-repo.sh [--priority-labels] OWNER/REPO [product-dir]
#
# Needs Node.js and the GitHub CLI (`gh`), signed in as an admin of the repository.
# Safe to run again: settings are updated, not duplicated.
#
# With a product-dir that has a .brand-kit.json, it also sets the About
# description, website and topics from it.
#
# The "Protect main" ruleset requires the checks that CI has reported on the
# latest commit of the default branch, so run this again after the first
# green CI run.
#
# It doesn't touch secrets; the platform tools list the ones they need.
#
# --priority-labels also adds the P0 to P3 labels from labels-priority.json.
#
# Private repositories on GitHub's Free plan don't get rulesets, secret
# scanning, CodeQL or private vulnerability reporting; those steps are
# skipped with a note.
#

set -euo pipefail

PRIORITY_LABELS=false
ARGS=()
for arg in "$@"; do
	case "$arg" in
		--priority-labels) PRIORITY_LABELS=true ;;
		*) ARGS+=("$arg") ;;
	esac
done
REPO="${ARGS[0]:-}"
PRODUCT_DIR="${ARGS[1]:-}"
if [[ -z "$REPO" || "$REPO" != */* ]]; then
	echo "Usage: $0 [--priority-labels] OWNER/REPO [product-dir]" >&2
	exit 1
fi

API="repos/$REPO"
KIT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
step() { printf '\n➤ %s\n' "$1"; }
PRIVATE=$(gh api "$API" --jq .private)

if [[ -n "$PRODUCT_DIR" && -f "$PRODUCT_DIR/.brand-kit.json" ]]; then
	step "About: description, website and topics from .brand-kit.json"
	node -e '
const c = require(require("path").resolve(process.argv[1], ".brand-kit.json"));
const about = { description: c.description };
if (c.homepage) about.homepage = c.homepage;
console.log(JSON.stringify(about));
' "$PRODUCT_DIR" | gh api -X PATCH "$API" --silent --input -
	node -e '
const c = require(require("path").resolve(process.argv[1], ".brand-kit.json"));
console.log(JSON.stringify({ names: c.topics || [] }));
' "$PRODUCT_DIR" | gh api -X PUT "$API/topics" --silent --input -
fi

add_labels() {
	node -e '
for (const l of require(process.argv[1])) console.log([l.name, l.color, l.description].join("\t"));
' "$1" | while IFS=$'\t' read -r name color description; do
		gh label create "$name" --repo "$REPO" --color "$color" --description "$description" --force >/dev/null
	done
}

step "Labels: create or update the standard set (other labels are kept)"
add_labels "$KIT_DIR/labels.json"
if [[ "$PRIORITY_LABELS" == true ]]; then
	add_labels "$KIT_DIR/labels-priority.json"
	echo "  Added the priority labels."
fi

step "Merge settings: squash only, PR title as the commit subject, delete branches on merge"
gh api -X PATCH "$API" --silent \
	-F allow_squash_merge=true -F allow_merge_commit=false -F allow_rebase_merge=false \
	-f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=BLANK \
	-F delete_branch_on_merge=true -F allow_update_branch=true \
	-F has_wiki=false -F has_projects=false

step "Security: secret scanning, push protection, Dependabot security updates"
if ! gh api -X PATCH "$API" --silent --input - 2>/dev/null <<'EOF'
{"security_and_analysis":{"secret_scanning":{"status":"enabled"},"secret_scanning_push_protection":{"status":"enabled"}}}
EOF
then
	echo "  Skipped secret scanning: private repositories need a paid plan for it."
fi
gh api -X PUT "$API/vulnerability-alerts" --silent
gh api -X PUT "$API/automated-security-fixes" --silent

step "Private vulnerability reporting"
if [[ "$PRIVATE" == true ]]; then
	echo "  Skipped: only public repositories have it. Set \"private\": true in .brand-kit.json so SECURITY.md asks for reports by email."
else
	gh api -X PUT "$API/private-vulnerability-reporting" --silent
fi

step "Code scanning (CodeQL default setup)"
gh api -X PATCH "$API/code-scanning/default-setup" --silent -f state=configured 2>/dev/null \
	|| echo "  Couldn't enable CodeQL default setup (it needs a supported language such as JavaScript, and a paid plan for private repositories); skipped."

# Upserts a ruleset by name.
upsert_ruleset() {
	local name="$1" body="$2" id
	if ! id=$(gh api "$API/rulesets" --jq ".[] | select(.name == \"$name\") | .id" 2>/dev/null); then
		echo "  Skipped ruleset \"$name\": private repositories need a paid plan for it."
		return
	fi
	if [[ -n "$id" ]]; then
		gh api -X PUT "$API/rulesets/$id" --silent --input - <<<"$body"
		echo "  Updated ruleset \"$name\"."
	else
		gh api -X POST "$API/rulesets" --silent --input - <<<"$body"
		echo "  Created ruleset \"$name\"."
	fi
}

step "Ruleset: protect the default branch"
DEFAULT_BRANCH=$(gh api "$API" --jq .default_branch)
SHA=$(gh api "$API/commits/$DEFAULT_BRANCH" --jq .sha)
# Required checks: every check CI (GitHub Actions) reported on the latest commit,
# except skipped jobs, Dependabot's update runs, the Playground preview, CodeQL's
# own checks, config readers, deploys, publish jobs and GitHub Pages builds.
CHECKS=$(gh api "$API/commits/$SHA/check-runs?per_page=100" --jq '
	[ .check_runs[]
		| select(.app.slug == "github-actions")
		| select(.conclusion != "skipped")
		| select(.name | contains("${{") | not)
		| select(.name | test("^Dependabot$|^build$|^report-build-status$|Playground|preview|CodeQL|Analyze|Read test matrix|Read PHP syntax|Deploy|Publish"; "i") | not)
		| { context: .name, integration_id: .app.id } ]
	| unique_by(.context)')
if [[ "$CHECKS" == "[]" ]]; then
	echo "  No CI checks found on $DEFAULT_BRANCH yet; the ruleset requires none. Run this again after the first CI run."
else
	# shellcheck disable=SC2016 # JavaScript template literal, not shell.
	CHECKS="$CHECKS" node -e 'JSON.parse(process.env.CHECKS).forEach((c) => console.log(`  Required: ${c.context}`))'
fi

MAIN_RULESET=$(CHECKS="$CHECKS" node -e '
const checks = JSON.parse(process.env.CHECKS);
const rules = [
	{ type: "deletion" },
	{ type: "non_fast_forward" },
	{ type: "required_linear_history" },
	{ type: "required_signatures" },
	{ type: "update", parameters: { update_allows_fetch_and_merge: false } },
	{ type: "pull_request", parameters: {
		required_approving_review_count: 1,
		dismiss_stale_reviews_on_push: true,
		require_code_owner_review: true,
		require_last_push_approval: false,
		required_review_thread_resolution: true,
		allowed_merge_methods: ["squash"],
	} },
];
if (checks.length) {
	rules.push({ type: "required_status_checks", parameters: {
		strict_required_status_checks_policy: true,
		do_not_enforce_on_create: false,
		required_status_checks: checks,
	} });
}
console.log(JSON.stringify({
	name: "Protect main",
	target: "branch",
	enforcement: "active",
	conditions: { ref_name: { include: ["~DEFAULT_BRANCH"], exclude: [] } },
	bypass_actors: [{ actor_id: 5, actor_type: "RepositoryRole", bypass_mode: "pull_request" }],
	rules,
}));
')
upsert_ruleset "Protect main" "$MAIN_RULESET"

step "Ruleset: protect release tags (vX.Y.Z)"
upsert_ruleset "Protect release tags" '{
	"name": "Protect release tags",
	"target": "tag",
	"enforcement": "active",
	"conditions": { "ref_name": { "include": ["refs/tags/v*.*.*"], "exclude": [] } },
	"bypass_actors": [],
	"rules": [ { "type": "deletion" }, { "type": "non_fast_forward" }, { "type": "update", "parameters": { "update_allows_fetch_and_merge": false } } ]
}'

step "Done"
echo "  Admins bypass the ruleset for pull requests only, so direct pushes to $DEFAULT_BRANCH are blocked."
