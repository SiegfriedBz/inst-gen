# Christmas code: journal

## Calls made along the way

- 2026-12-09: built on `develop` at `83a84b9`, once roadmap 2.28 was merged
  as #71. The branch was put on it again; its roadmap row sits after 2.28's.
- 2026-12-09: tasks 1 and 3 of the plan land in one commit. As soon as
  `toOffer` gives every Christmas offer a last day, 2.27's screen tests can
  only pass with the sheet's "Until when?" back.
- 2026-12-09: the offer schema still takes a Christmas offer with no last
  day, as 2.27 saved them, so a batch kept on the phone still loads. The
  offer record itself is dropped on load, and the owner sets it again.
- 2026-12-09: `lastDayOf` is exported for the sheet: the last day and the
  code show under the choices before any treatment is ticked. A chip tapped
  after "Pick a day" clears the picked day.
- 2026-12-09: a line that opens on 🎁 belongs to the paragraph before it
  (`lib/posts/paragraphs.ts`), as a flower alone does. So 2.28's reading of
  the question and of the parts of the body, and every other reader of a
  caption's paragraphs, needed no change.
- 2026-12-09: the note on Christmas lives in `offerFlags`, so it is read
  again when the owner edits: the text names Christmas once the words
  "Christmas offer" and the code are taken out. A text that holds the code
  has said the offer's last day.
- 2026-12-09: the model never sees the last day: the "### Special offer"
  block has no "- Until:" line for a Christmas offer. The story text of an
  offer with a code is always code's; it keeps the flower its line had.
- 2026-12-09: an older guide test checked that the posts section ends on a
  line with ✕; the Christmas line, now last, has none. The test reads the
  line before it. Seen once under a heavy load, and gone on the next run: the
  screen test "removing it brings the button back…" reads the suggestions
  without waiting for them.
- 2026-12-09: the two Christmas plans recorded again (posts-25,
  gemini-3.5-flash-lite, 2 text requests, no call cut, no second request
  needed). The four posts: the code line under the offer line; the story text
  on one line with the code (93, 75, 91 and 81 characters); no "Offer ends";
  no question, answer or hashtag names Christmas, and no note is left. Sen's
  Thai post asks "Tired legs after exploring the Marble Mountains today?",
  the maintainer's own example. Each text names the part its image shows
  (2.28). Seen, not from this item: "Your back relaxes completely" in
  Svarga's surf post, a word the prompt asks to avoid, and two misspelt
  hashtags there, "bestsplacanggu" and "dayspacangbul".
- 2026-12-09: the maintainer read the four recorded posts, with the two
  slips above told, and was asked "Would you post these 4 as they are?".
  Their verdict: "Yes, as they are".

## RED

Task 1: ` Test Files  4 failed | 1 passed (5)` · `      Tests  13 failed | 75 passed (88)`

Task 3: ` Test Files  3 failed (3)` · `      Tests  11 failed | 97 passed (108)`
Task 2: ` Test Files  8 failed | 1 passed (9)` · `      Tests  17 failed | 391 passed (408)`
Task 4: ` Test Files  1 failed (1)` · `      Tests  4 failed | 35 passed (39)`
Task 5, step 1: ` Test Files  2 failed (2)` · `      Tests  4 failed | 31 passed (35)`
Task 5, step 3: on the plans recorded before, ` Test Files  1 failed (1)` · `      Tests  2 failed | 31 skipped (33)`

## GREEN

Task 1: ` Test Files  5 passed (5)` · `      Tests  88 passed (88)`

Task 3: ` Test Files  3 passed (3)` · `      Tests  108 passed (108)`; whole suite ` Test Files  143 passed (143)` · `      Tests  2641 passed (2641)`

Task 2: ` Test Files  9 passed (9)` · `      Tests  408 passed (408)`; whole suite ` Test Files  143 passed (143)` · `      Tests  2657 passed (2657)`

Task 4: ` Test Files  2 passed (2)` · `      Tests  46 passed (46)`, the messages test included

Task 5, step 1: ` Test Files  2 passed (2)` · `      Tests  35 passed (35)`, on the plans 2.28 recorded: each caption gets its code line and each story text its code; their questions still say "this Christmas", as the rule was then, and carry the note "Christmas" until the plans are recorded again

Task 5, step 3: on the new recordings, ` Test Files  2 passed (2)` · `      Tests  35 passed (35)`, 2.28's replay tests among them; whole suite ` Test Files  143 passed (143)` · `      Tests  2657 passed (2657)`

Before the review: `pnpm check` → ` Test Files  143 passed (143)` · `      Tests  2657 passed (2657)`; `pnpm test:e2e` → `73 passed`, 1 skipped as before; a new phone test for the Christmas sheet at 320px in Vietnamese, its clock set to 12 December → `3 passed` in its file
