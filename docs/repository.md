# Repository

How every product repository presents itself, on GitHub and wherever its README is shown (npm, Packagist).

## `.brand-kit.json`

Each product describes itself once, in its root:

```json
{
	"name": "HTTP Auth",
	"platform": "wordpress",
	"description": "Password-protect WordPress admin pages, staging and dev sites.",
	"tagline": "Password-protect admin, staging and dev sites",
	"accent": "#F59E0B",
	"author": { "name": "Sami Ahmed Siddiqui", "url": "https://www.linkedin.com/in/sami-ahmed-siddiqui/" },
	"homepage": "https://wordpress.org/plugins/http-auth/",
	"topics": [ "wordpress", "wordpress-plugin", "basic-auth", "staging" ]
}
```

| Key | Use |
| --- | --- |
| `name` | Product name, as shown everywhere. |
| `platform` | `wordpress`, `drupal`, `npm`, `action` or `app`. Picks the support links, licence, images and, for apps, extra templates. |
| `description` | One sentence on what it does. The same words go in the About description, the social preview, `package.json`, and the short description in `readme.txt`. |
| `tagline` | WordPress banner headline, 6 to 10 words. |
| `accent` | The symbol's accent colour; see [images.md](images.md#accent). |
| `author` | Who is shown as the author; see [Authors](#authors). |
| `homepage`, `topics` | The About website and topics, set by `bin/setup-repo.sh`. |
| `license` | SPDX id, if not the platform's default; see [licensing.md](licensing.md). |
| `slug`, `repo`, `contactUrl` | Optional: the store slug (default: the repository name), `OWNER/REPO` (default: the `origin` remote), and a contact page for the accessibility statement. |
| `private` | `true` for a private repository: security reports and bug reports go to the support email, since people outside can't use GitHub for them. |
| `codeowners` | Who reviews changes, for `CODEOWNERS` (default: `@OWNER`). Set it for organisation repositories, which need a user or a team such as `@trunkcode/devs`. |
| `appId`, `supportEmail`, `privacyUrl`, `flutterVersion` | Apps only; see [apps.md](apps.md). The support email and privacy policy default to TrunkCode's. |

## README

Every README opens with the same three things, in this order:

1. **Banner**: `.github/assets/banner.png`, linked by absolute URL so it also loads on npm and Packagist, with the product name as alt text. Private repositories link it by relative path instead, since their raw URLs need a sign-in:

   ```markdown
   ![HTTP Auth](https://raw.githubusercontent.com/OWNER/REPO/main/.github/assets/banner.png)
   ```

2. **Description**: the `description` sentence, as plain text.
3. **Badges**: at most four, in this order, with shields.io's default colours (don't recolour status badges):

   | Platform | Version | Build | Licence | Downloads |
   | --- | --- | --- | --- | --- |
   | WordPress | `wordpress/plugin/v/SLUG` | CI workflow badge | `github/license/OWNER/REPO` | `wordpress/plugin/dt/SLUG` |
   | Drupal | `github/v/release/OWNER/REPO` | CI workflow badge | `github/license/OWNER/REPO` | none |
   | npm | `npm/v/SLUG` | CI workflow badge | `npm/l/SLUG` | `npm/dm/SLUG` |
   | Action | `github/v/release/OWNER/REPO` | CI workflow badge | `github/license/OWNER/REPO` | none |
   | App | none | CI workflow badge | none | none |

   shields.io can't read private repositories, so they show only the CI workflow badge.

   Each badge links to what it reports on.

Then the sections: **Features** or **How it works**, **Installation**, **Usage** or **Configuration**, **Development**, **Author**, **License**. Keep the store page (`readme.txt`, npm, Google Play) for users and the README for both users and contributors. For apps, **Installation** links the store page, and **Development** covers running and building the app.

## About

* **Description**: the `description` sentence, word for word.
* **Website**: the store page (WordPress.org, npm, Drupal.org) or the product's own site.
* **Topics**: the platform (`wordpress-plugin`, `npm-package`, `drupal-module`, `github-action`, or `flutter` and `android` for apps) plus a few terms people search for.
* **Social preview**: upload `design/social-preview.png` in **Settings > General**. GitHub has no API for it.

`bin/setup-repo.sh OWNER/REPO path/to/product` sets the description, website and topics from `.brand-kit.json`.

## Authors

| Owner | Author |
| --- | --- |
| Sami Ahmed Siddiqui's products | `Sami Ahmed Siddiqui`, linked to `https://www.linkedin.com/in/sami-ahmed-siddiqui/` |
| TrunkCode products | `TrunkCode`, linked to `https://www.trunkcode.com/` |

No email addresses: issues and the support links are the way to get in touch. The one exception is **support@trunkcode.com** for apps, because Google Play and the App Store require a support email; personal addresses are never used. In `package.json` that's `"author": "Name (URL)"`. Author names never appear in images.

## Community files

`bin/sync.mjs` adds `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SUPPORT.md`, `ACCESSIBILITY.md` (for products with an interface), issue forms, a pull request template, `CODEOWNERS`, `.github/dependabot.yml` (for the package managers it finds) and a `LICENSE`. Files in `templates/<platform>/` replace or add to `templates/seed/`; apps get their own accessibility statement, `store/listing.md` and the Android workflow. It only creates missing files, so edit them freely.

## Labels

`labels.json` is the standard set; `bin/setup-repo.sh` creates or updates it in each repository and keeps any other labels.

| Label | Use for |
| --- | --- |
| `bug` | Something isn't working |
| `enhancement` | New features and improvements |
| `documentation` | Docs, readmes and comments only |
| `maintenance` | CI, tooling, refactors and other internal changes |
| `dependencies` | Dependency updates (Dependabot adds it) |
| `security` | Security fixes and hardening |
| `breaking-change` | Changes behaviour users rely on; add it next to the type |
| `question`, `needs-info` | Issues waiting for an answer or more details |
| `duplicate`, `invalid`, `wontfix` | Issues closed without a change |
| `good first issue`, `help wanted` | Issues open to contributors |

`labels-priority.json` is an optional set, `P0 - must have` to `P3 - later`, for products planned against a release. `bin/setup-repo.sh --priority-labels` adds it.

Every pull request gets one type label (`bug`, `enhancement`, `documentation`, `maintenance`, `dependencies` or `security`), plus `breaking-change` if it applies. `.github/release.yml` (added by `bin/sync.mjs`) groups GitHub's generated release notes by these labels, so the notes are only as good as the labels.

## Settings

`bin/setup-repo.sh` applies the same settings everywhere: the standard labels, squash merges only, branches deleted on merge, secret scanning with push protection, Dependabot security updates, private vulnerability reporting, CodeQL, and rulesets protecting the default branch and release tags. Run it after the first green CI run, so the ruleset can require those checks. The default branch is `main`.

Private repositories on GitHub's Free plan don't get rulesets, secret scanning, CodeQL or private vulnerability reporting. The script skips those with a note, and applies them when it's run again after the repository goes public or the plan changes. Squash merges are signed by GitHub, so the signed-commits rule needs no signing setup.
