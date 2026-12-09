# Christmas offer: journal

## Calls made along the way

- 2026-12-09: the offer's 🎄 is put in front by code as its last step, so the
  emoji checks stay as they are (plan, Task 2).
- 2026-12-09: the sentence splitter moved from `lib/posts/story.ts` to its own
  module, `lib/posts/sentences.ts`, which `story.ts` re-exports:
  `lib/posts/occasions.ts` needs it, and importing `story.ts` there would loop
  (`story.ts` → `batch.ts` → `offer.ts` → `occasions.ts`).
- 2026-12-09: the offer schema's end-date rule is a refine of its own
  (path `until`); the English-day refine keeps its message and path.
- 2026-12-09: the Christmas caption tests live in
  `tests/unit/posts-clear-structure.test.ts`, beside the other offer posts of a
  business that comes to its guests, rather than in `posts-checks.test.ts`.
- 2026-12-09: a story text that already opens on the offer line is kept only
  if it fits with the room code keeps for the 🎄; otherwise code writes it
  again, or reports it too long.
- 2026-12-09: the image prompt's version test in `posts-image.test.ts`
  already pinned it: it now says `images-13`, with no second test.
- 2026-12-09: the two offer buttons sit in one wrapping row above "Make 2
  suggestions", so they stand side by side when they fit on the phone.
- 2026-12-09: the Christmas plans (posts-22, gemini-3.5-flash-lite) for Sen
  and Svarga are `posts-christmas.json`. Svarga's first call was cut by Google
  ("finish other", 319 tokens out) and made again: 3 text requests in all.
  All four posts open on code's 🎄 line, ask about "this Christmas" with no
  day named, have no "Offer ends", and their story text is the line; their
  image prompts name no Christmas thing. The dry run of the four image
  requests: one `place` and one `treatment` scene per spa, a conical hat
  in Sen's globe, a Balinese temple gate in Svarga's. Seen, not from this
  item: Sen's laptop post asks about the back on a set-up of the arms and
  hands, Svarga's surf post says legs on an image of the back, and Svarga's
  four-hands answer opens on "Ttwo therapists".
- 2026-12-09: the four images (images-13, gemini-nano-banana-2.1, about
  $0.20): Sen's two show red and gold baubles and a snow globe holding a
  figure in a conical hat on the tray, by the lotus; Svarga's two show them
  by the frangipani, the globe holding a Balinese temple gate. The
  maintainer's verdict: "images are perfect".
- 2026-12-09: then, "images are perfect for every aspect except the
  therapists clothes! the previous rules should apply". The four were made
  without the spas' look: this checkout had no `.fixtures-cache/`, so the
  replayed read dropped what it saw in the photos, the look among them. In the
  app, the look comes from the owner's profile and still goes with every
  image. With the cache copied from another checkout, the four requests carry
  it: a white tunic and white trousers at Sen, a dark brown tunic and dark
  trousers at Svarga. `eval:images` now refuses to spend without the cache,
  and its dry run says so.
- 2026-12-09: and "both stories and posts images should have visible xmas
  attributes, not just the stories": the post is the story's centred 4:5
  crop, and the touch sat on a tray at the bottom edge, which the crop cut
  off. images-14 puts it on a small table or tray right beside the guest, at
  the height of the bed or mattress, level with the massage in the middle band
  of the frame; the spec is amended so. RED ` Tests  5 failed | 140 passed (145)`,
  GREEN ` Tests  145 passed (145)`.
- 2026-12-09: before the next images, "makes the images balanced, the xmas
  attributes should not be in the center", and "would it be possible to use
  some golden number ratio on the main images items? or it s too complicated
  and expensive?". It is words in the request, so it costs nothing. images-15:
  the massage on one golden-section line, a little more than a third in from
  one side; the touch toward the other side, near the other line, level with
  the massage; neither in the centre, the touch never at the bottom edge or
  at the top; the subject at mid-height, so the post's crop keeps both. Only
  images with a special time's touch: the others keep "in the middle of the
  frame", and the pinned images-10 prompts still match word for word. The
  image model follows a composition asked in words roughly, not to the pixel
  (spec, "Known limits"). RED ` Tests  6 failed | 140 passed (146)`, GREEN
  ` Tests  146 passed (146)`.
- 2026-12-09: the second four images (images-15, about $0.20, the first four
  kept aside): the clothes are the spas' own (white tunic and trousers at
  Sen, dark brown tunic and dark trousers at Svarga) and each image is
  balanced, the touch off the centre. But three of the four posts still lost
  the touch: the image model put it on a tray near the bottom of the story
  again, whatever "level with the massage" and "never at the bottom edge"
  said (seven of the eight images so far). Fighting it with more words would
  cost a round each try. Instead the post of an image with a special time's
  touch is cut lower: 470 rows down the story, leaving its last 100
  (`storyAndPost(data, 'low')`). Tried for free first, by cutting the
  eight stories again: all eight posts show the massage and the touch, and no
  head is cut (the tallest therapist's bun sits at the top edge). The
  request's words stay images-15. RED ` Tests  2 failed | 17 passed (19)`,
  GREEN ` Tests  19 passed (19)`.
- 2026-12-09: the maintainer's verdict on the second four images, their
  posts cut again with the low cut by the app's own code: "Yes, they're
  right". Told with them: a pale bed corner fills the bottom quarter of
  Svarga's four-hands image, Sen's first image has a pinecone by the baubles
  that the request didn't ask for, and its second a tiny red ornament by the
  candles. Images so far: 8, about $0.40; text requests: 3.
- 2026-12-09: the final review of the branch, by a fresh reviewer, on the
  commits up to the first images: nothing critical. Fixed from it: the
  Christmas recordings are replayed in the unit tests (the new test fails
  when the 🎄 step is taken out); the special offer's line, which had shrunk
  to its words beside the new button, takes the whole row again, and the
  phone test measures it (RED `1 failed`, 20 px short; GREEN `2 passed`);
  the `# Christmas offer: journal

## Calls made along the way

- 2026-12-09: the offer's 🎄 is put in front by code as its last step, so the
  emoji checks stay as they are (plan, Task 2).
- 2026-12-09: the sentence splitter moved from `lib/posts/story.ts` to its own
  module, `lib/posts/sentences.ts`, which `story.ts` re-exports:
  `lib/posts/occasions.ts` needs it, and importing `story.ts` there would loop
  (`story.ts` → `batch.ts` → `offer.ts` → `occasions.ts`).
- 2026-12-09: the offer schema's end-date rule is a refine of its own
  (path `until`); the English-day refine keeps its message and path.
- 2026-12-09: the Christmas caption tests live in
  `tests/unit/posts-clear-structure.test.ts`, beside the other offer posts of a
  business that comes to its guests, rather than in `posts-checks.test.ts`.
- 2026-12-09: a story text that already opens on the offer line is kept only
  if it fits with the room code keeps for the 🎄; otherwise code writes it
  again, or reports it too long.
- 2026-12-09: the image prompt's version test in `posts-image.test.ts`
  already pinned it: it now says `images-13`, with no second test.
- 2026-12-09: the two offer buttons sit in one wrapping row above "Make 2
  suggestions", so they stand side by side when they fit on the phone.
- 2026-12-09: the Christmas plans (posts-22, gemini-3.5-flash-lite) for Sen
  and Svarga are `posts-christmas.json`. Svarga's first call was cut by Google
  ("finish other", 319 tokens out) and made again: 3 text requests in all.
  All four posts open on code's 🎄 line, ask about "this Christmas" with no
  day named, have no "Offer ends", and their story text is the line; their
  image prompts name no Christmas thing. The dry run of the four image
  requests: one `place` and one `treatment` scene per spa, a conical hat
  in Sen's globe, a Balinese temple gate in Svarga's. Seen, not from this
  item: Sen's laptop post asks about the back on a set-up of the arms and
  hands, Svarga's surf post says legs on an image of the back, and Svarga's
  four-hands answer opens on "Ttwo therapists".
- 2026-12-09: the four images (images-13, gemini-nano-banana-2.1, about
  $0.20): Sen's two show red and gold baubles and a snow globe holding a
  figure in a conical hat on the tray, by the lotus; Svarga's two show them
  by the frangipani, the globe holding a Balinese temple gate. The
  maintainer's verdict: "images are perfect".
- 2026-12-09: then, "images are perfect for every aspect except the
  therapists clothes! the previous rules should apply". The four were made
  without the spas' look: this checkout had no `.fixtures-cache/`, so the
  replayed read dropped what it saw in the photos, the look among them. In the
  app, the look comes from the owner's profile and still goes with every
  image. With the cache copied from another checkout, the four requests carry
  it: a white tunic and white trousers at Sen, a dark brown tunic and dark
  trousers at Svarga. `eval:images` now refuses to spend without the cache,
  and its dry run says so.
- 2026-12-09: and "both stories and posts images should have visible xmas
  attributes, not just the stories": the post is the story's centred 4:5
  crop, and the touch sat on a tray at the bottom edge, which the crop cut
  off. images-14 puts it on a small table or tray right beside the guest, at
  the height of the bed or mattress, level with the massage in the middle band
  of the frame; the spec is amended so. RED ` Tests  5 failed | 140 passed (145)`,
  GREEN ` Tests  145 passed (145)`.
- 2026-12-09: before the next images, "makes the images balanced, the xmas
  attributes should not be in the center", and "would it be possible to use
  some golden number ratio on the main images items? or it s too complicated
  and expensive?". It is words in the request, so it costs nothing. images-15:
  the massage on one golden-section line, a little more than a third in from
  one side; the touch toward the other side, near the other line, level with
  the massage; neither in the centre, the touch never at the bottom edge or
  at the top; the subject at mid-height, so the post's crop keeps both. Only
  images with a special time's touch: the others keep "in the middle of the
  frame", and the pinned images-10 prompts still match word for word. The
  image model follows a composition asked in words roughly, not to the pixel
  (spec, "Known limits"). RED ` Tests  6 failed | 140 passed (146)`, GREEN
  ` Tests  146 passed (146)`.
- 2026-12-09: the second four images (images-15, about $0.20, the first four
  kept aside): the clothes are the spas' own (white tunic and trousers at
  Sen, dark brown tunic and dark trousers at Svarga) and each image is
  balanced, the touch off the centre. But three of the four posts still lost
  the touch: the image model put it on a tray near the bottom of the story
  again, whatever "level with the massage" and "never at the bottom edge"
  said (seven of the eight images so far). Fighting it with more words would
  cost a round each try. Instead the post of an image with a special time's
  touch is cut lower: 470 rows down the story, leaving its last 100
  (`storyAndPost(data, 'low')`). Tried for free first, by cutting the
  eight stories again: all eight posts show the massage and the touch, and no
  head is cut (the tallest therapist's bun sits at the top edge). The
  request's words stay images-15. RED ` Tests  2 failed | 17 passed (19)`,
  GREEN ` Tests  19 passed (19)`.
- 2026-12-09: the maintainer's verdict on the second four images, their
  posts cut again with the low cut by the app's own code: "Yes, they're
  right". Told with them: a pale bed corner fills the bottom quarter of
  Svarga's four-hands image, Sen's first image has a pinecone by the baubles
  that the request didn't ask for, and its second a tiny red ornament by the
 signs are back in the last line of `eval:images`. Not seen by the
  reviewer: the four commits made after the first images (the cache guard,
  images-14, images-15, the low cut), each with its own tests.

## RED

Task 1: ` Test Files  5 failed (5)` · `      Tests  8 failed | 150 passed (158)`

Task 2: ` Test Files  5 failed (5)` · `      Tests  9 failed | 136 passed (145)`
Task 3: ` Test Files  4 failed (4)` · `      Tests  12 failed | 257 passed (269)`
Task 4: ` Test Files  2 failed (2)` · `      Tests  8 failed | 90 passed (98)`
Task 5: ` Test Files  1 failed (1)` · `      Tests  4 failed | 35 passed (39)`
Task 6: ` Test Files  1 failed (1)` · `      Tests  2 failed (2)`

## GREEN

Task 1: ` Test Files  5 passed (5)` · `      Tests  171 passed (171)`

Task 2: ` Test Files  5 passed (5)` · `      Tests  145 passed (145)`; whole suite ` Test Files  139 passed (139)` · `      Tests  2436 passed (2436)`

Task 3: whole suite ` Test Files  139 passed (139)` · `      Tests  2448 passed (2448)`

Task 4: ` Test Files  2 passed (2)` · `      Tests  98 passed (98)`; whole suite ` Test Files  139 passed (139)` · `      Tests  2459 passed (2459)`

Task 5: ` Test Files  2 passed (2)` · `      Tests  46 passed (46)`, the messages test included

Task 6: ` Test Files  1 passed (1)` · `      Tests  2 passed (2)`

Before the real runs: `pnpm check` → ` Test Files  140 passed (140)` · `      Tests  2465 passed (2465)`; `pnpm test:e2e tests/e2e/special-offer.spec.ts` → `  2 passed (17.0s)`, the 320px Vietnamese screen with both offer buttons included

At the end: `pnpm check` → ` Test Files  140 passed (140)` · `      Tests  2470 passed (2470)`

## Left for later

From the final review; none of them blocks the item.

- The words code drops from the plan's image prompt miss a few Christmas
  things (garlands, gifts, stockings, bells, "holiday decorations"), and they
  drop "snow-white towels".
- A business that isn't a spa can get a second 🎄 after its line: code
  removes only one the model put first. Sen and Svarga can't: their emojis
  are put in place by code.
- The posts' prompts still say "the app's line also gives the offer's end"
  with a Christmas offer, which has none. The offer's own rules say the
  opposite, and the recordings followed them. Fixing it means a new prompt
  version and new recordings.
- Nothing in code flags a named day (Christmas Eve, 25 December) or a
  written end date in a Christmas post: only the prompt asks.
- Two tests could check more: "it stays past its season until removed"
  makes no suggestions before and after ✕, and the image test has its
  Christmas tree in a sentence of its own.
- Small names: the test "is posts-21" checks posts-22; `occasion` in
  `checkedWords` holds an offer.
- `eval:images` and its row in AGENTS.md say about $0.30 a fixture; with
  two posts a plan it is about $0.10.
