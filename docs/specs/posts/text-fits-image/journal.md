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
- 2026-12-09: the order with roadmap 2.29 is settled. Its spec is approved
  (`22d000b` on `claude/christmas-offer-code`) and it is planned and built
  only after this item is merged into `develop`. It will record the two
  Christmas plans again on top of this change, so they are recorded here as
  the plan says. Its code line sits under an offer post's first line and is
  taken off before a caption is read again, so the reading of the question
  and of the parts of the body never sees it. In 2.29 a Christmas question
  no longer names Christmas; this item's Christmas recordings still follow
  today's rule.
- 2026-12-09, Task 9: the whole-branch review was started before the
  recordings: a finding in the prompt or in the run would otherwise mean
  recording again.
- 2026-12-09, Task 9: the maintainer's OK for the run, "Yes, record now", and
  the text key line copied into this worktree by them.
- 2026-12-09, Task 10: the spec's scenarios were gone through one by one
  against the tests. One had no test of its own words, "Words that are not
  the guest's body": its sentence is now in the reader's tests, and passed
  at once.
- 2026-12-09: Graft's map was empty in this worktree. `graft build
  --no-ignore` built it, but its server still answers from an empty map until
  it is reconnected, so the files were read directly.

## The recordings, `posts-24` (2026-12-09)

Ten Flash-Lite requests in all (`gemini-3.5-flash-lite`), no image, no call
cut: the two plans, the two offer plans, the two Christmas plans and the two
new texts, and two of them made a second time. Sen's first Christmas plan
asked "Stiff hands and arms after days of work on your laptop in Da Nang?",
with no Christmas in it, which the Christmas offer's replay test requires
(its two answers also ran to 24 and 21 words). Sen's first new texts gave
back its story text word for word, which the new-texts test refuses. Both
were recorded again, inside the 10 to 15 requests asked for, and kept.

**No second request was made**: no first text named another part of the body
than its image. So no fixture holds a `fixes`, and the second request is held
by the unit tests only.

| Post | Reason | Its image shows | Its question | The question names | The rest names | The story text names | Asked again | Note |
|---|---|---|---|---|---|---|---|---|
| Sen, no offer, 1 | twoOfYou | shoulders and neck | "Are both of you carrying tight shoulders after climbing the Marble Mountains?" | shoulders | shoulders | shoulders | no | no |
| Sen, no offer, 2 | firstNight | back | "Stiff back from a long flight into Da Nang?" | back | back | none | no | no |
| Sen, offer, 1 | laptop | arms and hands | "Stiff arms and hands after days of work on your laptop in Da Nang?" | arms, hands | arms, hands | (the offer line) | no | no |
| Sen, offer, 2 | dayOut | legs | "Tired legs after exploring the Marble Mountains in Da Nang?" | legs | legs | (the offer line) | no | no |
| Sen, Christmas, 1 | laptop | arms and hands | "Stiff arms and hands after days of work on a laptop this Christmas?" | arms, hands | arms, hands | (the offer line) | no | no |
| Sen, Christmas, 2 | dayOut | legs | "Tired legs after exploring the Marble Mountains this Christmas?" | legs | legs | (the offer line) | no | no |
| Svarga, no offer, 1 | dayOut | back | "Sore back after a long surf at Echo Beach?" | back | back | back | no | no |
| Svarga, no offer, 2 | laptop | arms and hands | "Tired arms and hands after days of laptop work in Seminyak?" | arms, hands | arms, hands | none | no | no |
| Svarga, offer, 1 | stayIn | arms and hands | "Stuck inside as the rain hits your Canggu villa?" | none | arms, hands | (the offer line) | no | no |
| Svarga, offer, 2 | firstNight | legs | "Sore legs after that long flight to Bali?" | legs | legs | (the offer line) | no | no |
| Svarga, Christmas, 1 | dayOut | back | "Stiff back after a surf at Echo Beach this Christmas?" | back | back | (the offer line) | no | no |
| Svarga, Christmas, 2 | stayIn | shoulders and neck | "Raining hard this Christmas and you would rather stay in your Canggu villa?" | none | shoulders, neck | (the offer line) | no | no |
| Sen, new texts | twoOfYou | shoulders and neck | "Did the two of you hike up the Marble Mountains and end up with aching shoulders and neck?" | shoulders, neck | shoulders | shoulders | no | no |
| Svarga, new texts | dayOut | back | "Tight back after your morning surf at Echo Beach?" | back | back | none | no | no |

| Check | `posts-21` and `posts-22` | `posts-24` |
|---|---|---|
| Posts whose first text names another part than their image | 5 of 12 | 0 of 12 |
| Second requests | (none existed) | 0 |
| Posts left with the note | (5, replayed through today's checks) | 0 |
| New texts that name another part | 0 of 2 | 0 of 2 |

The spec's bar is at most 2 of the 12 first texts and no note left: passed
on the first round. The three posts that had the fault now read: Sen's laptop
posts "Stiff arms and hands after days of work on your laptop…" (the image's
part, where they said the back, or the neck and shoulders), Svarga's surf
posts "Sore back after a long surf at Echo Beach?" and "Stiff back after a
surf at Echo Beach this Christmas?" (they said the legs), and the story text
of Sen's two-of-you post "Marble Mountains in your shoulders?" (it said the
legs).

Seen besides, not from this item:

- "Completely" in Sen's laptop offer post ("Your arms and hands loosen up
  completely") and in Svarga's new texts: a word the prompt bars.
- Sentences past 12 words: 18 in Sen's first-night answer, 18 and 17 in Sen's
  new texts (its question too), 15 and 14 elsewhere. A "Fix first" fault of
  2026-11-23, out of scope here.
- In the four plain posts the model still ends its caption on a third
  paragraph that is only a treatment's name, once another one's ("Surf &
  Sport Recovery Massage" under Sen's Couple Massage). Code drops it, as
  before.
- Svarga's Christmas post 1 says "your afternoon stays calm" on a night
  image: code records "describes the setting", and the light is the other
  one.

**The maintainer's verdict** (2026-12-09), on the 12 posts and the 2 new
texts, read from the replay: "Yes, they're right".

## The final review (2026-12-09)

A fresh reviewer read the whole branch up to the fixtures' commit
(`7b27fca..a838b34`), before the recordings were made, so that a fix
wouldn't mean recording twice. Its verdict: ready with fixes, nothing
critical, and no finding that touches the prompt, so the recordings stand.
It replayed the older recordings itself and found the same five posts.

Fixed in one pass, each with a test that failed first:

- **"Write new texts" could give back the owner's own words.** The second
  answer was only compared with the first one. It is now refused when it is
  the caption the owner asked to replace, or opens on its question: the
  first answer stays, with its note.
- **The reader raised false alarms.** It missed the image's own part in a
  list ("Stiff neck and lower back", "neck, shoulders, and back", "Back and
  shoulders tight", "your entire back and shoulders"), took "works on your
  feet and calves" for a text off a foot massage, and read idioms as parts
  ("Came back sore from…", "Put your feet up", "from your head to your
  toes", "a weight off your shoulders", "clear your head") and the
  therapist's own body ("with her forearms"). "Backache" and "headache" are
  now words of the back and the head.
- **After a second request, code's records and the log still described the
  text that went.** They now drop what was said of it, take what code said
  of the second text, and read the records about several posts together
  again on the final texts. What was said of an image prompt stays.
- **A slow answer from the pool could push the step past its 60 seconds**
  (by 2 at most). The request now gets what is left after the pool answered,
  and none starts once the owner is gone.
- **Two tests couldn't fail.** The test of the recorded posts now says
  outright: no fault, no note, no record, on the 12 posts and 2 new texts
  the maintainer accepted; so they hold the reader when its lists grow. With
  the older Svarga recording put back for a moment, it failed. The test of
  "the time that is left" for a second post now runs on a clock; with the
  time taken once for both posts, for a moment, it failed.
- A comment said no reason carries a list of parts any more: `laptop` still
  names the parts code can deal it, as the words to use. The three `posts-24`
  laptop questions named the arms and hands, so the prompt stays.

The spec gives "on your feet" among the set phrases that name nothing. Code
now reads it that way only as an idiom ("back on your feet", "a day on your
feet", "on your feet all day", "off your feet"): "works on your feet" names
the feet. The spec's words stay as approved.

Left as they are, for later:

- An offer post with no offer line (no treatment for it, or a line the owner
  edited away) has its question skipped by the reader; its answer is read.
- On a new attempt, a post held back lets the other tile show first as
  "Suggestion 1 of 1"; it moves to second place when the final line comes.
- A page loaded before the deploy refuses a final line that holds the new
  note, so that attempt fails on that phone. Only when a note is left; the
  owners reload once after the deploy.
- A fixture's second requests are kept by position: keep the post's id with
  each before the first one is recorded.
- Two lists of body words: `BODY_WORDS` (variety.ts) and `PART_WORDS`
  (parts.ts).
- The therapist's own body in a list ("with her palms, elbows and knees") is
  read as the guest's.
- Not proven by a real call: that the real model mends a text when asked
  again. No second request was needed in the ten recorded calls; the unit
  tests hold the path with made-up answers.

Set aside by the reviewer as outside the spec, and ruled on here:

- The note says "the image shows another part" on a suggestion with no image
  yet (images paused, or the month's images used up). It stands: the set-up
  is what any image made later will show.
- "Create new image" with an owner's hint for another part: the note is
  still read against the set-up, which a hint never changes.
- The alt text, the plan's own image prompt, and "hips", "spine", "muscles"
  and "body" stay unread: the spec's known limits.
- An out-of-date post of an older batch is read again for its note with no
  edit, as it is for its price notes.
- A step the page lost is asked for again and counts a second attempt, a
  little likelier with a longer step: decision 0005's behaviour, as before.
- The owner guide's "Check the text" paragraph gives examples only, and is
  left as it is.
- `posts/generate-copy` ("No retry inside the step") and the usage counters'
  spec are not amended: this spec states the exception.
- A second answer that opens like the attempt's other post is taken, as with
  "Write new texts" today, where code records it.
- A treatment renamed since an offer post was made keeps its old name in the
  post's line, which the reader then reads: rare.
- The two commits made during the review (the recordings with their version
  pins, and the maintainer's verdict) were checked here only: they are model
  answers, which the replay tests run through today's checks.

One call of the build itself, not noted above: the plan was not put to the
maintainer for a review of its own before the build. AGENTS.md names one
gate, the approved spec.

## RED

- Task 1, no laptop days on the legs (posts-reasons.test.ts): `Tests  2 failed | 28 passed (30)`

- Task 2, the reader (posts-parts.test.ts): `Test Files  1 failed (1)`, `Tests  no tests` (no module yet); then, for a line break between an ache word and a body word, `Tests  1 failed | 35 passed (36)`
- Task 3, a post's fault and its note (posts-parts, posts-edit, posts-card-parts, posts-section): `Test Files  4 failed (4)`, `Tests  20 failed | 158 passed (178)`
- Task 4, the prompt (posts-reasons-prompt, posts-prompt, posts-run): `Test Files  2 failed | 1 passed (3)`, `Tests  12 failed | 140 passed (152)`; then, for the sentence that says what each line under "### Reasons" holds, `Tests  1 failed | 27 passed (28)`
- Task 5, the second request (posts-part-fix.test.ts): `Test Files  1 failed (1)`, `Tests  no tests` (no module yet)
- Task 6, the run (posts-run, posts-log): `Test Files  2 failed (2)`, `Tests  18 failed | 47 passed (65)`
- Task 7, the pool (usage-meter, posts-route-fix): `Test Files  2 failed (2)`, `Tests  7 failed | 14 passed (21)`
- Task 8, the fixtures (posts-fixtures-replay.test.ts): `Test Files  1 failed (1)`, `Tests  12 failed | 21 passed (33)`
- The final review's fixes: new texts and the owner's own words (posts-run), `Tests  2 failed | 62 passed (64)`; the reader's false alarms (posts-parts), `Tests  16 failed | 56 passed (72)`; a slow pool and an owner gone (posts-part-fix), `Tests  2 failed | 18 passed (20)`; which posts were replaced (posts-part-fix), `Tests  6 failed | 14 passed (20)`; the records after a second request (posts-run), `Tests  3 failed | 64 passed (67)`

## GREEN

- Task 1 (posts-reasons.test.ts): `Tests  30 passed (30)`
- Task 2 (posts-parts.test.ts): `Tests  36 passed (36)`
- Task 3 (the four files and i18n-messages): `Test Files  5 passed (5)`, `Tests  185 passed (185)`
- Task 4 (the three files): `Test Files  3 passed (3)`, `Tests  153 passed (153)`; the whole suite, `Test Files  141 passed (141)`, `Tests  2536 passed (2536)`
- Task 5 (posts-part-fix.test.ts): `Test Files  1 passed (1)`, `Tests  17 passed (17)`
- Task 6 (posts-run, posts-log): `Test Files  2 passed (2)`, `Tests  65 passed (65)`; the whole suite, `Test Files  142 passed (142)`, `Tests  2570 passed (2570)`
- Task 7 (usage-meter, posts-route-fix, posts-route, usage-routes): `Test Files  4 passed (4)`, `Tests  68 passed (68)`
- Task 8 (posts-fixtures-replay.test.ts): `Test Files  1 passed (1)`, `Tests  33 passed (33)`
- Task 9, the `posts-24` recordings (posts-fixtures-replay.test.ts): `Test Files  1 passed (1)`, `Tests  33 passed (33)`; `pnpm check`: `Test Files  143 passed (143)`, `Tests  2590 passed (2590)`
- Task 10, the phone tests (Playwright, the whole suite, on port 3117 from a scratch config, with a text key that isn't real): `73 passed`, `1 skipped`
- The final review's fixes, `pnpm check`: `Test Files  143 passed (143)`, `Tests  2621 passed (2621)`
- The phone tests again, on the final code: `73 passed`, `1 skipped`
- Task 10, the last `pnpm check`, after the spec's own sentence was added to the reader's tests: `Test Files  143 passed (143)`, `Tests  2622 passed (2622)`; the four replays print no note and no record of a part
