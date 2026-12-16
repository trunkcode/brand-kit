# Apps

Conventions for mobile apps and games, on top of the shared ones. Apps are built with Flutter and published on Google Play first, the App Store later.

## Setup

Add these to the app's `.brand-kit.json` (see [repository.md](repository.md#brand-kitjson)):

```json
{
	"name": "Tube Twist",
	"platform": "app",
	"description": "A colour-sorting tube puzzle with no ads, where every level is checked solvable.",
	"tagline": "Sort the colours, no ads ever",
	"accent": "#FF9ED2",
	"appId": "com.trunkcode.tubetwist",
	"private": true,
	"flutterVersion": "3.38.10",
	"author": { "name": "TrunkCode", "url": "https://www.trunkcode.com/" }
}
```

Then `bin/sync.mjs` adds the app's community files, `LICENSE`, `store/listing.md`, the Android workflow and `.github/dependabot.yml`, and `bin/images.mjs` renders the README banner, social preview and Play feature graphic.

## App ID

`com.trunkcode.<name>`: the product name in lowercase with no spaces or separators, for example `com.trunkcode.tubetwist`. Set it as the Android `applicationId` and `namespace`, and the iOS bundle ID.

The app ID can never change once the app is published, so decide it before the first upload.

## App icon

Players pick apps by their icon, so an app's icon may use its own style instead of the navy symbol icon. These rules still apply:

* No text and no TrunkCode logo.
* Reads clearly at 48 px.
* **Play icon**: 512 × 512 PNG, a full square with no rounded corners or shadow; Play adds them.
* **Android adaptive icon**: a background layer and a foreground layer. Keep the artwork inside the central 66 × 66 dp of the 108 × 108 dp canvas, which launchers never crop.
* **Monochrome layer**: a one-colour silhouette for Android 13's themed icons.
* Draw every size from one script or source file, and keep it in the repository.

## Store listing

`store/listing.md` holds the store text, the Data safety answers and the content rating answers, so they're reviewed like code. Follow [writing.md](writing.md#store-text).

| Asset | Size | Source |
| --- | --- | --- |
| App icon | 512 × 512 | The app's icon script |
| Feature graphic | 1024 × 500 | `bin/images.mjs` (`store/feature-graphic.png`), or the app's own artwork |
| Phone screenshots | 2 to 8, 1080 × 1920 | Taken by hand; see [images.md](images.md#app-screenshots) |

## Privacy

Every app links to the TrunkCode privacy policy, **https://www.trunkcode.com/privacy-policy/**, from its store listing and its About screen. The page must be public: Google Play rejects apps whose privacy policy can't be opened.

What each app stores goes in its Data safety answers in `store/listing.md`. Collect nothing unless a feature needs it, and never add ads, analytics or tracking without updating the policy first.

Suggested section for the privacy policy page:

> **Apps and games**
>
> TrunkCode apps and games don't collect personal data unless their Google Play or App Store listing says otherwise. They have no accounts and no tracking. Progress and settings are saved only on your device, and may be included in your own device backup, which we never see. Deleting the app removes them.
>
> Questions: support@trunkcode.com

## About screen

Every app has an About section in its settings with:

* The app name and version.
* "Made by TrunkCode", linking to https://www.trunkcode.com/.
* Links to the privacy policy and to support@trunkcode.com.
* The open-source licences (Flutter's `showLicensePage`).

The TrunkCode logo never appears on the app icon, the splash screen or in gameplay.

## Android build

`templates/app/.github/workflows/android.yml` analyses, tests and builds a release APK and app bundle on every push and pull request. The run number is the build number, so every upload gets a higher version code.

Release signing reads the upload key from these environment variables, and falls back to the debug key when they're missing (fine to install, rejected by Play):

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | The upload keystore, base64-encoded |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Key alias, usually `upload` |
| `ANDROID_KEY_PASSWORD` | Key password |

The workflow writes the keystore to `ANDROID_KEYSTORE_PATH`. In `android/app/build.gradle.kts`, read each value from `android/key.properties` (for local builds, git-ignored) or the environment:

```kotlin
val keyProps = Properties().apply {
    val f = rootProject.file("key.properties")
    if (f.exists()) f.inputStream().use { load(it) }
}
fun secret(prop: String, env: String): String? = keyProps.getProperty(prop) ?: System.getenv(env)
val storePath = secret("storeFile", "ANDROID_KEYSTORE_PATH")
```

Ask for as few permissions as possible. Release builds have no internet permission unless a feature needs it.

## Upload key

Create one upload key per app with `keytool`, and use Play App Signing so Google holds the app signing key:

```bash
keytool -genkeypair -v -keystore ~/keys/APP-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Keep the keystore and both passwords in the TrunkCode password manager, never in git. If it's lost or leaked, request an upload key reset on the **App integrity** page in Play Console.
