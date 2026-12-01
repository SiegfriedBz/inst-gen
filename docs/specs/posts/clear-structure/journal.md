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
- 2026-12-01: Calls made while building.
  - The place section's edit carries the saved 📍 line through (Task 2),
    then edits it (Task 3).
  - The older upgrade tests expect version 5; two tests of a broken saved
    record keep version 4.
  - The tests of every other business's rules run on `spaProfile()`, with its
    hash wherever a batch is saved: `posts-checks`, the WhatsApp line tests,
    four `posts-section` tests and `posts-section-images`.
  - The posts eval indents every line of the call to action.
  - `posts-run`'s flower check looks for the flower list, which both prompts
    name.
- 2026-12-01: The whole-branch review (a fresh reviewer) found two important
  issues, both fixed:
  - an offer line that shares its paragraph with the question now goes alone;
  - the brand eval prints the 📍 line on every read.
  Seven minor findings were left for the maintainer to decide on (listed in
  the PR).
- 2026-12-01: The recordings, 10 Flash-Lite requests in all (4 reads, 6
  posts), 2 more than planned, with the maintainer's go-ahead.
  - Sen's first brand-11 read wasn't kept. It listed its free-travel areas,
    left out Hoi An, and the cut ended it on "&".
  - Both first reads also lost other fields: Hoi An and the neighbourhoods in
    Sen's service area, the brown in Svarga's look, and "Mo-Su" in its hours.
  - The 📍 note became clearer: never list areas or neighbourhoods, and a
    town outside the free-travel area counts.
  - Code's cut now keeps whole sentences, and never ends on a joiner or a
    stop.
  - The second reads were kept. Sen's 📍 line is "Da Nang & Hoi An"; Svarga's
    is "Canggu, Pererenan, Seminyak & Kerobokan. Free travel within our listed
    neighborhoods".

## Recordings, as the owner copies them

- Every post, with and without the offer, and both new texts, shows the five
  parts in their order.
- Still seen in `posts-21`'s recordings (the "Fix first" faults of
  `posts-20`, out of scope here):
  - Sen's offer posts run to 323 and 302 characters, with sentences of 17 and
    21 words.
  - Svarga's laptop post makes a thing do the acting: "Warm herbal scrub
    melts the tension away".
  - Svarga's new texts move the part of the body from the legs to the back,
    and say "completely".
- Svarga's 📍 line ("Free travel within our listed neighborhoods") says little
  on a post.
- The maintainer's verdict, whether they would post each as it is, is still
  to come.

## RED

- Task 1, `hoursLine` (posts-hours.test.ts): `Tests  16 failed | 37 passed (53)`
- Task 2, the read's 📍 line (brand-profile, brand-checks, brand-prompt, posts-input): `Tests  10 failed | 109 passed (119)`
- Task 3, the 📍 line in "Your business" (brand-edit, brand-panel, brand-section-sheet, brand-missing): `Tests  3 failed | 91 passed (94)`
- Task 4, the lines under the caption (posts-lines, posts-store, posts-section): `Tests  3 failed | 90 passed (93)` (posts-lines.test.ts failed to load: `Cannot find package '@/lib/posts/lines'`)
- Task 4, a copy keeps its lines (posts-taken, posts-section): `Tests  2 failed | 103 passed (105)`
- Task 5, the question, 🛵 the answer 😊 (posts-clear-structure, with a stub module): `Tests  10 failed | 3 passed (13)`
- Task 6, no fact dealt (posts-reasons, posts-run): `Tests  7 failed | 62 passed (69)`
- Task 7, posts-21 (posts-reasons-prompt, posts-samples): `Tests  16 failed | 18 passed (34)`
- Final review fix, an offer line in the question's paragraph (posts-clear-structure): `Tests  2 failed | 13 passed (15)`
- Task 8, a clearer 📍 note and no joiner (brand-checks, brand-prompt): `Tests  2 failed | 79 passed (81)`
- Task 8, a cut that keeps whole sentences (brand-checks): `Tests  2 failed | 47 passed (49)`

## GREEN

- Task 1: `Tests  53 passed (53)`
- Task 2 (whole suite): `Tests  2367 passed (2367)`
- Task 3 (whole suite): `Tests  2370 passed (2370)`
- Task 4 (whole suite): `Tests  2389 passed (2389)`
- Task 5 (whole suite): `Tests  2402 passed (2402)`
- Task 6 (whole suite, the removed fact functions' tests gone): `Tests  2396 passed (2396)`
- Task 7 (whole suite): `Tests  2400 passed (2400)`
- Phone tests after Task 7 (`playwright test`, scratch config on port 3117): `1 skipped` · `73 passed (27.8s)`
- Final review fix (whole suite): `Tests  2402 passed (2402)`
- After the recordings, `pnpm check`: `Tests  2407 passed (2407)`
- Phone tests on the final code: `1 skipped` · `73 passed (27.1s)`
