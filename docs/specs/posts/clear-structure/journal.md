# Clear structure: journal

## Calls made along the way

- 2026-12-01: The builder check (a fresh reader of the spec, against the
  code) found nothing important left. Its four edge cases are settled in the
  spec as developer's calls: where the flower, 🛵 and 😊 go when there is no
  question; the owner's 📍 line kept as typed; the hours kept in the posts'
  AI and its hash; one emoji record per caption.
- 2026-12-01: The plan's calls.
  - 23:59 shows as `00h00`, since `hoursInWords` already reads it as
    midnight.
  - Code's 📍 line drops the stop that ends the free-travel highlight, so it
    ends like the maintainer's.
  - `posts-21` says "the app puts 🛵 before the answer": the spec's "second
    paragraph" is the third on a post that carries the offer.
  - A test profile, `spaProfile()` (Svarga without its service area),
    carries the tests of every other business's rules.

## RED

- Task 1, `hoursLine` (posts-hours.test.ts): `Tests  16 failed | 37 passed (53)`
- Task 2, the read's 📍 line (brand-profile, brand-checks, brand-prompt, posts-input): `Tests  10 failed | 109 passed (119)`
- Task 3, the 📍 line in "Your business" (brand-edit, brand-panel, brand-section-sheet, brand-missing): `Tests  3 failed | 91 passed (94)`

## GREEN

- Task 1: `Tests  53 passed (53)`
- Task 2 (whole suite): `Tests  2367 passed (2367)`
- Task 3 (whole suite): `Tests  2370 passed (2370)`
