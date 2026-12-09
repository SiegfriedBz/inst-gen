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
- 2026-12-09, Task 2: the reader keeps two kinds of words. Plain ones
  (neck, shoulder, leg, calf, thigh, knee, ankle, toe, forearm, wrist, scalp)
  count wherever they stand. Guarded ones (back, head, hand, arm, finger,
  foot, heel, sole) count only as the guest's own: after "your", with one or
  two words like "tired lower" between, next to a word for an ache, or
  joined to a body word that counts ("arms and hands"). "Finger" is guarded
  too, for the therapist's. A line break ends a sentence as a stop does, so
  "…stiff" at the end of a line says nothing of a "Back to…" on the next.
- 2026-12-09, Task 2: the replay test's own word list is gone; it reads the
  reader's. "Temple" left the head's words: in Bali it is a place.
- 2026-12-09, Task 3: of the edit tests, "the note goes when the owner edits
  the caption so that it fits" passed from its first run: an edit already
  recomputed every note from the new words, which dropped this one. The
  three beside it failed, and it holds the rule now that the note is read
  again.
- 2026-12-09, Task 3: a post that is never read (no set-up, no reason, the
  whole body) comes back from `withPartFlags` as the same object, so other
  businesses' posts are untouched. The rest of a caption is read as one
  text, its sentences apart, after the question.
- 2026-12-09, Task 4: the prompt names one place where a post finds its
  part: its line under "### Reasons" in a plan, its "bodyPart" in a caption
  update and new texts. The reason rules, the caption rule and the samples
  rule all say "the part of the body its … gives". Before, a caption update
  and new texts took it from "its image prompt shows", and the plan's own
  image prompt can name another part than the set-up (two recordings did).
- 2026-12-09, Task 4: new texts say "ask in other words, or, for dayOut and
  twoOfYou, after another day out". "Another moment" stays out of the
  prompts: the model copied it into a question in the third recordings of
  reasons to book, and a test has barred it since.
- 2026-12-09, Task 4: the line that opens the reasons now says what each line
  under "### Reasons" holds: who is in the image, and which part of the body
  the massage is on.
- 2026-12-09, Task 5: the second request's time is a timer of its own, not
  `AbortSignal.timeout`, so the tests can move the clock. An ask that
  ignores its signal is left behind when its time is up: the step goes on
  with the first text. The time is looked at before the pool, so nothing is
  taken from the pool for a request that isn't made; and no request starts
  once the owner's own request is gone.
- 2026-12-09, Task 6: the test that a spa its guests come to gets no second
  request and no note passed from its first run: nothing read any text yet.
  It holds "Other businesses".
- 2026-12-09, Task 6: the plan asked for a test with a first call of 2
  seconds and 6 seconds for the step. The test uses 5.4 seconds for the step
  and a first call of 0.6: the same rule (what is left is counted from the
  step's start), in a fifth of the time.
- 2026-12-09, Task 6: when the owner's request ends during a second request,
  the step ends with no final line and logs `aborted`, as it does when the
  request ends during the first call.
- 2026-12-09, Task 6: for "Write new texts", the second request replaces the
  first answer, which is the text it must differ from; the attempt's other
  post goes beside it again.
- 2026-12-09, Task 6: the log's `flags` still counts the captions' notes
  only, the new one among them; a story text's note isn't in it, as before.
- 2026-12-09, Task 6: a replayed model now answers its first posts call with
  the recording and each rewrite call after it with the next second request;
  with none recorded, that call fails. So the older recordings replay to
  their first texts, with the note on the five posts.
- 2026-12-09, Task 7: a second request is its own metered action,
  `partFixes`, tied to the posts' model and to no owner limit, so it takes
  from the app's daily pool and from nothing else. The three routes hand the
  run a `takeFix`; the evals and the tests hand none, and always ask. When
  the usage store can't be reached, a text request is let through, as
  today: so is a second request.
- 2026-12-09, Task 8: a fixture file is `{ modelId, promptVersion,
  recording, fixes? }`: the step's first posts call, then its second
  requests in the order they were made. `postsFixture` builds it and
  `replayOf` hands it to a replayed model; the replay tests, `eval:posts` and
  `eval:images` all go through them. The plan had the test of the recorded
  posts fail first; it couldn't on its own, since the run already set the
  note, so the helpers' own tests are the ones that failed first.
- 2026-12-09, Task 8: `eval:posts --record` doesn't save a step in which a
  posts call was cut (started and never finished): a second request missing
  from the file would shift the ones after it onto the wrong post. It says
  so and the run is made again. Its last line counts the requests made.
- 2026-12-09, Task 8: the older recordings replayed through the script, with
  no request: the five posts of the Goal print their note and their record,
  the seven others and both new texts none.
- 2026-12-09: Graft's map was empty in this worktree. `graft build
  --no-ignore` built it, but its server still answers from an empty map until
  it is reconnected, so the files were read directly.

## RED

- Task 1, no laptop days on the legs (posts-reasons.test.ts): `Tests  2 failed | 28 passed (30)`

- Task 2, the reader (posts-parts.test.ts): `Test Files  1 failed (1)`, `Tests  no tests` (no module yet); then, for a line break between an ache word and a body word, `Tests  1 failed | 35 passed (36)`
- Task 3, a post's fault and its note (posts-parts, posts-edit, posts-card-parts, posts-section): `Test Files  4 failed (4)`, `Tests  20 failed | 158 passed (178)`
- Task 4, the prompt (posts-reasons-prompt, posts-prompt, posts-run): `Test Files  2 failed | 1 passed (3)`, `Tests  12 failed | 140 passed (152)`; then, for the sentence that says what each line under "### Reasons" holds, `Tests  1 failed | 27 passed (28)`
- Task 5, the second request (posts-part-fix.test.ts): `Test Files  1 failed (1)`, `Tests  no tests` (no module yet)
- Task 6, the run (posts-run, posts-log): `Test Files  2 failed (2)`, `Tests  18 failed | 47 passed (65)`
- Task 7, the pool (usage-meter, posts-route-fix): `Test Files  2 failed (2)`, `Tests  7 failed | 14 passed (21)`
- Task 8, the fixtures (posts-fixtures-replay.test.ts): `Test Files  1 failed (1)`, `Tests  12 failed | 21 passed (33)`

## GREEN

- Task 1 (posts-reasons.test.ts): `Tests  30 passed (30)`
- Task 2 (posts-parts.test.ts): `Tests  36 passed (36)`
- Task 3 (the four files and i18n-messages): `Test Files  5 passed (5)`, `Tests  185 passed (185)`
- Task 4 (the three files): `Test Files  3 passed (3)`, `Tests  153 passed (153)`; the whole suite, `Test Files  141 passed (141)`, `Tests  2536 passed (2536)`
- Task 5 (posts-part-fix.test.ts): `Test Files  1 passed (1)`, `Tests  17 passed (17)`
- Task 6 (posts-run, posts-log): `Test Files  2 passed (2)`, `Tests  65 passed (65)`; the whole suite, `Test Files  142 passed (142)`, `Tests  2570 passed (2570)`
- Task 7 (usage-meter, posts-route-fix, posts-route, usage-routes): `Test Files  4 passed (4)`, `Tests  68 passed (68)`
- Task 8 (posts-fixtures-replay.test.ts): `Test Files  1 passed (1)`, `Tests  33 passed (33)`
