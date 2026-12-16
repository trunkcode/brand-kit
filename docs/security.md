# Security

How vulnerabilities are handled in every product. Each product's `SECURITY.md` tells reporters how to reach us.

1. **Report**: through GitHub's private vulnerability reporting, which opens a draft advisory. Never in public issues or support forums.
2. **Triage**: confirm it on the latest version, and agree on the impact and severity in the advisory.
3. **Fix**: in a private fork from the advisory, or a normal pull request if the change doesn't reveal the issue.
4. **Release**: ship the fix, then publish the advisory with credit to the reporter (unless they'd rather stay anonymous), and request a CVE from GitHub if it qualifies.
5. **Tell users**: mention the fix in the changelog without exploit details. For WordPress plugins, the advisory is also picked up by vulnerability databases.

Private repositories can't use GitHub's private vulnerability reporting, so their `SECURITY.md` asks for reports by email to support@trunkcode.com (set `private` in `.brand-kit.json`). Handle them the same way, in a private draft advisory.

Secrets never go in a repository: secret scanning and push protection are on for every repository that supports them (see `bin/setup-repo.sh`).

## Apps

* Ask for as few permissions as possible; no internet permission unless a feature needs it.
* No API keys, passwords or other secrets in the app: anything in the app can be read by anyone who installs it.
* Keep release signing keys out of git; see [apps.md](apps.md#upload-key).
* Treat anything read from storage as untrusted: validate saved data and fall back to defaults.
