# Releasing

The same steps for every product; each platform's tools document their own details.

1. **Release pull request**: the only place the version changes. Update the version everywhere (each platform has a script for it), add the changelog entry, and for WordPress the upgrade notice.
2. **Test the build**: install the exact artifact users will get (plugin zip, `npm pack` tarball, module archive) on a clean site or project before publishing.
3. **Merge**, then **publish a GitHub release** named after the version, with the changelog entry as notes. Publishing triggers the deploy: WordPress.org SVN, npm with provenance, or drupal.org.
4. **Check the stores**: the new version, the readme, the images and the links.

Versions follow [semantic versioning](https://semver.org/): a major version for breaking changes, minor for features, patch for fixes. Tags are `vX.Y.Z` and protected once pushed.

Store images and readmes only update with a deploy; WordPress tools can redeploy an existing tag to update them without a new version.

## Apps

* **Version**: `X.Y.Z` in `pubspec.yaml` (`version: X.Y.Z+1`); CI sets the build number from the run number. Tags are `vX.Y.Z`, as above.
* **Test the build**: install the release APK from the CI run on a real phone before uploading.
* **Play tracks**: upload the app bundle from the same run to **internal testing**, then **closed testing**, then **production** with a staged rollout (for example 20%, then 100% after a few days without new crashes).
* **What's new**: one line per change players will notice, from the changelog, at most 500 characters.
* **Signing**: Play App Signing, with the upload key kept as [apps.md](apps.md#upload-key) describes.
