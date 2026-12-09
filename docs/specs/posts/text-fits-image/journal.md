# Text fits its image: journal

## Calls made along the way

- 2026-12-09: the branch was cut from the Christmas branch's tip, then put on
  `origin/develop` (`7b27fca`) once the Christmas offer was merged there as
  #70: the same content, and no commit of this item yet.
- 2026-12-09: the recordings replayed with no request (`pnpm eval:posts sen
  svarga --replay`, `--offer --replay`, `--christmas --replay`). Of the 12
  posts, 5 name another part of the body than their set-up: Sen's two laptop
  posts (the back, the neck and shoulders, on the arms and hands), Svarga's
  two surf posts (the legs on the back, one of them in its story text too),
  and the story text of Sen's two-of-you post (the legs on the shoulders and
  neck). The 7 others fit.
- 2026-12-09: the saved Christmas images of the same day were looked at.
  Sen's laptop image shows a hand massage and Svarga's surf image a back
  massage, as dealt: code's pose line wins over the plan's own image prompt
  ("hands working … on his back"). So the set-up is what the image shows.
- 2026-12-09: `posts/reasons-to-book` says both things about laptop posts:
  their question names "neck, shoulders or back", and their free parts are
  "shoulders and neck, back, arms and hands". Code follows it, so the laptop
  fault is in the prompt's rule, not in the deal.
- 2026-12-09, the maintainer's answers. Which one to change, the words or the
  picture: "since the images are more expensive to generate than the text
  (right ?) I would rather adapt the text to the images". Should a laptop
  post ever show an arms-and-hands massage: "yes, only a legs massage should
  not speak of 'laptop days'". The first two came through the session that
  started this one, which quoted them.
- 2026-12-09: on a new suggestion the text is written before the image, so
  the image could take the part the text names at no cost. Offered as the
  cheaper fix; the maintainer asked why the text isn't written after the
  image (the owner would wait for the images before reading anything, and
  every test of the texts would first pay for images), then chose: "Text
  always adapts". So a second text request it is, and the image never moves.
- 2026-12-09: the next free prompt version is `posts-24`: the other
  businesses' prompt took `posts-23` with the Christmas offer.
- 2026-12-09: `posts/generate-copy` says "No retry inside the step". The spec
  says how this second request differs, and that the maintainer chose it.
- 2026-12-09: a fresh reader checked the draft as its builder and left four
  questions, all settled in the spec without the maintainer. The second
  request runs inside the step's 60 seconds, since decision 0005 caps a
  step's cut-off there. The prompt's version (the draft said `posts-23`). What
  makes the recordings pass: at most 2 of the 12 first texts name another
  part and no note is left, with one more round at most. And the note's
  words: the app has no field to edit a story text, so the note says "Check
  it before posting, or tap "Write new texts"" for a caption and a story
  text alike. The reader also replayed the recordings and read the 12 posts
  against the spec's word lists by hand: the same 5 came out, and none of
  the 7 others.
- 2026-12-09: another item is being specified beside this one, roadmap 2.29
  `posts/christmas-code`, on `claude/christmas-offer-code`. Once built, it
  touches `lib/posts/checks.ts`, both prompt versions and the tests that pin
  them, the two `posts-christmas.json` recordings and the roadmap. Whichever
  of the two merges second is put on `develop` again: it takes the next free
  version name (this spec's `posts-24` is the name only, as `posts-20` was
  for reasons to book) and records the Christmas plans again on top of the
  other's change.
- 2026-12-09: the maintainer approved the spec, asked by its name: "Yes,
  approve it".
- 2026-12-09, Task 1: the test that a new attempt never deals laptop days
  with the legs or the feet passed from its first run, as the spec says it
  would ("A new attempt already deals it that way"): it holds the rule. The
  two that failed are for a post saved without a reason.
- 2026-12-09: Graft's map was empty in this worktree. `graft build
  --no-ignore` built it, but its server still answers from an empty map until
  it is reconnected, so the files were read directly.

## RED

- Task 1, no laptop days on the legs (posts-reasons.test.ts): `Tests  2 failed | 28 passed (30)`

## GREEN

- Task 1 (posts-reasons.test.ts): `Tests  30 passed (30)`
