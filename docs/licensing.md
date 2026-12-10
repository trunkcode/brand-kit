# Licensing

| Platform | Licence | Why |
| --- | --- | --- |
| WordPress | GPL-3.0-or-later | GPL-compatible, as WordPress.org requires |
| Drupal | GPL-2.0-or-later | Required by Drupal.org |
| npm, Actions | MIT | Common for JavaScript packages, easy to depend on |
| Apps | Decided per app | Store apps are often closed source |

`bin/sync.mjs` adds a `LICENSE` from `licenses/` when a product has none. Set `license` in `.brand-kit.json` to use another one. Don't change the licence of a published product without checking every contributor agrees.

## Third-party assets

* **Logo**: the TrunkCode logo files in `logo/` belong to TrunkCode and are not covered by the repository's GPL licence. Use them only to refer to TrunkCode and its products.
* **Fonts**: Alata (SIL Open Font License 1.1) and Roboto Slab (Apache License 2.0), in `fonts/` with their licence files. Text in images is rendered to pixels, so products don't ship the fonts.
* Anything else copied into a product keeps its own licence and notice.
