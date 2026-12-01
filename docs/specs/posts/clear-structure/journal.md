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
- 2026-12-01: Found while building Task 4. Copying a post saved before the
  lines set its tick, then the check for an out-of-date line took it off at
  once, because the post still held the old line. Copying now keeps the lines
  the copied text held, so only a later change of lines takes the tick off,
  as the spec says.

## RED

- Task 1, `hoursLine` (posts-hours.test.ts): `Tests  16 failed | 37 passed (53)`
- Task 2, the read's 📍 line (brand-profile, brand-checks, brand-prompt, posts-input): `Tests  10 failed | 109 passed (119)`
- Task 3, the 📍 line in "Your business" (brand-edit, brand-panel, brand-section-sheet, brand-missing): `Tests  3 failed | 91 passed (94)`
- Task 4, the lines under the caption (posts-lines, posts-store, posts-section): `Tests  3 failed | 90 passed (93)` (posts-lines.test.ts failed to load: `Cannot find package '@/lib/posts/lines'`)
- Task 4, a copy keeps its lines (posts-taken, posts-section): `Tests  2 failed | 103 passed (105)`
- Task 5, the question, 🛵 the answer 😊 (posts-clear-structure, with a stub module): `Tests  10 failed | 3 passed (13)`
- Task 6, no fact dealt (posts-reasons, posts-run): `Tests  7 failed | 62 passed (69)`
- Task 7, posts-21 (posts-reasons-prompt, posts-samples): `Tests  16 failed | 18 passed (34)`

## GREEN

- Task 1: `Tests  53 passed (53)`
- Task 2 (whole suite): `Tests  2367 passed (2367)`
- Task 3 (whole suite): `Tests  2370 passed (2370)`
- Task 4 (whole suite): `Tests  2389 passed (2389)`
- Task 5 (whole suite): `Tests  2402 passed (2402)`
- Task 6 (whole suite, the removed fact functions' tests gone): `Tests  2396 passed (2396)`
- Task 7 (whole suite): `Tests  2400 passed (2400)`
