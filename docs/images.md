# Images

Every product's images share one style, so they read as one family. Each product is told apart by its symbol and its accent colour. `bin/images.mjs` renders all of them from the product's symbol and text.

```bash
node brand-kit/bin/images.mjs path/to/my-product
```

## What each product provides

* **`design/symbol.svg`**: the product's symbol (see [Symbol](#symbol)).
* **`.brand-kit.json`** (see [repository.md](repository.md#brand-kitjson)): `name`, `platform`, `description`, `accent`, and `tagline` for WordPress banners and the Play feature graphic.

The address on the social preview comes from the `origin` remote.

## What it renders

| File | Size | Platforms | Where it's used |
| --- | --- | --- | --- |
| `.github/assets/banner.png` | 1280 × 320 | All | Top of the README, on GitHub and npm |
| `design/social-preview.png` | 1280 × 640 | All | Upload in the repository's **Settings > General > Social preview** |
| `.wordpress-org/icon-256x256.png`, `icon-128x128.png`, `icon.svg` | 256, 128 | WordPress | WordPress.org icon |
| `.wordpress-org/banner-1544x500.png`, `banner-772x250.png` | 1544 × 500, 772 × 250 | WordPress | WordPress.org banner |
| `.wordpress-org/banner-1544x500-rtl.png`, `banner-772x250-rtl.png` | as above | WordPress | Banner for right-to-left languages, mirrored |
| `store/feature-graphic.png` | 1024 × 500 | App | Google Play feature graphic |

App icons are drawn per app (see [apps.md](apps.md#app-icon)). Drupal.org project images are planned. `.github` and `design` never ship: zips leave them out with `export-ignore`, npm packages with `files`.

## Shared style

These are the same for every product. Colours and fonts live in `brand.json`, layouts in `bin/images.mjs`. Change them there, then render every product again.

### Colours

| Role | Colour | Hex |
| --- | --- | --- |
| Background | Midnight Navy, with an optional gradient to Royal Blue | `#0F1D38` to `#214796` |
| Text | White | `#FFFFFF` |
| Rings | Electric Cyan at 18% opacity | `#00B6D8` |

Colour names follow the TrunkCode brand guidelines, which also list Azure Blue `#0097D3`, Ice Mist `#EDF0F7` and Glacier Blue `#A8B7D3` (all in `brand.json`). Never put text on Azure Blue: white on it is only 3.3:1.

* All text is white on navy or dark blue. Never put text on the accent colour.
* Images are solid, never transparent, so they look the same in light and dark themes.
* Keep everything flat: a gradient only in the background, no glows or shadows.

### Fonts

| Font | Use | Licence |
| --- | --- | --- |
| Alata (Regular only) | Names and headlines | SIL Open Font License 1.1 (`fonts/alata/OFL.txt`) |
| Outfit digits (0 to 9, weight 500) | The digits inside Alata text | SIL Open Font License 1.1 (`fonts/outfit/OFL.txt`) |
| Roboto Slab | Descriptions, addresses, small text | Apache License 2.0 (`fonts/roboto-slab/LICENSE.txt`) |

Alata has one weight: never bold or fake-bold it. Let size carry the emphasis.

Alata's "1" is a plain vertical stroke, so next to letters or dots it reads like "l" ("2.1", "H1"). Wherever Alata is used, take the digits 0 to 9 from Outfit: declare a second `Alata` font face after the first, with `unicode-range: U+0030-0039` and `fonts/outfit/Outfit-Digits.ttf`. The later face wins for those characters, so every letter and punctuation mark stays Alata. The website does the same. Text is rendered to pixels, so viewers never need the fonts.

### Layouts

* **Icon**: the symbol centred on the gradient, filling the whole square. No text, no rounded corners or border; WordPress.org adds its own.
* **WordPress.org banner**: the name small (36 px) above the tagline (72 px) on the left, the symbol large on the right, inside two rings. At least 60 px from every edge. The RTL version mirrors it.
* **README banner**: the name (68 px, or 54 px when it's longer than 20 characters, so it ends before the ring) on the left and the symbol on the right. No tagline; the README's first line of text is the description, so it can be read, searched and translated.
* **Social preview**: the name (84 px, or 62 px for names over 20 characters on images with the TrunkCode logo), the description (34 px, 85% opacity) and the repository address, with the symbol on the right.
* **Play feature graphic**: the WordPress.org banner layout at 1024 × 500: the name (30 px) above the tagline (54 px), the symbol inside two rings, at least 48 px from every edge.

### TrunkCode logo

Repositories owned by the `trunkcode` GitHub organisation carry the TrunkCode logo (`logo/horizontal/on-dark.svg`): above the name on the social preview (40 px high), top left on the README banner (28 px), at the bottom of the text side on WordPress.org banners (34 px, 60 px from the edge) and on the Play feature graphic (28 px, 48 px from the edge). Other owners' images have no logo. Icons, splash screens and app screens never carry it. `bin/images.mjs` reads the owner from the `origin` remote.

## Symbol

The symbol is what identifies the product, so make it say what it does (a chain for permalinks, a padlock for password protection).

* A 256 × 256 SVG with no background.
* One simple white shape, centred, about 55 to 65% of the width.
* One detail in `currentColor`, which becomes the accent.
* Strokes at least 12 px thick, so it survives at small sizes.
* No text, no gradients, no shadows.
* Check it at 64 px and 32 px, the sizes in search results and admin lists. If it blurs into a blob, simplify it.

```svg
<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
	<path d="M88 114V86a40 40 0 0 1 80 0v28" fill="none" stroke="#FFFFFF" stroke-width="22" stroke-linecap="round"/>
	<rect x="58" y="112" width="140" height="104" rx="18" fill="#FFFFFF"/>
	<circle cx="128" cy="152" r="15" fill="currentColor"/>
</svg>
```

### Accent

The accent only colours the symbol's detail. Tinting the background or rings with it was tried and looks muddy for warm colours.

Pick an accent that differs from the other products in lightness as well as hue, so the icons stay distinct in greyscale and for people with colour-vision differences. Register each product in `products` in `brand.json` before designing, so no two share a symbol or accent; `bin/images.mjs` warns when an accent is already taken.

| Product | Symbol | Accent | Lightness |
| --- | --- | --- | --- |
| Make Paths Relative | Branching path | Lime `#A3E635` | 0.65 |
| HTTP Auth | Padlock | Amber `#F59E0B` | 0.44 |
| Custom Permalinks | Chain | Electric Cyan `#00B6D8` | 0.38 |
| Prevent XSS Vulnerability | Shield | Red `#EF4444` | 0.23 |
| AgentWelcome | Document with a spark | Violet `#7C3AED` | 0.13 |
| Tube Twist | Tube with a ball | Bubblegum `#FF9ED2` | 0.50 |
| check-http-status | Magnifying glass | Yellow `#FDE047` | 0.75 |
| Check HTTP Status action | Page with a check mark | Green `#4ADE80` | 0.55 |
| check-http-status-mcp | Speech bubble with a magnifying glass | Salmon `#FF8A70` | 0.41 |
| Hugo SEO | Rising bars | Peach `#FDBA74` | 0.57 |
| markdown-it-table-wrap | Table in brackets | Lavender `#C4B5FD` | 0.52 |
| markdown-it-external-link | Box with an arrow | Sky blue `#60A5FA` | 0.36 |
| detect-external-link | Dots inside and outside a box | Mint `#5EEAD4` | 0.66 |
| remarkable-seo | Tag | Fuchsia `#E879F9` | 0.38 |

Put the accent where it shows: violet is dark, so it sits on the white shape; lime is light, so it sits on the navy background.

## Screenshots

Screenshots are not rendered; take them yourself. For WordPress, save them as `.wordpress-org/screenshot-1.png`, `screenshot-2.png`, and so on, matching the captions in `readme.txt`.

* Take them on a local test site with made-up data: no real names, email addresses, URLs or accounts.
* Use the default admin colour scheme, with no other plugins' notices and no browser chrome.
* 1280 to 1600 px wide, one feature per image.

### App screenshots

* Portrait, 1080 × 1920, 2 to 8 of them, one feature each. Save them in `store/screenshots/` as `1.png`, `2.png`, and so on.
* Made-up progress only, never a real player's account or data.
* A clean status bar: turn on Android's demo mode (**Developer options > System UI demo mode**) for a full battery, full signal and a fixed time.
* No device frames, and no text on top unless it's the same style in every screenshot.
## Checklist

* The product is in `products` in `brand.json`, and shares neither symbol nor accent with another product.
* The icon reads at 64 px and 32 px.
* `tagline` is 6 to 10 words; `description` matches the repository's About description and, for npm, the `package.json` description.
* The images are rendered again after any change to the symbol, text or shared style, and committed.
* The social preview is uploaded in the repository settings.
