---
title: "Text fits its image"
description: "For a spa that comes to its guests, a post's text never names another part of the body than its image shows. The image decides and the text adapts: the prompt gives each post its part of the body in plain words, for every reason and for the story text; a laptop post may name the arms and hands, and a legs massage never speaks of laptop days. Code reads the question, the rest of the caption and the story text, asks once more for the text of a post that names another part, and puts a note on the post when it still does. No image is changed or made twice."
status: approved
approved: { by: siegfried.bozza@protonmail.com, at: 2026-12-09T19:55:39Z }
date: "2026-12-09"
---

# Text fits its image

## Goal

For Sen and Svarga, code deals what each image shows before the text model
writes a word: the treatment, the guests, and the part of the body the hands
work on. The model is told, and the image is made from code's deal. Still,
the text names another part of the body in 5 of the 12 recorded posts
(`posts-21` and `posts-22`):

| Post | Its text says | Its image shows |
|---|---|---|
| Sen, Christmas offer, laptop | "Stiff back from days of laptop work this Christmas in Da Nang?" | the arms and hands |
| Sen, offer, laptop | "Stiff neck and shoulders after days of work on your laptop in Son Tra?" | the arms and hands |
| Svarga, Christmas offer, a surf | "Sore legs after a long surf at Echo Beach this Christmas?" | the back |
| Svarga, no offer, a surf | "Tired legs after catching waves at Echo Beach?", and its story text | the back |
| Sen, no offer, two of you | its story text only: "Marble Mountains in your legs?" | the shoulders and neck |

The maintainer listed it under "Fix first" on 2026-11-23, and saw it again on
2026-12-09 in the Christmas recordings. A guest who reads "Sore legs" under a
photo of a back massage sees a post nobody checked.

Two things cause it:

- The laptop rule and the deal disagree. `posts/reasons-to-book` lets a laptop
  post's image show the arms and hands, and tells its question to name "neck,
  shoulders or back". The model follows the rule.
- The part of the body is two or three words in the middle of a long set-up
  line. After a surf or a climb, the model writes the part it expects: the
  legs.

The maintainer's calls, on 2026-12-09:

- The image decides and the text adapts: "I would rather adapt the text to
  the images". Also on a new suggestion, whose image isn't made yet: "Text
  always adapts".
- A laptop post may show the arms and hands: "only a legs massage should not
  speak of 'laptop days'".

So this item tells the model each post's part of the body in plain words, has
code read what the text names, asks once more for a text that names another
part, and tells the owner when it still does. The image never changes, and
none is made twice.

## Behaviour

### Who it is for

The posts of a business that comes to its guests: those with a reason to book
(`posts/reasons-to-book`). Every other business keeps today's posts, its
prompt (`posts-23`) and its recordings.

### The image decides

Code deals the part of the body as today (reasons-to-book, "How code deals
them"), and the image shows it. On the Christmas images of 2026-12-09, Sen's
laptop post showed a hand massage and Svarga's surf post a back massage, as
dealt, whatever the plan's own image prompt said.

A laptop post keeps its three free parts: the shoulders and neck, the back,
the arms and hands. A legs massage never gets the laptop reason. A new
attempt already deals it that way. It now also holds when code gives a reason
to a post saved without one, for a caption update or new texts: never
`laptop` when its image shows the legs.

### What the model is told

The prompt for these businesses, `posts-22` today, becomes `posts-24`: the
other businesses' prompt already took `posts-23`.

- **Each post's part, in plain words.** Under `### Reasons`, each post's line
  also says where the massage is: `1. dayOut: one guest, one therapist; the
  massage is on the back`. A caption update and new texts already send each
  post's `"bodyPart"`.
- **Every reason follows it.** The question of a `dayOut`, `twoOfYou`,
  `firstNight` or `laptop` post names that part, in its own word, and the
  reasons no longer carry a list of their own: `firstNight` loses "a stiff
  back, neck or legs", and `laptop` loses "neck, shoulders or back". A laptop
  question on the arms and hands names them, as Svarga's did: "Stiff arms and
  hands from days of laptop work in Seminyak?". A `stayIn` question still
  names its moment.
- **No other part, anywhere.** Whatever its reason, a caption or a story text
  that names a part of the guest's body names that one. Today's rule covers
  the captions of `dayOut`, `twoOfYou` and `laptop` posts only.
- **The samples show the form.** The five sample posts name parts of their
  own ("Sintra stairs in your calves?"). The prompt says a post takes its
  part from its own line, never from a sample.
- **New texts** keep the post's `"bodyPart"` whatever its reason. Today the
  rule names `dayOut` and `twoOfYou` only.

### What code reads

Code reads three texts of each post that has a reason: its question, the rest
of its caption, and its story text. An offer post's first line is code's own
and isn't read. Nor are the 📍, 🕑 and 👉 lines.

In each text, it looks for the words of a part of the guest's body, with
their plurals:

| Part | Words |
|---|---|
| back | back |
| shoulders and neck | shoulder, neck |
| legs | leg, calf, thigh, knee |
| feet | foot, ankle, heel, sole, toe |
| arms and hands | arm, forearm, hand, wrist, finger |
| head | head, scalp |

The lists may grow.

- Words that also mean something else (back, head, hand, arm, foot, heel,
  sole) count only as the guest's own: after "your", or next to a word for an
  ache (stiff, sore, tired, tight, aching, heavy). "Come back", "her hands"
  and "on foot" name nothing.
- The business's treatment names are taken out first: "Four-Hands Massage"
  and "Foot Reflexology" name no part.
- A few set phrases name nothing: "lie on your back", "on your feet", "from
  head to toe".

**A text names another part** when it names at least one part and none of
them is its image's. "Stiff neck and back after your flight?" fits an image
of the back. "Tired legs after your surf?" doesn't. A text that names no part
fits any image. A set-up of the whole body, saved before
`posts/normal-bodies`, is never read. *Claude's call.*

### The second request

When one of a post's three texts names another part, code asks the text model
once more for that post, by itself. It is the request "Write new texts"
makes: a new caption and a new story text for the same image, with the post's
reason, treatment, therapists and part of the body, its text as the words to
replace, and the attempt's other post beside it.

- The answer is checked as new texts are. If it is usable and none of its
  three texts names another part, it replaces the post's caption and story
  text. Otherwise the post keeps its first text, with a note (below).
- One second request a post, never a third.
- It runs wherever the model writes for an image: a new attempt (each of its
  two posts), "Write new texts" and "Update captions". *Claude's call: one
  rule for the three.*
- On a new attempt, a post whose text names another part isn't shown until
  this is settled: the owner never sees a text about to be replaced. The
  other post shows as today. *Claude's call.*
- The image, its set-up, the hashtags and the alt text stay.
- It runs inside the step's 60 seconds (decision 0005), one post after the
  other: each second request gets 20 seconds, or what is left of the 60 when
  that is less. With under 5 seconds left there is none. *Claude's call.*
- A second request that fails, is cut or runs out of time changes nothing:
  the post keeps its first text, with the note. It never fails the attempt.
  *Claude's call.*

### The note

A post whose text still names another part carries a note for the owner, like
the price and duration notes, under the text it is about (the caption or the
story text):

- English: `This text speaks of "legs", and the image shows another part of
  the body. Check it before posting, or tap "Write new texts".`
- Indonesian: `Teks ini menyebut "legs", padahal gambarnya menunjukkan bagian
  tubuh yang lain. Periksa sebelum memposting, atau ketuk "Tulis teks
  baru".`
- Vietnamese: `Nội dung này nhắc đến "legs", nhưng hình ảnh lại cho thấy một
  phần cơ thể khác. Hãy kiểm tra trước khi đăng, hoặc chạm "Viết chữ mới".`

The quoted words are the text's own, in English as the caption is. The
suggestion is marked "check", as with any note. *Claude's call, the wording
too.*

The note goes when new texts fit. A caption's note also goes when the owner
edits the caption so that it fits, and an owner's edit that names another
part gets the note, as an edit with a price that isn't on the website gets
the price note. A story text can't be edited in the app, as today: its note
goes with new texts, and the owner can change the words when pasting them in
Instagram. *Claude's call.*

### What it costs

- At most one more text request a post, only for a post whose text names
  another part: almost nothing on the prepaid text key. It counts in the
  app's daily pool of text requests (500 for the posts' model), never in the
  owner's counts of attempts, caption updates or new texts. With the pool
  empty there is no second request: the post keeps its text, with the note.
  *Claude's call.*
- It is the first time a posts step asks twice by itself.
  `posts/generate-copy` says "No retry inside the step", to save the free
  quota, and that still holds for a call that fails. This is a second request
  for a text that came back and doesn't fit its image, which the maintainer
  chose on 2026-12-09, knowing it costs one more text request.
- The owner waits a few seconds more for that post.
- No image request. An image is made once, as today.

### Code's records

`pnpm eval:posts` prints, with its other records:

- `part: post-1: asked again ("legs" on an image of the back)` when a second
  request replaced a text;
- `part: post-1: "legs" on an image of the back` when the post keeps its
  text, with the note.

The server log's line counts both, as `part_fixes` and `part_misses`. It never
holds the text.

### Testing it

- Free first: unit tests, written before the code, and the recordings
  replayed.
- Then, asked before each run and never on a pilot day: the plans of Sen and
  Svarga are recorded again with `posts-24` (no offer, the offer, the
  Christmas offer), and their new texts. That is 8 text requests, plus each
  second request code makes, plus any call Google cuts: about 10 to 15
  Flash-Lite requests. No image.
- A fixture keeps its second requests beside its plan, so a replay makes no
  request.
- The journal counts, for the 12 posts and the 2 new texts: the part dealt,
  the parts each text names, the second requests and the notes. Before this
  item, 5 of the 12 posts name another part.
- The new prompt passes when at most 2 of the 12 first texts name another
  part, and no post is left with the note. If it doesn't, its words change
  and the recordings are made once more, asked first. After that second
  round, the counts go to the maintainer as they are. *Claude's call.*
- The maintainer reads the recorded posts before the item is done.

## Acceptance criteria

```gherkin
Scenario: The model is told each post's part
  Given Svarga's post 1 is a dayOut post whose image shows the back
  When the plan is requested
  Then "### Reasons" holds "1. dayOut: one guest, one therapist; the massage is on the back"

Scenario: A laptop post on the arms and hands
  Given a laptop post whose image shows the arms and hands
  And its text is "Stiff arms and hands from days of laptop work in Seminyak?" with an answer that names no other part
  When the attempt ends
  Then no second request was made
  And the post has no note

Scenario: A legs massage never speaks of laptop days
  Given a post saved without a reason, whose image shows the legs
  When code gives it a reason for a caption update or for new texts
  Then the reason is never "laptop"

Scenario: A text that names another part is asked again
  Given a dayOut post whose image shows the back
  And the model writes "Sore legs after a long surf at Echo Beach?"
  When the second request answers "Sore back after a long surf at Echo Beach?", with an answer and a story text that name the back or no part
  Then the owner's post opens on "Sore back after a long surf at Echo Beach?"
  And the first text was never shown
  And its image set-up, hashtags and alt text are the first ones
  And the records hold 'post-1: asked again ("legs" on an image of the back)'

Scenario: The story text alone names another part
  Given a twoOfYou post whose image shows the shoulders and neck
  And its caption names the shoulders, and its story text is "Marble Mountains in your legs?"
  When the attempt ends
  Then a second request was made for that post

Scenario: The second text names another part too
  Given a post whose first and second texts both name the legs, on an image of the back
  When the attempt ends
  Then the post keeps its first text
  And it shows 'This text speaks of "legs", and the image shows another part of the body. Check it before posting, or tap "Write new texts".'
  And the suggestion is marked "check"
  And no third request was made

Scenario: The second request fails
  Given a post whose text names another part
  When the second request fails, or takes more than 20 seconds
  Then the attempt still ends with its two posts
  And that post keeps its first text, with the note

Scenario: No time left for a second request
  Given a plan that took 57 of the step's 60 seconds
  When a post's text names another part
  Then no second request is made
  And the post carries the note

Scenario: Words that are not the guest's body
  Given an image of the legs
  When the text is "Tired legs after the climb? Two therapists come back to your villa for a Four-Hands Massage, and their hands work in step."
  Then it names no other part

Scenario: Two parts, one of them the image's
  Given an image of the back
  When the question is "Stiff neck and back after your flight?"
  Then it names no other part

Scenario: Write new texts
  Given a post with its image of the back
  When the owner taps "Write new texts" and the model's text names the legs
  Then code asks once more, by itself
  And the owner's count of new texts goes up by one, not two

Scenario: The owner fixes it by hand
  Given a post whose caption carries the note
  When the owner edits "legs" into "back" and saves
  Then the note is gone

Scenario: A story text's note
  Given a post whose story text carries the note
  When the owner edits its caption and saves
  Then the story text keeps its note

Scenario: The app's daily pool is empty
  Given the pool of text requests has none left
  When a post's text names another part
  Then no second request is made
  And the post carries the note

Scenario: Other businesses
  Given a spa its guests come to
  When it makes posts
  Then its prompt is "posts-23", as today
  And no text is read for parts of the body

Scenario: The recordings
  Given the posts-24 recordings of Sen and Svarga, with no offer, the offer and the Christmas offer, and their new texts
  When they are replayed
  Then no post's question, caption or story text names another part than its image shows, unless the post carries the note
```

## Known limits

- Code reads words, not meaning. A part named in a word outside the lists
  goes unseen, and a listed word used another way can cost a needless second
  request. The lists may grow.
- The second text can name another part too. Then the owner gets the note,
  and decides.
- The alt text and the plan's own image prompt are not read. The image
  follows code's pose (seen on the four Christmas images of 2026-12-09). An
  alt text can still name another part; the owner can edit it.
- "Hips", "muscles" and "body" are in no list: a text can name them over any
  image.
- A text that should name its part and names none isn't caught here. Code's
  record "question misses its reason" stays as it is.
- Posts already on a phone are not read again until they are edited, updated
  or given new texts. They go at the reset, two days later at most.

## Out of scope

- Making the image show what the text names: the maintainer chose the text
  ("Text always adapts").
- Changing which parts a reason can be dealt, beyond the laptop reason on a
  saved post of the legs.
- The other "Fix first" faults of 2026-11-23: sentences over 12 words and
  story texts over 10 words.
- "Ttwo therapists" in Svarga's Christmas recording.
- The alt text.
- Businesses whose guests come to them.
- A second request for any other fault: a repeated question, a missing place.
