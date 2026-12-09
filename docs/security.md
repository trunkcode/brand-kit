# Security

How vulnerabilities are handled in every product. Each product's `SECURITY.md` tells reporters how to reach us.

1. **Report**: through GitHub's private vulnerability reporting, which opens a draft advisory. Never in public issues or support forums.
2. **Triage**: confirm it on the latest version, and agree on the impact and severity in the advisory.
3. **Fix**: in a private fork from the advisory, or a normal pull request if the change doesn't reveal the issue.
4. **Release**: ship the fix, then publish the advisory with credit to the reporter (unless they'd rather stay anonymous), and request a CVE from GitHub if it qualifies.
5. **Tell users**: mention the fix in the changelog without exploit details. For WordPress plugins, the advisory is also picked up by vulnerability databases.

Secrets never go in a repository: secret scanning and push protection are on for every repository (see `bin/setup-repo.sh`).
