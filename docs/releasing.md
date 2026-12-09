# Releasing

The same steps for every product; each platform's tools document their own details.

1. **Release pull request**: the only place the version changes. Update the version everywhere (each platform has a script for it), add the changelog entry, and for WordPress the upgrade notice.
2. **Test the build**: install the exact artifact users will get (plugin zip, `npm pack` tarball, module archive) on a clean site or project before publishing.
3. **Merge**, then **publish a GitHub release** named after the version, with the changelog entry as notes. Publishing triggers the deploy: WordPress.org SVN, npm with provenance, or drupal.org.
4. **Check the stores**: the new version, the readme, the images and the links.

Versions follow [semantic versioning](https://semver.org/): a major version for breaking changes, minor for features, patch for fixes. Tags are `vX.Y.Z` and protected once pushed.

Store images and readmes only update with a deploy; WordPress tools can redeploy an existing tag to update them without a new version.
