# A wink in the answer: journal

## Calls made along the way

- 2026-12-12: shown three ways to write the second sentence of the 🛵 line on
  their own Sen post (the next morning, the bed right there, a wink), the
  maintainer picked the wink: "Number 3". Shown it on three more Sen posts:
  "Yes, as they are", then "we must do the same for svarga".
- 2026-12-12: the builder check asked three questions, settled in the spec
  before approval: the prompt quotes no wink; stayIn's "the answer says they
  don't have to go anywhere" goes; the replay test holds each recording's
  records, a `photo:` miss included.
- 2026-12-12: the photo's words (Task 1), Claude's calls: "hand" and "finger"
  count only after her, his, their, the therapist's or skilled, expert, warm,
  strong, gentle, firm; "palm", "thumb" and "elbow" never right after "your";
  "palm trees", "beach towel", "yoga mat", "smoothie bowl" and "midnight oil"
  are no photo. A treatment's short name is no photo when the listed word is
  itself a word of one treatment name and a word next to it is of the same
  name ("Lulur scrub", "stone massage"). The plan said any listed word after
  any treatment word; "deep stretch" would then have gone unseen, "Deep Tissue
  Tension Release" being a treatment.
- 2026-12-12: the test helper's model post said "Warm oil and slow hands":
  "oil" being a photo word, every run test with Svarga's profile would have
  asked again. It says "Slow hands after a day in Canggu" now.
- 2026-12-12: the first `posts-27` recording asked again for two winks over
  nothing: "the stone steps" of the Marble Mountains, and "Your back finally
  stretches out after hours in a seat". The list holds "stones" only, the
  set-ups' plural, and a verb followed by "out" with no object after it is
  the guest's own body ("she stretches out your legs" still counts).
- 2026-12-12: the first round failed the spec's pass rule. Sen's laptop offer
  post kept "with warm oil" after its second request: the model, not told why
  it was asked again, gave the same words back. Three of the 14 answers ended
  on no wink: "Side by side, your shoulders finally drop" twice (Sen, two of
  you), "Your paddle board can rest while your back does the work" (Svarga,
  muddled). So the words changed, as the spec allows: `posts-28` says a plain
  result, the body resting or loosening, is no wink, and a wink reads right at
  a glance; a second request for the photo names its words under
  "### Asked again", before the offer's block. The spec said "the same
  request"; without the words it was a request spent for nothing.
- 2026-12-12: in the second round, the model put its 😊 after the answer's
  first sentence of both Sen Christmas posts, and the wink on a line of its
  own: code dropped the wink as a fourth paragraph (`posts/clear-structure`).
  Code now joins an answer of one sentence and a line of one sentence that
  asks nothing. Sen's Christmas plan was recorded again so its recording
  holds what code does now.
- 2026-12-12: the spec says `posts-27`; the prompt is `posts-28` since the
  first round's verdict (on facts, the code beats the spec).
- Spent on 2026-12-12: 23 Flash-Lite requests, no image. First round 13: the
  plan 4 (two second requests over the false alarms) and 2 (Svarga's call cut,
  "finish other"), the offer 3 (one second request), Christmas 2, new texts 2.
  Second round 10: the plan 2, the offer 2, Christmas 2, Sen's Christmas again
  2 (one 503 "high demand"), new texts 2.

### The follow-up branch, `claude/couple-wink-first-sentence`

- 2026-12-12: after #74 was merged into `develop`, the maintainer asked why
  Sen's couple post still ended on "Your shoulders finally drop" and why
  first sentences still ran past 12 words, and asked for the fixes "in a new
  PR". Tasks 6 to 8: the first sentence loses "for a" and the treatment's
  name, a plain result is asked again, a couple wink is about the two of
  them, prompt `posts-29`.
- 2026-12-13: the first `posts-29` recordings (plan, offer, Christmas: 9
  requests) still held both faults, and the photo in two answers: the spec
  was amended ("Amended after the posts-29 recordings"), Tasks 10 to 13.
- 2026-12-13, Task 12, Claude's call: the run test's second text got its own
  question, because new texts that repeat the first text's question are
  refused. On 2026-12-14 that same rule threw away a real second answer
  (below).
- 2026-12-13: the second `posts-29` recordings (plan 3, offer 2, Christmas 2,
  new texts 2: 9 requests) left three sentences of 13 to 15 words that code
  couldn't shorten. The spec was amended ("Amended after the second posts-29
  recordings"), and the maintainer capped the test: "Ok for 4 more calls but
  not more". Claude's call: the recorded first answers stay, and only their
  second requests are asked again (`--second`), where a whole new recording
  could cost 7.
- 2026-12-13, request 1 of 4 (Svarga's plan): cut by Google after 1.2
  seconds, nothing saved. The eval now prints why a call was cut.
- 2026-12-13, request 2 of 4 (Sen's couple new texts): "Your shoulders and
  neck finally let go together", 8 words and no wink, which code took for a
  wink. "together" joined the plain result's filler words (the spec: the
  lists may grow). The request had asked for shorter sentences and said
  nothing of the wink: the spec was amended ("Amended after the first of the
  four requests"), approved on 2026-12-14 ("Yes, approve it").
- 2026-12-14, Claude's call: the new request line ("says the same in
  sentences of at most 12 words, and still ends on a wink") is used when it
  stands alone under "### Asked again". After a line that asks for a new
  wink, the first form stays: there is no wink to keep.
- 2026-12-14: code's "brings a" trim shortened Svarga's laptop answer with no
  request: "A therapist comes to your hotel room tonight."
- 2026-12-14, request 3 of 4 (Sen's couple new texts): "Two therapists
  arrive at your An Thuong hotel room. Both of you finally put the mountains
  down." Code threw it away, because it kept its question. The spec was
  amended ("Amended after the last two requests"), approved the same day
  ("Yes, approve it"): code now keeps that answer, with no new request.
- 2026-12-14, request 4 of 4 (Svarga's surf new texts): "Your surfed-out
  shoulders get a rest before sunset.": the shoulders on an image of the
  back, and a plain result. Code kept the first text and recorded its
  sentence of 15 words.
- Spent on this branch: 22 Flash-Lite requests, no image. 2026-12-13: 9, 9,
  then 2 (one cut); 2026-12-14: 2. The maintainer's 4 are used up.
- 2026-12-14: after the final review, the maintainer asked for the review's
  minor findings and for questions within 12 words, here. Claude's call: both
  on this branch, in this PR, as two additions to this spec ("Amended after
  the final review", "Amended for questions past 12 words"), approved
  together ("Yes, approve both") with 2 requests to test, 1 more only for a
  cut one.
- 2026-12-14, Claude's call: the prompt test "asks again for a long sentence
  alone, and for its wink to stay" now gives its post Svarga's recorded
  two-sentence caption; the helper's default caption had no answer, so the
  one-sentence wording applied.
- 2026-12-14, the question requests (3 allowed: 2, and 1 more for a cut
  one). Request 1, Sen's offer: cut by Google ("This model is currently
  experiencing high demand"), nothing saved. Request 2, the same, three
  minutes later: a good question, "Tired arms and hands after laptop days in
  Da Nang?", but the answer rewritten though asked to keep it, its wink
  naming the photo ("Your keyboard fingers trade typing for warm oil"); code
  kept the first text. Request 3, Sen's Christmas: "Tired hands and stiff
  arms after days on your laptop?", the place moved into the answer ("your
  Da Nang hotel room"); code kept it.
- 2026-12-14: both long questions wrote "days of work on your laptop". The
  spec was amended ("Amended after the question requests"), approved ("Yes,
  approve it"): code takes "of work" out of a question past 12 words. Sen's
  offer question became "Stiff arms and hands after days on your laptop in
  Da Nang?" (12 words) from the recording, with no request.
- Spent since: 3 Flash-Lite requests, no image; 25 on this branch.
- 2026-12-14: a second fresh review, of the minor fixes and the question
  rules, found one important fault: the question line ("its answer stays as
  it is") contradicts the second request's system prompt ("reuse no
  sentence"), which explains request 2. The spec was amended ("Amended after
  the second final review"), approved ("Yes, approve it"): a post asked again
  for its question alone keeps its first answer under the fresh question when
  the fresh text doesn't fit, and a photo verb is the therapist's when the
  therapist opens its sentence.

## RED

Task 1, the photo's words:

```
 Test Files  1 failed (1)
      Tests  no tests
```

Task 2, the second request:

```
 Test Files  4 failed (4)
      Tests  13 failed | 92 passed (105)
```

Task 3, the prompt and the samples:

```
 Test Files  2 failed (2)
      Tests  12 failed | 37 passed (49)
```

The first round's false alarms:

```
 Test Files  1 failed (1)
      Tests  2 failed | 15 passed (17)
```

`posts-28` and the second request's words:

```
 Test Files  2 failed (2)
      Tests  8 failed | 97 passed (105)
```

An answer split over two lines:

```
 Test Files  1 failed (1)
      Tests  2 failed | 24 passed (26)
```

Task 6, the first sentence within 12 words:

```
 Test Files  1 failed (1)
      Tests  2 failed | 34 passed (36)
```

Task 7, a plain result:

```
 Test Files  4 failed (4)
      Tests  8 failed | 96 passed (104)
```

Task 8, `posts-29`:

```
 Test Files  2 failed (2)
      Tests  10 failed | 100 passed (110)
```

Task 10, the guest's own body:

```
      Tests  1 failed | 26 passed (27)
```

Task 11, a plain result read wider:

```
      Tests  2 failed | 26 passed (28)
```

Task 12, a couple wink about one part of the body:

```
 Test Files  4 failed (4)
      Tests  14 failed | 213 passed (227)
```

Task 13, "with a" and the photo:

```
 Test Files  2 failed (2)
      Tests  4 failed | 108 passed (112)
```

Task 15, a sentence past 12 words:

```
 Test Files  5 failed (5)
      Tests  11 failed | 190 passed (201)
```

Task 16, `--second`:

```
 Test Files  1 failed (1)
      Tests  3 failed (3)
```

"together" is a plain result:

```
 Test Files  1 failed (1)
      Tests  1 failed | 39 passed (40)
```

Task 18, the request keeps the wink:

```
 Test Files  2 failed (2)
      Tests  2 failed | 156 passed (158)
```

Task 19, "brings a":

```
 Test Files  1 failed (1)
      Tests  2 failed | 42 passed (44)
```

Task 21, a second answer may keep its question:

```
 Test Files  2 failed (2)
      Tests  4 failed | 194 passed (198)
```

Task 22, the final review's minor findings:

```
 Test Files  4 failed (4)
      Tests  7 failed | 198 passed (205)
```

Task 23, a question past 12 words (`longQuestion is not a function`, and no
request line or record yet):

```
 Test Files  4 failed (4)
      Tests  9 failed | 209 passed (218)
```

Task 25, "of work" out of a long question:

```
 Test Files  1 failed (1)
      Tests  2 failed | 49 passed (51)
```

The second review's offer post with no question:

```
 Test Files  1 failed (1)
      Tests  1 failed | 12 passed (13)
```

Task 26, the first answer kept and the therapist opening the sentence:

```
 Test Files  3 failed (3)
      Tests  4 failed | 151 passed (155)
```

## GREEN

Task 1:

```
 Test Files  2 passed (2)
      Tests  91 passed (91)
```

Task 2:

```
 Test Files  144 passed (144)
      Tests  2689 passed (2689)
```

Task 3:

```
 Test Files  144 passed (144)
      Tests  2699 passed (2699)
```

With the `posts-28` recordings:

```
 Test Files  144 passed (144)
      Tests  2712 passed (2712)
```

Task 6:

```
 Test Files  144 passed (144)
      Tests  2730 passed (2730)
```

Task 7:

```
 Test Files  145 passed (145)
      Tests  2754 passed (2754)
```

Task 8:

```
 Test Files  145 passed (145)
      Tests  2758 passed (2758)
```

Task 10:

```
 Test Files  145 passed (145)
      Tests  2760 passed (2760)
```

Task 11:

```
 Test Files  145 passed (145)
      Tests  2769 passed (2769)
```

Task 12:

```
 Test Files  145 passed (145)
      Tests  2785 passed (2785)
```

Task 13:

```
 Test Files  145 passed (145)
      Tests  2790 passed (2790)
```

Task 15, on the recordings then committed:

```
 Test Files  146 passed (146)
      Tests  2807 passed (2807)
```

Task 16:

```
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

"together" is a plain result:

```
 Test Files  3 passed (3)
      Tests  153 passed (153)
```

Task 18:

```
 Test Files  2 passed (2)
      Tests  158 passed (158)
```

Task 19:

```
 Test Files  1 passed (1)
      Tests  44 passed (44)
```

With the `posts-29` recordings and their tests:

```
 Test Files  147 passed (147)
      Tests  2815 passed (2815)
```

Task 21:

```
 Test Files  147 passed (147)
      Tests  2822 passed (2822)
```

Task 22:

```
 Test Files  147 passed (147)
      Tests  2831 passed (2831)
```

Task 23:

```
 Test Files  4 passed (4)
      Tests  218 passed (218)
```

```
 Test Files  147 passed (147)
      Tests  2840 passed (2840)
```

Task 25:

```
 Test Files  1 passed (1)
      Tests  51 passed (51)
```

With the question requests' recordings and their tests:

```
 Test Files  147 passed (147)
      Tests  2845 passed (2845)
```

Task 26:

```
 Test Files  3 passed (3)
      Tests  155 passed (155)
```

```
 Test Files  147 passed (147)
      Tests  2854 passed (2854)
```

## The recordings

`posts-28`, the 🛵 line as the owner sees it, under its question. None holds
a photo word, and none was asked again.

| Post | Question | Answer | Wink |
|---|---|---|---|
| Sen, plan, two of you | Tight shoulders and necks after exploring the Marble Mountains together? 🌸 | 🛵 Two therapists come to your Da Nang hotel room for a Couple Massage this afternoon. Your shoulders finally drop 😊 | no: a plain result |
| Sen, plan, long flight | A long flight in your back after landing in Da Nang? 🌺 | 🛵 A therapist comes to your An Thuong apartment tonight for a Thai Massage. Your back says goodbye to the airplane seat 😊 | yes |
| Sen, offer, laptop | Stiff arms and hands after days of work on your laptop in Da Nang? 🌸 | 🛵 A therapist comes to your hotel room for a Vietnamese Traditional Massage. Your screen-tired hands remember how to rest 😊 | yes |
| Sen, offer, day out | Sore legs after climbing the Marble Mountains today? 🌸 | 🛵 A therapist comes to your An Thuong apartment for a Thai Massage. Your walking boots can finally take a well-deserved break 😊 | yes |
| Sen, Christmas, laptop | Stiff arms and hands from days of work on your laptop in Da Nang? 🌸 | 🛵 A therapist comes to your hotel room for a Vietnamese Traditional Massage. Your keyboard can rest while your forearms finally loosen up 😊 | yes, mild |
| Sen, Christmas, day out | Sore legs after exploring Marble Mountains? 🌷 | 🛵 A therapist comes to your villa tonight for a Thai Massage. Those stone steps are behind you now 😊 | yes, mild |
| Sen, new texts, two of you | Tight shoulders and neck after climbing the Marble Mountains with the two of you? 🪷 | 🛵 Two therapists arrive at your An Thuong hotel room this afternoon for a Couple Massage. Both of you leave the mountain tracks behind on the tables 😊 | yes |
| Svarga, plan, day out | Sore back after a big surf at Echo Beach? 🌸 | 🛵 A therapist comes to your Canggu villa this afternoon for a Surf & Sport Recovery Massage. Your back can finally stop holding onto the waves 😊 | yes |
| Svarga, plan, laptop | Stiff arms and hands after days of laptop work in Seminyak? 🌺 | 🛵 A therapist comes to your Seminyak hotel room tonight for a Balinese Lulur Scrub & Massage. Your keyboard fingers can finally take the evening off 😊 | yes |
| Svarga, offer, staying in | Rain outside your Canggu villa window, and nowhere you need to be tonight? 🌸 | 🛵 A therapist comes to your villa room tonight for your Traditional Balinese Massage. Your arms and hands rest while the storm stays outside 😊 | yes, mild |
| Svarga, offer, long flight | Long flight bringing tired legs all the way to your Seminyak hotel room? 🌺 | 🛵 Two therapists come to your Seminyak hotel room tonight for your Four-Hands Massage. Your legs leave the journey behind as four hands work in sync 😊 | yes, then a bit of the photo ("four hands work in sync", in no list) |
| Svarga, Christmas, day out | Sore back after a long surf session in Canggu? 🌺 | 🛵 A therapist comes to your villa tonight. Your board stays on the rack while your back loosens up 😊 | yes |
| Svarga, Christmas, staying in | Tired of going out in the rain in Seminyak tonight? 🌷 | 🛵 Two therapists come to your room this evening. The wet streets can wait while your shoulders finally rest 😊 | yes |
| Svarga, new texts, day out | Tight back after catching waves at Echo Beach today? 🌸 | 🛵 A therapist comes to your Canggu villa this afternoon for a Surf & Sport Recovery Massage. Your board can rest while your back does the same 😊 | yes |

Against the spec's pass rule, this second round fails too: 0 of 14 first
answers described their photo (at most 2) and none still does, but Claude
reads a wink in 13 of 14, not in every answer ("Your shoulders finally
drop"). Three more winks end on the plain-result clause `posts-28` asks to
leave out: "while your forearms finally loosen up", "while your back loosens
up", "while your shoulders finally rest". As the spec says, after this
second round the answers went to the maintainer as they are.

Lines code dropped past a two-sentence answer, in both rounds: the image
set-up's props ("Two surf boards lean quietly by the far balcony door.", "A
small suitcase sits closed by the hallway door.", Sen's `posts-28` plan),
"Your therapist is on her way." and "Two therapists are on their way.", and
the treatment's name alone (twice).

Seen on the way, out of scope: first sentences of 13 to 15 words (the rule
asks 12 at most), and a model typo in the first round ("An Thuung"), gone
from the second.

The first round, `posts-27`, for the record: Sen "Side by side, your
shoulders finally drop while the city stays outside"; "Your back stretches
out and leaves the journey behind"; "with warm oil. The screen can wait; your
arms won't" (kept with its photo word); "The steps are done; your legs can
rest"; "Your keyboard can rest while your fingers finally do"; "The stone
steps are behind you, and the evening is yours"; new texts "Side by side,
your shoulders finally drop". Svarga "Your paddle board can rest while your
back does the work"; "Your keyboard will forgive you by morning"; "Your arms
and hands finally put down the keys"; "Your legs forget the hours in the
air"; "Your back forgives the waves"; "The storm stays outside"; new texts
"Your surfboard gets a break while your spine stops keeping score".

### `posts-29`, as code keeps them (2026-12-14)

The follow-up's recordings, replayed through the branch's code: the 🛵 line
as the owner sees it, under its question. No couple wink is about one part
of the body, no answer ends on a plain result or describes its photo, no
question passes 12 words, and one sentence passes 12 words, recorded.

| Post | Question | Answer | Code's records |
|---|---|---|---|
| Sen, plan, two of you | Did the two of you hike up the Marble Mountains today? 🌸 | 🛵 Two therapists come to your Da Nang hotel room this afternoon. You and your friend can compare notes on who needed it most 😊 | the treatment taken out of a first sentence of 15 words; a plain result asked again |
| Sen, plan, first night | Stiff back after that long flight to Da Nang? 🌺 | 🛵 A therapist comes to your Son Tra apartment tonight. Your back lets go of the journey 😊 | |
| Sen, offer, laptop | Stiff arms and hands after days on your laptop in Da Nang? 🌸 | 🛵 A therapist comes to your hotel room. Your tired fingers finally get a break from the keyboard 😊 | "of work" taken out of a question of 14 words |
| Sen, offer, day out | Tired legs after exploring the Marble Mountains in Da Nang? 🌺 | 🛵 A therapist comes to your apartment. Your legs get a good stretch after the stone steps 😊 | |
| Sen, Christmas, laptop | Tired hands and stiff arms after days on your laptop? 🌸 | 🛵 A therapist comes to your Da Nang hotel room today. Your keyboard rests while your muscles loosen 😊 | a question of 13 words asked again, after "of work" went from 15 |
| Sen, Christmas, day out | Sore legs after climbing the Marble Mountains today? 🌸 | 🛵 A therapist comes to your Da Nang villa tonight. Your hiking boots stay by the door while your muscles stretch out 😊 | |
| Sen, new texts, two of you | Did both of you climb the Marble Mountains this afternoon? 🌺 | 🛵 Two therapists arrive at your An Thuong hotel room. Both of you finally put the mountains down 😊 | a sentence of 15 words asked again |
| Svarga, plan, day out | Stiff back after catching waves along Echo Beach? 🌸 | 🛵 A therapist comes to your Canggu villa. The board rests outside while your muscles forget the paddle out 😊 | the treatment taken out of a first sentence of 13 words |
| Svarga, plan, laptop | Long hours on the laptop in Seminyak typing away? 🌺 | 🛵 A therapist comes to your hotel room tonight. The screen stays closed as your arms and hands finally slow down 😊 | "brings a" treatment "to" became "comes to" (13 words) |
| Svarga, offer, staying in | Rain outside your Canggu villa tonight, and you would rather stay in? 🌼 | 🛵 A therapist comes to your Canggu villa room this evening. Your hands and arms get to rest while the rain falls outside 😊 | |
| Svarga, offer, first night | Heavy legs after your long flight to Bali? 🌷 | 🛵 Two therapists come to your Seminyak hotel room tonight. Your legs finally forget the long hours in the air 😊 | |
| Svarga, Christmas, day out | Stiff back after the surf at Echo Beach? 🌺 | 🛵 A therapist comes to your Canggu hotel room this evening. Your surfboard gets a rest while your back follows suit 😊 | |
| Svarga, Christmas, staying in | Tired shoulders because it's raining outside and you stayed in? 🌺 | 🛵 Two therapists come to your Seminyak villa this evening. Your laptop can wait while your shoulders catch a break 😊 | |
| Svarga, new texts, day out | Tight back from surfing the waves off Pererenan today? 🌸 | 🛵 A therapist comes directly to your Canggu villa. Your board takes a well-earned break on the rack while your muscles do the same 😊 | the treatment taken out of a first sentence of 14 words; a sentence of 15 words, kept: the last request named the shoulders on an image of the back |

The two laptop questions of 14 and 15 words seen here were fixed after (the
amendments for questions past 12 words and after the question requests); the
table shows them as code keeps them now.

## The final review

2026-12-12, a fresh reviewer on the whole branch: no critical finding, two
important ones, both fixed with a failing test first (`pnpm test`: 144 files,
2723 tests):

- The join of a split answer took any one-sentence line after a
  one-sentence answer (a treatment name, the booking line, hashtags, the
  hours), against 2.26's "any paragraph past them goes", and ran a line with
  no stop into the next. It now joins only the shape the model wrote, read
  before the emojis go, adds the stop, and records the join (the spec's
  amendment).
- The guest's own palms and thumbs read as the photo when a word stood after
  "your" ("your scrolling thumbs"). Who acts is now read back to the
  sentence's start; with it, "her hands massage" (beside "Four-Hands
  Massage") and "she stretches out tired legs" are found, a minor finding
  graded up: they are the very lines this item removes.

Its four minor findings, fixed the same day at the maintainer's word ("Yes,
fix them"), with a failing test first for each behaviour (`pnpm test`: 144
files, 2726 tests):

- The test that an offer post's first paragraph is never read held no photo
  word since "stone" went. Its first paragraph now says "with warm oil", and
  the test fails if code reads it.
- Plausible winks cost a needless second request: "nothing pressing", "the
  home stretch", "coconut palms", "your bowl of pho", "your pillow", "the
  pool towel", "the temple stones" are now ordinary phrases.
- A single "stone" went unseen: it now counts for a business with a stone
  treatment only, its "stone steps" staying a place's. Sen and Svarga have
  none.
- The faults' check lived in both the hold-back and the ask, and the words'
  quoting in two files: one `secondFault`, one `quoted`.

Still untested: how the real model answers `### Asked again`, no recorded
answer holding a photo word.

### The follow-up branch

2026-12-14, a fresh reviewer on the whole follow-up branch, on the most
capable model: no critical finding, two important ones, eleven minor ones,
"Ready to merge? With fixes."

Its two important findings, fixed the same day with a failing test first for
each (`pnpm test`: 147 files, 2824 tests):

- An answer that opened on "Your therapist" lost its place: code took "Your"
  for the guest's place, and "Your therapist comes to your An Thuong hotel
  room with warm oil." became "Your therapist comes.". A "to" before "you"
  or "your" is now the place itself.
- Reading back to the sentence's start, meant for what the guest's body does,
  also hid the therapist's palms and thumbs: "Your back gets two warm palms."
  read as the guest's. Palms, thumbs and elbows keep the rule of three words.

```
 Test Files  2 failed | 1 passed (3)
      Tests  2 failed | 146 passed (148)
```

```
 Test Files  3 passed (3)
      Tests  148 passed (148)
```

The eight recordings replay the same. A test title the second-answer rule
made false was renamed. Ten minor findings are left as they are: "brings a
Four-Hands Massage to life" would become "comes to life"; a name followed by
more words ("for the Couple Massage you both earned") leaves a broken
sentence; a double stop after "p.m."; "to press pause" read as the photo;
"go", "free" and "feel" making a plain result ("Your feet can go out again
tonight"); "two" anywhere in a couple wink escaping the one-part rule; "to
knead your shoulders" missed in a second sentence (as on `develop`); the words
line telling a one-sentence answer to "still" end on a wink; two sentence
splitters; and `--second --record` with no second request dropping older
ones.

### The minor fixes and the question rules

2026-12-14, a second fresh reviewer, on the commits after the first review:
no critical finding, one important, ten minor ones, "Ready to merge? With
fixes."

- The important one, fixed after the spec was amended: the question line
  asks the model to keep the answer, while the second request's system prompt
  tells it to reuse no sentence; on Sen's offer post it rewrote the answer.
  A post asked again for its question alone now keeps its first answer under
  the fresh question when the fresh text doesn't fit.
- Fixed with the same amendment: "Your turn to stretch out" and "Your chance
  to press snooze" read as the photo (a verb after "to"), and "She comes to
  your villa and kneads your shoulders" went unseen. A photo verb is now the
  therapist's when the therapist opens its sentence.
- Fixed with no change to the spec: an offer post with no question read its
  answer as the question; Sen's offer recording kept a second request code no
  longer makes (removed by hand, the recording otherwise the same); four
  tests; stale comments; a scenario whose example code now shortens first.
- Left as they are: an abbreviation ("Mt. Batur", "8 p.m.") splits a
  question and hides its length, which is lenient only; "of work" is the
  only phrase code cuts from a question; "8 p.m.!" keeps its "!".

The eight recordings replay the same.

## The maintainer's verdict

2026-12-12, shown the 14 answers above, Sen's first, with "Your shoulders
finally drop" marked as no wink: "Yes, as they are".

2026-12-14, the follow-up branch: shown the 14 `posts-29` answers as code
keeps them, then the two laptop posts that changed after (Sen's offer, its
question cut to "Stiff arms and hands after days on your laptop in Da
Nang?", and Sen's Christmas, its question and answer from the model's second
answer): "Yes, as they are".
