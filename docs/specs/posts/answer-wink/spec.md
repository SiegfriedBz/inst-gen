---
title: "A wink in the answer"
description: "For a spa that comes to its guests, the answer after 🛵 says a therapist comes and ends on a wink about the guest's own day (their laptop, their flight, their climb), never on what the photo shows; Maré's five samples get winks of their own; code asks once more, within 2.28's one second request, for a post whose answer describes its photo. Sen and Svarga alike."
status: approved
approved: { by: siegfried.bozza@protonmail.com, at: 2026-12-14T10:08:08Z }
date: "2026-12-12"
---

# A wink in the answer

## Goal

On 2026-12-12 the maintainer pasted a Sen post from the app:

```
🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌸
🎁 Code XMAS-1214, valid until Monday 14 December

Tired back after days of work on a laptop in An Thuong? 🌷

🛵 A therapist comes to your villa tonight. She kneels beside your hip on a floor mattress, pressing into your back so you rest well 😊

📍 Da Nang & Hoi An. Free travel in core areas of Da Nang

🕑 08h30 - 23h00 every day

👉 Book Your Wellness on WhatsApp today: +84898661224

#danang #thaimassage #mobilemassage #anthuong
```

In their words: "'She kneels beside your hip on a floor mattress, pressing into
your back so you rest well 😊' is so boring and will lose reader for sure.
This part should not be a description of the corresponding image. Find
something better for all next posts. Use your marketing skills to make these
parts engaging."

Where it comes from: the plan's `### Image set-ups` tells the model what each
photo shows, so the text fits it. A Thai massage of the back reads "on a floor
mattress, in loose cotton clothes, lying face down; the therapist kneeling
beside the hip, pressing both palms on the back". The model copied it, though
the prompt says "Never reuse a phrase from the image set-ups". The prompt's
rule for the answer also leads there: "what changes for the rest of their day
or evening, the guest's body and plans named in a few words … A person does
the acting: 'we', the therapist or 'you'". So the recorded answers end the
same flat way:

| Recording | The answer's second sentence |
|---|---|
| Sen, Christmas offer (`posts-25`) | "She stretches your legs so your evening stays relaxed." |
| Sen, Christmas offer (`posts-25`) | "She eases the strain so you feel ready for the afternoon." |
| Sen, no offer (`posts-24`) | "Then you rest easily for the rest of the evening.", after "works your back on a firm floor mat" |
| Svarga, Christmas offer (`posts-25`) | "They work in sync on your shoulders and neck while you rest inside." |
| Svarga, Christmas offer (`posts-25`) | "Your back relaxes completely while you stay in your room." |

Shown three ways to write that part of their post (the next morning, the bed
right there, a wink), the maintainer picked the wink:

```
🛵 A therapist comes to your villa tonight. The laptop gets the night off, and so does your back 😊
```

Shown the same on three more Sen posts (below), they answered "Yes, as they
are", then "that sounds very good, we must do the same for svarga".

Success: in the new recordings of Sen and Svarga, no answer says what its
photo shows, every answer ends on a wink, and the maintainer would post each
one as it is.

## Behaviour

### Who it is for

The posts of a business that comes to its guests: those with a reason to book
(`posts/reasons-to-book`), Sen and Svarga. Every other business keeps today's
posts, its prompt (`posts-26`) and its recordings.

### The answer

The answer is the caption's paragraph after the question, between code's 🛵
and 😊 (`posts/clear-structure`). It stays two short sentences of at most 12
words each.

1. **A therapist comes.** The first sentence says a therapist comes to the
   guest's own hotel room, apartment or villa, as the profile writes it ("two
   therapists" when the image shows two). It may say when, and name the
   post's treatment. Its words may vary: "We send two therapists to your
   Alfama apartment", "Tonight a therapist comes to your room".
2. **The wink.** The second sentence is a short, friendly twist on the guest's
   own day that makes them smile, taken from the question's moment: their
   laptop, their flight, their climb or surf, the rain, the kids asleep, the
   two of them. It may give that thing, or the guest's part of the body, a
   little life of its own ("The laptop gets the night off, and so does your
   back"; "Your back lands in Da Nang at last"), or turn their day around
   ("Your legs did the Marble Mountains, so the spa comes to them"). It smiles
   with the guest, never at them.

The whole answer never says what the photo shows: what the therapist does,
her hands, the pose, the mattress or massage bed, the towels, the oil, the
stones or the room. The image shows it already.

Every rule of today still holds, the wink included:

- the post's light: a day post never speaks of the night, sleep or bed, and a
  night post never of the afternoon ("gets the night off" becomes "gets the
  afternoon off" on a day post);
- the part of the body: a text that names one names its image's
  (`posts/text-fits-image`);
- facts only from the profile: a wink adds no number, time, price or claim;
- Christmas only in code's offer line (`posts/christmas-code`);
- the banned words and clichés, no em dash, no "Imagine…", no "not this, it's
  that" contrast, no question and no call to action.

Plain words, for a tourist who may read English as a second language: no pun
on a name, no slang, nothing about the body beyond its part. *Claude's call.*

The two posts of an attempt never share a wink, and no wink is a sample's.

### What the maintainer approved

These four Sen posts are the yardstick of the recordings. They never go in
the prompt: a sentence in the prompt gets copied (`posts/day-and-night-copy`).

| Reason, light | Question | Answer |
|---|---|---|
| laptop, night | Tired back after days of work on a laptop in An Thuong? 🌷 | 🛵 A therapist comes to your villa tonight. The laptop gets the night off, and so does your back 😊 |
| firstNight, night | Stiff back from a long flight into Da Nang? 🌷 | 🛵 A therapist comes to your An Thuong apartment tonight. Your back lands in Da Nang at last 😊 |
| dayOut | Tired legs after exploring the Marble Mountains today? 🌸 | 🛵 A therapist comes to your My Khe hotel room. Your legs did the Marble Mountains, so the spa comes to them 😊 |
| twoOfYou, day | Are both of you carrying tight shoulders after climbing the Marble Mountains? 🌸 | 🛵 Two therapists come to your My Khe suite for a Couple Massage. For once, nobody has to wait their turn 😊 |

Svarga's could read, for example (Claude's, first shown in this spec):

| Reason, light | Question | Answer |
|---|---|---|
| dayOut, day | Sore back after a long surf at Echo Beach? 🌸 | 🛵 A therapist comes to your Canggu villa. Tomorrow's waves will need that back 😊 |
| stayIn, day | Stuck inside as the rain hits your Canggu villa? 🌸 | 🛵 A therapist comes to your Canggu villa this afternoon. The rain can do what it likes 😊 |

### What the model is told

The prompt for these businesses, `posts-25` today, becomes `posts-27`: the
other businesses' prompt already took `posts-26`. A new attempt, "Write new
texts" and "Update captions" share it.

- **The answer's rule** is the one above, in place of today's: "what the
  guest gets and how easy it is … what changes for the rest of their day or
  evening, the guest's body and plans named in a few words. … A person does
  the acting: 'we', the therapist or 'you'; never the pressure, the strokes,
  the massage, the oil or the towels."
- **No sentence quoted.** The rule says what a wink is in words, its two
  kinds included (a little life of its own; the day turned around), and
  quotes none: no approved answer, no made-up one. Maré's samples show it, as
  the prompt has shown its examples since `posts/day-and-night-copy`.
  *Claude's call.*
- **stayIn's rule** loses "the answer says they don't have to go anywhere":
  the first sentence says it, with a therapist coming to the guest, and the
  second is the wink, as for every reason. Its question still names its
  moment. *Claude's call.*
- **Never what the photo shows** names the pose and the things, beside the
  setting it names today: what the therapist does, her hands, the pose, the
  mattress or massage bed, the towels, the oil, the stones.
- **The five sample posts of Maré** (`lib/posts/samples.ts`) get new answers,
  each with a wink of its own kind. Their questions, story texts, reasons,
  lights and guests stay.

  | Reason, light, guests | Answer today | Answer now |
  |---|---|---|
  | dayOut, night, one | Tonight a therapist comes to your room and works your legs. Then a shower, and you're in bed by ten. | Tonight a therapist comes to your room. This time, someone else climbs the stairs. |
  | stayIn, night, two | We send two therapists to your Alfama apartment for a Couple Massage. You lie side by side, and nobody needs a babysitter. | We send two therapists to your Alfama apartment for a Couple Massage. Date night, and nobody needs a babysitter. |
  | twoOfYou, day, two | Two therapists come to your Belém hotel, one for each of you. You're both done at the same time, with the afternoon ahead. | Two therapists come to your Belém hotel, one for each of you. The only thing left to decide is dinner. |
  | firstNight, night, one | We come to your hotel tonight. Your therapist works the flight out of your back before you sleep. | We come to your hotel tonight. The jet lag can stay up late; you won't. |
  | laptop, day, one | Take an hour off this afternoon, without leaving your Chiado flat. Your therapist works your neck and shoulders loose before tomorrow's calls. | A therapist comes to your Chiado flat this afternoon. Your neck finally gets an out-of-office. |

  The samples' phrases that code records when a post holds one gain the new
  answers' own: "someone else climbs", "only thing left to decide", "jet lag
  can stay up", "out-of-office". The old ones stay.
- As today, the sample of a post's own reason isn't shown.
- Nothing else changes: the question, the story text, the hashtags, the alt
  text, the image rules, the offer and Christmas rules.

### What code reads

Code reads each post's answer: the caption's sentences after its question, as
`posts/text-fits-image` reads "the rest of its caption". An offer post's first
paragraph is code's own and isn't read.

In it, code looks for the words of the photo, as the set-ups write them, in
all their forms (kneels, kneeling, knelt; palms; massage beds):

| What | Words |
|---|---|
| What the therapist does | kneel, press, stretch, knead |
| The therapist's hands | palm, thumb, elbow; hand and finger only after her, their, his, the therapist's, or skilled, expert, warm, strong, gentle, firm |
| The things | mattress, mat, massage bed, massage table, towel, oil, stone, scrub, pillow, bowl, reclining chair, loose clothes, cotton clothes |
| The pose | face down, face up |

The business's treatment names are taken out first: "Balinese Lulur Scrub &
Massage" holds no photo word. The guest's own hands ("your hands") are none.
The lists may grow. *Claude's call, the words too.*

**An answer describes its photo** when it holds at least one of them.

### The second request

An answer that describes its photo is asked for once more, as
`posts/text-fits-image` asks for a text that names another part: the same
request, for that post alone, with the same limits.

- **One second request a post**, whatever asks for it: another part, the
  photo, or both. Never a third.
- **The fresh text replaces the first** when it is usable (checked as new
  texts are), names no other part and describes no photo. A fresh text that
  names no other part also replaces a first one that did, even if it
  describes its photo: a wrong part is worse than a flat line. Otherwise the
  post keeps its first text. *Claude's call.*
- **No note for the owner.** An answer that describes its photo isn't wrong,
  only flat, and the owner can tap "Write new texts". 2.28's note on another
  part stays as it is. *Claude's call.*
- It runs wherever 2.28's does: each post of a new attempt, "Write new texts"
  and "Update captions". On a new attempt, the post isn't shown until it is
  settled. The owner's count of new texts goes up by one, not two.
- Its time, its failures and the daily pool are 2.28's: 20 seconds a request
  inside the step's 60 (decision 0005), none with under 5 seconds left, a
  failure changes nothing, none when the pool is empty.

### What it costs

At most one more text request a post, only for a post whose answer describes
its photo or whose text names another part: almost nothing on the prepaid
text key. It comes from the app's daily pool of text requests, never from the
owner's counts. No image request.

### Code's records

`pnpm eval:posts` prints, with its other records:

- `photo: post-1: asked again ("kneels", "mattress", "pressing")` when a
  second request replaced a text that described its photo;
- `photo: post-1: "kneels", "mattress", "pressing"` when the post keeps it.

The words are the text's own, in its order. A post asked again for both
faults gets 2.28's `part:` record and this one, each by what the fresh text
did about it. Whatever it was asked again for, a post that keeps an answer
describing its photo gets `photo: post-1: "…"` and counts as a miss: a first
answer with no second request (no time, the pool empty), a first answer whose
second describes its photo too, or a fresh text that fixed a wrong part and
describes its photo. The server log's line counts them as `photo_fixes` and
`photo_misses`; it never holds the text. *Claude's call.*

### Testing it

- Free first: unit tests, written before the code, and the recordings
  replayed.
- Then, asked before each run and never on a pilot day: the plans of Sen and
  Svarga are recorded again with `posts-27` (no offer, the offer, the
  Christmas offer), and their new texts. That is 8 text requests, plus each
  second request code makes, plus any call Google cuts: about 10 to 15
  Flash-Lite requests. No image.
- The journal lists, for the 12 posts and the 2 new texts: each answer as the
  owner would see it, whether its first text described its photo, and the
  second requests.
- The new prompt passes when at most 2 of the 14 first answers describe their
  photo, none still does after its second request, and Claude reads a wink in
  every answer. If it doesn't, its words change and the recordings are made
  once more, asked first. After that second round, the answers go to the
  maintainer as they are, and the replay test holds each recording's records
  as they come, a `photo:` miss included: the maintainer decides, not the
  test. *Claude's call.*
- The maintainer reads the recorded posts before the item is done.

### Amended after the recordings

Amended 2026-12-12, after the `posts-27` and `posts-28` recordings and the
final review (the journal), and approved by the maintainer the same day. The
prompt ships as `posts-28`.

- **No plain result.** The answer's rule adds: a plain result, the body
  resting or loosening, is no wink, and a wink reads right at a glance. In
  the first round, "Side by side, your shoulders finally drop" came twice,
  and "Your paddle board can rest while your back does the work" once.
- **The second request names the photo's words.** Under `### Asked again`,
  before the offer's block: `Its answer says what the photo shows: "oil".
  Its new answer names none of it, and its second sentence is a wink.` In
  the first round, asked again without them, the model gave "with warm oil"
  back. A request for another part alone stays as 2.28 made it.
- **An answer split over two lines stays one answer.** When the model's own
  😊 ends the line of the answer's first sentence and its wink follows on
  the next line, code joins them, with a stop before the 😊 when the
  sentence has none, and records `caption: post-1: answer joined from two
  lines`. Only that shape: one sentence before the 😊, one after, which asks
  nothing and holds no hashtag, number, WhatsApp or treatment name alone.
  Any other line past the answer goes, as `posts/clear-structure` says. In
  the second round, both of Sen's Christmas winks went as a paragraph too
  many. *Claude's call.*
- **The photo's words, as code reads them.** "Stones", the set-ups' plural;
  a single "stone" only for a business with a stone treatment, and a place's
  "stone steps" never. Ordinary local phrases are no photo ("coconut palms",
  "nothing pressing", "your bowl of pho"). Who acts is read back to the
  sentence's start or a comma, three words at most: after "your", the
  guest's own ("your scrolling thumbs", "your back finally stretches out");
  after her, his, their, she, they or a therapist, the therapist's ("your
  therapist's palms", "she stretches out tired legs"). Her hands are hers
  whatever treatment name stands by them ("her hands massage"). *Claude's
  call.*

### Amended for couple posts and long first sentences

Amended 2026-12-12, after the item's first PR (#74) was merged. Reading it,
the maintainer asked why Sen's couple post still ended on "Your shoulders
finally drop", and why first sentences still ran past 12 words: "DIDN T WE
FIX THIS IN THIS PR ???". The first was missed (3 of the 4 recorded couple
answers end on a plain result), the second was left out of scope. Asked to
approve this addition, they answered "please do these fixes in a new PR".

- **A couple post's wink is about the two of them.** The `twoOfYou` rule
  adds: its wink is about the two of them together, never one part of the
  body.
- **A plain result is asked again.** Code reads the answer's second
  sentence. When it only says that a part of the guest's body rests, drops,
  loosens, relaxes or eases, with nothing else ("Your shoulders finally
  drop", "Your back loosens up"), the post is asked for once more, within
  its one second request, which says so: `Its second sentence is a plain
  result, no wink: "Your shoulders finally drop". Its new answer ends on a
  wink.` A fresh text replaces the first when it names no other part and
  has fewer of the other faults, a photo word counting more than a plain
  result. No note for the owner. Code records `wink: post-1: asked again
  ("Your shoulders finally drop")` or `wink: post-1: "…"`, and the log counts
  `wink_fixes` and `wink_misses`. *Claude's call.*
- **First sentences of 12 words at most.** When the answer's first sentence
  has more than 12 words, code takes out "for a", "for an", "for the" or
  "for your" and the treatment's name after it: "Two therapists come to your
  Da Nang hotel room for a Couple Massage this afternoon." (15 words) becomes
  "Two therapists come to your Da Nang hotel room this afternoon." (11). The
  offer line, the image and the hashtags still name the treatment. Code
  records `words: post-1: treatment taken out of a first sentence of 15
  words`; a sentence still past 12 words stays as it is. The prompt adds:
  the first sentence names the treatment only when it stays within 12 words.
  *Claude's call.*
- **Testing.** Sen's and Svarga's plans and new texts are recorded once
  more, asked first: about 8 to 12 Flash-Lite requests, no image. No answer
  ends on a plain result unless its records hold a `wink:` miss, and no
  first sentence passes 12 words unless code recorded it. The maintainer
  reads them before the PR is merged.

### Amended after the posts-29 recordings

Amended 2026-12-13. The `posts-29` recordings of Sen and Svarga (plan, offer
and Christmas offer: 12 posts, 9 requests) still showed both faults, and the
photo was back in two answers:

- Sen's couple post ended on "Your shoulders finally drop away from your
  ears": the model left the `twoOfYou` rule aside, and code read "from" and
  "ears" as other words.
- Svarga's laptop answer opened on "A therapist comes to your hotel tonight
  with a Balinese Lulur Scrub & Massage." (13 words): code takes the name
  out only after "for".
- Two of Sen's offer answers kept the photo: "…hotel room with warm oil." and
  "…apartment to stretch your muscles.". The first one's second text was
  better ("Your fingers can finally drop the keyboard and stretch out"), but
  code read the guest's own fingers stretching as the therapist's; the
  second one's said "with a mat".

Asked to approve this addition, the maintainer answered "Yes, approve it".

What changes, the prompt staying `posts-29`:

- **A couple wink about one part of the body is asked again.** In a
  `twoOfYou` post, an answer whose second sentence opens on a part of the
  guest's body ("Shoulders…", "Your shoulders…", "Your tired backs…": the
  part, or "Your" or "The" and at most one word before it), and holds none
  of "both", "two", "together" and "each", is asked for once more, within its
  one second request, which says: `Its second sentence is about one part of
  the body: "Your shoulders finally drop away from your ears". Its new answer
  ends on a wink about the two of them together.` It counts as a plain
  result does: the same `wink:` records, the same log counts, the same
  weight when a fresh text is weighed against the first. *Claude's call.*
- **A plain result, read wider.** One word may stand between "your" and the
  part ("your hiking legs"), "stretch out" is a plain result, and "away from
  your ears" belongs to the drop: "Your shoulders finally drop away from your
  ears" and "Your hiking legs can finally stretch out" are asked again. The
  13 winks the maintainer read on 2026-12-12 still aren't. *Claude's call.*
- **"With a" too.** In a first sentence past 12 words, code takes out "with
  a", "with an", "with the" or "with your" and the treatment's name after it,
  as it does after "for": "A therapist comes to your hotel tonight with a
  Balinese Lulur Scrub & Massage." (13 words) becomes "A therapist comes to
  your hotel tonight." (7). *Claude's call.*
- **Code takes the photo out of the first sentence.** After the guest's
  place ("your An Thuong hotel room"), a closing phrase of the first sentence
  that starts with "with" or "to" and holds the photo's words goes, to the
  sentence's end, whatever the sentence's length: "A therapist comes to your
  An Thuong hotel room with warm oil." becomes "A therapist comes to your An
  Thuong hotel room.", and "…to your My Khe apartment to stretch your
  muscles." becomes "…to your My Khe apartment.". Code records `photo:
  post-1: "with warm oil" taken out`. What the answer still holds of the
  photo is asked for again, as before. *Claude's call.*
- **The guest's own body is no photo.** Read back to the start of its
  sentence, a part of the guest's body before "stretch", "press", "knead" or
  "kneel" makes the word the guest's: "Your fingers can finally drop the
  keyboard and stretch out" describes no photo; "A therapist comes to your
  apartment to stretch your muscles" still does. *Claude's call.*
- **Testing.** Sen's and Svarga's plans, offers, Christmas offers and new
  texts are recorded once more, asked first: about 10 to 14 Flash-Lite
  requests, no image. No couple wink opens on a part of the body, no answer
  ends on a plain result and no answer describes its photo, unless its
  records hold a miss; no first sentence passes 12 words unless code
  recorded it. The maintainer reads them before the PR is merged.

### Amended after the second posts-29 recordings

Amended 2026-12-13. Recorded again with the fixes above (plan, offer,
Christmas offer and new texts: 14 answers, 9 requests), Sen's couple post
ends on "You and your friend can compare notes on who needed it most", and
code took "with warm natural oil" out of a first sentence. Three answers
still hold a sentence past 12 words that code can't shorten:

- Svarga's laptop answer opens on "A therapist brings a Balinese Lulur Scrub
  & Massage to your hotel room tonight." (13 words).
- Sen's couple new texts end on "You and your partner can see who holds more
  tension in the shoulders and neck" (15).
- Svarga's surf new texts end on "Your board takes a well-earned break on the
  rack while your muscles do the same" (15).

Asked to approve this addition, the maintainer answered "Ok for 4 more calls
but not more".

What changes, the prompt staying `posts-29`:

- **An answer's sentences of 12 words at most.** After code's own trims, an
  answer with a sentence past 12 words is asked for once more, within its
  one second request, which says: `Its answer has a sentence of 15 words:
  "You and your partner can see who holds more tension in the shoulders and
  neck". Each sentence of its new answer has at most 12 words.` It counts as
  no wink does: once, whatever else is wrong, when a fresh text is weighed
  against the first. No note for the owner. Code records `words: post-1:
  asked again (a sentence of 15 words)` or `words: post-1: a sentence of 15
  words`, and the log counts `words_fixes` and `words_misses`. The question
  keeps its own rule. *Claude's call.*
- **Testing, within the maintainer's 4 requests.** A whole new recording
  could cost 7. So the three recorded first answers stay, and only their
  second requests are asked: `pnpm eval:posts <slug> --second --record`
  replays a recording's first call, and asks the real model for its second
  requests alone. Svarga's plan and both new texts: 3 Flash-Lite requests,
  the fourth kept for a request Google cuts, no image. No answer holds a
  sentence past 12 words unless its records hold a `words:` miss. *Claude's
  call.*

### Amended after the first of the four requests

Amended 2026-12-13. Two of the four requests are spent. Google cut the
first, and nothing was saved. The second asked Sen's couple new texts for
shorter sentences, and the model answered "Your shoulders and neck finally
let go together": 8 words, and no wink. Code now reads it as a plain result
(the lists may grow), keeps the first text, and records the miss. The line
asked for shorter sentences, and said nothing of the wink.

Asked to approve this addition on 2026-12-14, the maintainer answered "Yes,
approve it".

What changes, the prompt staying `posts-29`:

- **The request keeps the wink.** Its line becomes: `Its answer has a
  sentence of 15 words: "You and your partner can see who holds more tension
  in the shoulders and neck". Its new answer says the same in sentences of at
  most 12 words, and still ends on a wink.` *Claude's call.*
- **"Brings a" too.** In a first sentence past 12 words, code turns "brings
  a", "brings an", "brings the" or "brings your", the treatment's name and
  "to" into "comes to", and "bring" into "come": "A therapist brings a
  Balinese Lulur Scrub & Massage to your hotel room tonight." (13 words)
  becomes "A therapist comes to your hotel room tonight." (8), with no
  request. Code records it as it does a name taken out after "for".
  *Claude's call.*
- **Testing, the last 2 requests.** Sen's and Svarga's new texts are asked
  again with the new line, `--second --record`: one request each. Svarga's
  plan needs none.

### Amended after the last two requests

Amended 2026-12-14. The four requests are spent. Code's new trim shortened
Svarga's laptop answer with no request: "A therapist comes to your hotel room
tonight." The last two requests asked again for the two new texts:

- Sen's couple post: the model answered "Two therapists arrive at your An
  Thuong hotel room. Both of you finally put the mountains down." Short
  sentences, and a wink about the two of them. Code threw it away: it kept
  its question, "Did both of you climb the Marble Mountains this afternoon?",
  and a second answer is checked as new texts are, which refuse the question
  of the text they replace.
- Svarga's surf post: the model answered "Your surfed-out shoulders get a
  rest before sunset.": the shoulders on an image of the back, and a plain
  result. Code kept the first text, as it should, and recorded its sentence
  of 15 words.

Asked to approve this addition, the maintainer answered "Yes, approve it".

What changes, the prompt staying `posts-29`:

- **A second answer may keep its question.** A second request asks again
  for a post's answer, not its question. So the fresh text is no longer
  refused for opening on the question of the text it replaces. Its other
  checks stay, and "Write new texts" still refuses a second answer that gives
  back the owner's own words or question (the final review, 2026-12-09). The
  same goes for 2.28's second request: one rule for all. *Claude's call.*
- **Testing, no request.** The recorded answers are replayed through the new
  rule: Sen's couple post ends on "Both of you finally put the mountains
  down"; Svarga's surf post keeps its sentence of 15 words, with its
  `words:` miss.

### Amended after the final review

Amended 2026-12-14. A fresh review of the follow-up branch found two faults,
fixed the same day (an answer opening on "Your therapist" lost its place; the
therapist's palms and thumbs went unseen after the guest's body), and ten
minor ones. Eight change here, with no request; two stay.

Asked to approve this addition and the next, the maintainer answered "Yes,
approve both".

What changes, the prompt staying `posts-29`:

- **"Brings a" only before the guest.** Code turns "brings a <treatment>
  to" into "comes to" only when "you" or "your" follows "to": "A therapist
  brings a Four-Hands Massage to life in your very own hotel room tonight."
  stays as it is. *Claude's call.*
- **A name that ends its phrase.** Code takes "for a" or "with a" and the
  treatment's name out only when the name ends the sentence, or a comma or a
  time word follows it (tonight, today, now, tomorrow, this morning, this
  afternoon, this evening): "…hotel room for the Couple Massage you both
  earned." stays as it is, asked again when it passes 12 words. *Claude's
  call.*
- **One stop.** When the photo's closing phrase goes after a word that ends
  on a stop ("at 8 p.m. with warm oil."), no second stop is added. *Claude's
  call.*
- **"Press pause" is no photo.** *Claude's call.*
- **"Go" only after "let".** A plain result's "go" counts only after "let"
  or "lets": "Your feet can go out again tonight" is no plain result; "Your
  body finally lets go" still is. *Claude's call.*
- **A photo word after "to" is the therapist's**, unless a part of the
  guest's body comes before it in its sentence: "She comes to your villa to
  knead your shoulders." describes the photo, as this spec says of "A
  therapist comes to your apartment to stretch your muscles"; "Your legs get
  to stretch out" doesn't. *Claude's call.*
- **The words line for an answer of one sentence** says "…in sentences of at
  most 12 words, and ends on a wink.": no "still", the answer having no wink
  to keep. *Claude's call.*
- **`pnpm eval:posts`** says in its header that `--second --record`, when no
  second request is needed, saves the first call alone.
- **Left as they are.** A couple wink holding "two" anywhere is about the two
  of them, as this spec says: "Your shoulders can put down the two
  backpacks" isn't asked again. Code counts the answer's words with its own
  sentence splitter, which reads "8 p.m. tonight" as two sentences: it only
  makes the count more lenient.
- **Testing, no request.** Each change has a failing test first, and the
  recordings replay as before.

### Amended for questions past 12 words

Amended 2026-12-14. The prompt asks for a question of at most 12 words. In
the `posts-29` recordings, 2 of the 14 pass it, both on a laptop post: Sen's
offer asks "Stiff arms and hands after days of work on your laptop in Da
Nang?" (14 words), and its Christmas offer "Stiff arms and tired hands after
days of work on your laptop in Da Nang?" (15). Code records a sentence only
past 15 words, so neither was seen.

Asked to approve this addition and the one before, the maintainer answered
"Yes, approve both".

What changes, the prompt staying `posts-29`:

- **A question past 12 words is asked again**, within its post's one second
  request, which says: `Its question has 14 words: "Stiff arms and hands
  after days of work on your laptop in Da Nang?". Its new question asks the
  same in at most 12 words, and its answer stays as it is.` After a line
  that asks for a new answer, the line ends at "12 words.". It counts as a
  sentence past 12 words does: once, whatever else is wrong, when a fresh
  text is weighed against the first. No note for the owner. Code records
  `words: post-1: asked again (a question of 14 words)` or `words: post-1: a
  question of 14 words`, counted in `words_fixes` and `words_misses`.
  *Claude's call.*
- **Testing.** The two recorded first answers stay, and only their second
  requests are asked: `pnpm eval:posts sen --offer --second --record`, then
  `--christmas`: 2 Flash-Lite requests, 1 more only if Google cuts one, no
  image. No question passes 12 words unless its records hold a `words:`
  miss. *Claude's call.*

### Amended after the question requests

Amended 2026-12-14. The three requests allowed are spent. Google cut the
first. Sen's Christmas question became "Tired hands and stiff arms after
days on your laptop?" (10 words), and code kept it. Sen's offer question
became "Tired arms and hands after laptop days in Da Nang?" (10), but the
model also rewrote the answer, though asked to keep it, and its new wink
named the photo: "Your keyboard fingers trade typing for warm oil". Code kept
the first text, as it should, and its question of 14 words stays, recorded.
Both long questions write "days of work on your laptop", as did the
maintainer's own pasted post ("days of work on a laptop").

Asked to approve this addition, the maintainer answered "Yes, approve it".

What changes, the prompt staying `posts-29`:

- **Code shortens a laptop question.** In a question past 12 words, "days of
  work on your laptop" becomes "days on your laptop", the same after
  "hours" or "weeks" and before "a laptop" or "the laptop", with no request:
  "Stiff arms and hands after days of work on your laptop in Da Nang?" (14
  words) becomes "Stiff arms and hands after days on your laptop in Da
  Nang?" (12). A question still past 12 words is asked again, as before.
  Code records `words: post-1: "of work" taken out of a question of 14
  words`. *Claude's call.*
- **Testing, no request.** Sen's offer post replays to its question of 12
  words, with no second request; its Christmas post to the question the
  model gave.

### Amended after the second final review

Amended 2026-12-14. A second fresh review, of the minor fixes and the
question rules, found no critical fault, one important and ten minor ones.
Four minor ones were fixed with no change to this spec: an offer post with
no question, a recorded request code no longer makes, four tests, and stale
comments. Three things need this spec to change.

Asked to approve this addition, the maintainer answered "Yes, approve it".

What changes, the prompt staying `posts-29`:

- **The first answer stays when only the question was asked.** The second
  request's system prompt tells the model to reuse no sentence of the
  caption, while the question line asks it to keep the answer: on Sen's
  offer post it rewrote the answer, and its new wink named the photo. So for
  a post asked again for its question alone whose fresh text doesn't fit,
  code tries the fresh question with the first answer and story text, and
  keeps that when it fits: its question within 12 words, naming no other
  part. Code records it as asked again. A fresh text that fits whole is still
  kept whole: Sen's Christmas question moved the place into its new answer.
  *Claude's call.*
- **A photo verb is the therapist's when the therapist opens its
  sentence.** Since the final review, a photo verb right after "to" was the
  therapist's: "Your turn to stretch out" and "Your chance to press snooze"
  would be asked again for nothing, while "She comes to your villa and kneads
  your shoulders" went unseen. Instead, when "she", "he", "therapist" or
  "therapists" comes before a photo verb in its sentence, the verb is the
  therapist's whatever "your" stands before it, unless a part of the guest's
  body comes before it in its sentence. "A therapist comes to your apartment
  to stretch your muscles" and "She comes to your villa and kneads your
  shoulders" describe the photo; "Your turn to stretch out" and "Your legs
  get to stretch out" don't. *Claude's call.*
- **The scenario "A question past 12 words is asked again"** takes a
  question code doesn't shorten: "Grey skies over Canggu tonight, and no plans
  at all to go out in the rain?" (16 words). Sen's offer question now loses
  "of work" first.
- **Testing, no request.** Each change has a failing test first, and the
  recordings replay as before.

## Acceptance criteria

```gherkin
Scenario: The model is told to end on a wink
  Given Sen, a business that comes to its guests
  When a plan is requested
  Then the prompt is "posts-27"
  And it asks the answer's second sentence for a wink about the guest's own day
  And it no longer asks that a person does the acting

Scenario: The samples' new answers
  Given a plan whose posts are a laptop post and a firstNight post
  When the prompt shows the samples
  Then it shows the dayOut, stayIn and twoOfYou samples, with their new answers
  And not the laptop and firstNight ones

Scenario: An answer that describes its photo is asked again
  Given Sen's laptop post, whose image is a Thai massage of the back
  And the model writes "A therapist comes to your villa tonight. She kneels beside your hip on a floor mattress, pressing into your back so you rest well."
  When the second request answers "A therapist comes to your villa tonight. The laptop gets the night off, and so does your back."
  Then the owner's post holds the second answer
  And the first was never shown
  And its image set-up, hashtags and alt text are the first ones
  And the records hold 'photo: post-1: asked again ("kneels", "mattress", "pressing")'

Scenario: The second answer describes its photo too
  Given a post whose first and second answers both hold "mattress"
  When the attempt ends
  Then the post keeps its first text, with no note
  And the records hold 'photo: post-1: "mattress"'
  And no third request was made

Scenario: One second request for both faults
  Given a post whose question names the legs, on an image of the back
  And whose answer holds "kneels"
  When the attempt ends
  Then one second request was made for that post

Scenario: A wrong part is worse than a flat line
  Given a post whose first question names the legs, on an image of the back
  When its second text names the back, and its answer holds "mattress"
  Then the second text replaces the first

Scenario: Words that are not the photo
  Given an image of the arms and hands, and the treatment "Balinese Lulur Scrub & Massage"
  When the answer is "A therapist brings a Balinese Lulur Scrub & Massage to your Seminyak hotel. Your hands get their holiday in Bali too."
  Then it describes no photo

Scenario: The therapist's hands
  Given any post of Sen
  When its answer is "A therapist comes to your villa tonight. Her hands find every knot."
  Then it describes its photo, with "Her hands"

Scenario: Write new texts
  Given a post with its image of the back
  When the owner taps "Write new texts" and the model's answer holds "mattress"
  Then code asks once more, by itself
  And the owner's count of new texts goes up by one, not two

Scenario: Other businesses
  Given a spa its guests come to
  When it makes posts
  Then its prompt is "posts-26", as today
  And no answer is read for photo words

Scenario: The recordings
  Given the posts-27 recordings of Sen and Svarga, with no offer, the offer and the Christmas offer, and their new texts
  When they are replayed
  Then no answer describes its photo, unless its post's records hold a "photo:" miss

Scenario: A stayIn post
  Given a stayIn post
  When a plan is requested
  Then the prompt no longer asks its answer to say they don't have to go anywhere
  And its answer's second sentence is a wink, as for every reason

Scenario: The second request names the photo's words (amended 2026-12-12)
  Given a post whose answer holds "kneels" and "mattress"
  When code asks once more
  Then the request holds 'Its answer says what the photo shows: "kneels", "mattress".'
  And a request for another part alone holds no "### Asked again"

Scenario: An answer split over two lines (amended 2026-12-12)
  Given the model writes "🛵 A therapist comes to your hotel room. 😊" and, on the next line, "Your keyboard hands can finally drop the mouse and rest."
  When the post is checked
  Then its answer reads "🛵 A therapist comes to your hotel room. Your keyboard hands can finally drop the mouse and rest 😊"
  And the records hold "post-1: answer joined from two lines"

Scenario: A stray line after a one-sentence answer (amended 2026-12-12)
  Given the model writes "A therapist comes to your villa. 😊" and, on the next line, "Message us on WhatsApp to book."
  When the post is checked
  Then the line goes, as any paragraph past the answer

Scenario: A couple wink about one part of the body (amended 2026-12-13)
  Given Sen's twoOfYou post, whose answer ends "Your shoulders finally drop away from your ears."
  When code asks once more
  Then the request holds 'Its second sentence is about one part of the body: "Your shoulders finally drop away from your ears". Its new answer ends on a wink about the two of them together.'
  And an answer ending "Both of you leave the mountain tracks behind on the tables." is never asked again

Scenario: The photo out of the first sentence (amended 2026-12-13)
  Given the answer "A therapist comes to your An Thuong hotel room with warm oil. Your fingers can finally stop typing."
  When the post is checked
  Then its answer reads "A therapist comes to your An Thuong hotel room. Your fingers can finally stop typing."
  And the records hold 'photo: post-1: "with warm oil" taken out'
  And no second request is made for it

Scenario: The guest's own fingers (amended 2026-12-13)
  When an answer is "A therapist comes to your An Thuong room tonight. Your fingers can finally drop the keyboard and stretch out."
  Then it describes no photo

Scenario: A treatment after "with" (amended 2026-12-13)
  Given the first sentence "A therapist comes to your hotel tonight with a Balinese Lulur Scrub & Massage." (13 words)
  When the post is checked
  Then it reads "A therapist comes to your hotel tonight."
  And the records hold "words: post-1: treatment taken out of a first sentence of 13 words"

Scenario: A sentence past 12 words is asked again (amended 2026-12-13)
  Given an answer whose second sentence is "You and your partner can see who holds more tension in the shoulders and neck" (15 words)
  When code asks once more
  Then the request holds 'Its answer has a sentence of 15 words: "You and your partner can see who holds more tension in the shoulders and neck". Its new answer says the same in sentences of at most 12 words, and still ends on a wink.'
  And a fresh answer whose sentences hold at most 12 words replaces it
  And the records hold "words: post-1: asked again (a sentence of 15 words)"

Scenario: Code takes the treatment out after "brings a" (amended 2026-12-13)
  Given an answer that opens on "A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight." (13 words)
  When code checks it
  Then it opens on "A therapist comes to your hotel room tonight."
  And no second request is made for it

Scenario: A second answer keeps its question (amended 2026-12-14)
  Given an answer asked again for a sentence of 15 words
  And a fresh text that opens on the same question, its answer "Two therapists arrive at your An Thuong hotel room. Both of you finally put the mountains down."
  When code weighs it
  Then the fresh text replaces the first
  And the records hold "words: post-1: asked again (a sentence of 15 words)"

Scenario: "Write new texts" still refuses the owner's question (amended 2026-12-14)
  Given the owner tapped "Write new texts" and its first answer is asked again
  When the second answer opens on the question the owner asked to replace
  Then the post keeps the first answer

Scenario: A question past 12 words is asked again (amended 2026-12-14)
  Given a post whose question is "Grey skies over Canggu tonight, and no plans at all to go out in the rain?" (16 words)
  When code asks once more
  Then the request holds 'Its question has 16 words: "Grey skies over Canggu tonight, and no plans at all to go out in the rain?". Its new question asks the same in at most 12 words, and its answer stays as it is.'
  And a fresh text whose question holds at most 12 words replaces it
  And the records hold "words: post-1: asked again (a question of 16 words)"

Scenario: "Brings a" stays when the guest doesn't follow (amended 2026-12-14)
  Given an answer that opens on "A therapist brings a Four-Hands Massage to life in your very own hotel room tonight."
  When code checks it
  Then it opens on the same sentence

Scenario: A photo word after "to" (amended 2026-12-14)
  Given an answer whose second sentence is "She comes to your villa to knead your shoulders."
  When code reads it
  Then it describes its photo: "knead"

Scenario: Code takes "of work" out of a long question (amended 2026-12-14)
  Given an offer post whose question is "Stiff arms and hands after days of work on your laptop in Da Nang?" (14 words)
  When code checks it
  Then its question is "Stiff arms and hands after days on your laptop in Da Nang?"
  And no second request is made for it

Scenario: The first answer stays when only the question was asked (amended 2026-12-14)
  Given a post asked again for its question alone, its answer "A therapist comes to your hotel room. Your tired fingers finally get a break from the keyboard."
  And a fresh text whose question holds 10 words and whose answer names the photo: "Your keyboard fingers trade typing for warm oil"
  When code weighs it
  Then the post takes the fresh question with its first answer
  And the records hold "words: post-1: asked again (a question of 14 words)"

Scenario: A photo verb when the therapist opens the sentence (amended 2026-12-14)
  Given an answer whose second sentence is "She comes to your villa and kneads your shoulders."
  When code reads it
  Then it describes its photo: "kneads"
  And "Your turn to stretch out." describes none
```

## Known limits

- Code reads words, not meaning: "she works every knot out of your back"
  holds no listed word and goes unseen, and a listed word used another way
  ("press pause") costs a needless second request. The lists may grow.
- Whether the second sentence is a wink, and a good one, is read by people:
  Claude and the maintainer, in the recordings. Code can't tell a wink from a
  flat line.
- The model never sees the winks of earlier days, only the recent topics: a
  wink can come back another day. Code's records already catch the two posts
  of one attempt ending on the same word.
- A wink can miss for a guest who reads English as a second language. The
  owner can edit the caption.
- The question and the story text aren't read for photo words: this rule is
  the answer's.
- Posts already on a phone don't change until they are updated or given new
  texts.

## Out of scope

- The question, the story text, the 📍, 🕑 and 👉 lines, the hashtags, the alt
  text and the images.
- Every other business.
- The other faults of 2026-11-23's "Fix first": story texts past 10 words,
  "Ttwo therapists". (Sentences past 12 words came in with the amendment for
  long first sentences.)
- A note for the owner on a flat answer.
- Winks in the answers to guests' questions and in the review replies.
