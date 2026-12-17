# brand-kit

Shared brand, images, community files and conventions for every product: WordPress plugins, Drupal modules, npm packages, GitHub Actions and apps. It's the source of truth; when a decision changes, it changes here.

Platform tools build on it: [wp-plugin-tools](https://github.com/samiahmedsiddiqui/wp-plugin-tools) for WordPress plugins, with npm and Drupal tools to follow.

## What's here

| | |
| --- | --- |
| `brand.json` | Colours, fonts, and every product's symbol and accent |
| `labels.json` | The standard issue and pull request labels |
| `labels-priority.json` | Optional priority labels, P0 to P3 |
| `fonts/` | Alata, Outfit's digits (used inside Alata text) and Roboto Slab, with their licences |
| `logo/` | The TrunkCode logo: horizontal, vertical, favicon mark and brand symbol, in original colours, white and black, plus the horizontal on-dark version |
| `bin/images.mjs` | Renders a product's README banner, social preview and store images (WordPress.org, Google Play) |
| `bin/sync.mjs` | Adds the community files and a licence to a product |
| `bin/setup-repo.sh` | Applies the shared GitHub settings, and the About details |
| `templates/` | The community files, each platform's links and defaults, and app templates (store listing, Android workflow) |
| `licenses/` | GPL-2.0, GPL-3.0, MIT and proprietary texts |
| `docs/` | The conventions |

## Docs

* [Repository](docs/repository.md): `.brand-kit.json`, the README header and badges, About, authors, labels, settings.
* [Images](docs/images.md): the shared style, how to draw a symbol, and each product's accent.
* [Apps](docs/apps.md): app IDs, app icons, store listings, privacy, the About screen, Android builds and signing.
* [Writing](docs/writing.md): style, code comments, commits, pull requests and changelogs.
* [Releasing](docs/releasing.md): the release steps every product follows.
* [Security](docs/security.md): how vulnerabilities are handled.
* [Licensing](docs/licensing.md): which licence each platform uses.

## Using it

Clone it next to your products, add a `.brand-kit.json` to a product (see [Repository](docs/repository.md#brand-kitjson)), then:

```bash
node brand-kit/bin/sync.mjs path/to/product
node brand-kit/bin/images.mjs path/to/product
brand-kit/bin/setup-repo.sh [--priority-labels] OWNER/REPO path/to/product
```

`images.mjs` needs Google Chrome (set `CHROME` to use another binary) and a `design/symbol.svg`. `setup-repo.sh` needs the GitHub CLI, signed in as an admin of the repository.

## Logo

The `logo/` files come from the designer's logo kit and brand guidelines (December 2026). Use `favicon/` for small sizes and avatars (16, 32, 180 and 512 px masters), and `symbol/` only from about 64 px up.

## License

GPL-3.0-or-later. The fonts keep their own licences: Alata and Outfit under the SIL Open Font License 1.1, Roboto Slab under the Apache License 2.0.
