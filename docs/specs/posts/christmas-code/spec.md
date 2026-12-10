---
title: "Christmas code"
description: "A Christmas offer has a last day again, picked by the owner in its sheet; each of its posts carries code's line '🎁 Code XMAS-1214, valid until Monday 14 December' right under its offer line, the code being XMAS- and the last day's month and day, and its story text gives the code right after 'Christmas offer', on one line; Christmas is named only in the offer line, never in the question; the offer ends by itself after its last day."
status: approved
approved: { by: siegfried.bozza@protonmail.com, at: 2026-12-09T20:17:42Z }
date: "2026-12-09"
---

# Christmas code

## Goal

A few hours after the Christmas offer was built (`posts/christmas-offer`,
roadmap 2.27), the maintainer saw its weak spot: a Christmas post has no end
date, so a guest can show up weeks later and ask for the discount. In their
words: "for the clients to not asking for a discount that would have expired,
we need to give them a code on the posts, this code should be unique, visible
in the post copy, and easy to write for them".

Their first idea was the day the post was made, as "XMAS-md month day". But
the app has no database and keeps suggestions for two days: a week later,
nobody can look up when the offer behind a post ended. So the code carries
the offer's **last day**: `XMAS-1214` is good until 14 December, and anyone
at the spa sees at a glance that it is over on the 15th. The maintainer:
"Last day is better but then we need the app user to type the last day before
starting generating the post copy, right ? if we can do that let s do that".

Reading the test posts, they also asked that Christmas be named only at the
top: "'Christmas' should be mentioned only on the top (with 'offer') and not
in these parts 'Tired legs after exploring the Marble Mountains this
Christmas? 🌷' because this sentence means 'exploring the mountains ON the
xmas day' so better be something like 'Tired legs after exploring the Marble
Mountains today ? 🌷'".

## Behaviour

This item changes three things of `posts/christmas-offer`: a Christmas offer
has a last day again, its posts carry a code, and their question no longer
names Christmas. Everything else of that spec stays: the button from
1 December to 7 January, one offer at a time, the 🎄 offer line, the images
and their lower post cut.

### The last day

- The Christmas sheet asks "Until when?" again, like the special offer's
  sheet: chips "Today" (ticked by default), "3 days" and "1 week", and a
  fourth choice, **"Pick a day"**, which opens the phone's own calendar, from
  today to 7 January. The owner taps; nothing is typed. *Claude's call: the
  fourth choice, so the offer can run "until the user decides", as the
  maintainer asked for the Christmas offer.*
- The last day is never after 7 January, the last day of the Christmas
  season: a chip that would pass it gives 7 January. *Claude's call.*
- Under the choices, one line shows the last day and the code, in the
  screen's language: "until Mon 14 Dec · code XMAS-1214".
- A Christmas offer now ends by itself, like the special offer: at midnight
  at the end of its last day, on the phone's clock. Its line on "Create
  Posts" reads "🎄 10% off · 2 treatments · until Mon 14 Dec" and leaves that
  night; suggestions kept from the day before then say "Offer ended".
- A Christmas offer saved without a last day, by the version before this
  one, is dropped the next time the app opens: the owner sets it again, with
  its last day. That version had not reached production when this was
  written.

### The code

- `XMAS-`, then the last day's month and day, two digits each: 14 December
  gives `XMAS-1214`, 7 January `XMAS-0107`.
- Code writes it from the offer. The model never writes a code or a date.
- The day is readable on purpose, with no transformation: the spa checks a
  code by reading it. *Claude's call, said to the maintainer.*
- Every post of an offer carries the same code, and so do two offers that end
  the same day. The maintainer asked for a "unique" code: it is unique to a
  last day, which is what tells an ended offer from a running one. *Claude's
  call, said to the maintainer.*

### What the posts say

For a spa that comes to its guests, a post that carries the Christmas offer
reads:

```
🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌸
🎁 Code XMAS-1214, valid until Monday 14 December

Tired legs after exploring the Marble Mountains today? 🌷

🛵 <its answer, as today> 😊

📍 <as today>

🕑 <as today>

👉 Book Your Wellness on WhatsApp today: <number>
```

- **The code line** is code's: "🎁 Code XMAS-1214, valid until Monday
  14 December", on the line right under the offer line, with no blank line
  between them. The maintainer wrote the two lines in this order, and asked
  for the gift emoji.
- There is no "Offer ends …" line by the WhatsApp line: the code line gives
  the last day. The special offer keeps its "Offer ends" line.
- **Christmas only at the top.** The question, the answer and the hashtags
  never name Christmas: only the offer line does. The question is the post's
  usual one, about the guest's moment: "Tired legs after exploring the Marble
  Mountains today?" This replaces `posts/christmas-offer`'s rule that the
  question names Christmas.
  - The prompt says so.
  - A caption or a story text that still names Christmas outside code's two
    lines gets the owner's usual note, "Check the offer in this text before
    posting: Christmas." Code doesn't rewrite a question. *Claude's call.*
  - No Christmas hashtag either, to keep "only on the top" simple. *Claude's
    call: `posts/christmas-offer` allowed one.*
- 🎁 is the second emoji of a Christmas post that only code writes, with
  the 🎄.
- "Write new texts" and "Update captions" keep both lines on a post that
  carries the offer. An owner who edits the text can change or remove them,
  like any of its words.
- Every other business gets the same two lines first; the rest of its post
  is today's.

### The story text

```
🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage 🌷
```

- **One line, the code early.** The maintainer pastes the story text in the
  story's caption place, and Instagram cuts a caption there ("No, it's
  cut", 2026-12-09). So the code comes right after "Christmas offer", before
  the discount: what shows before the cut names the offer, the code and the
  discount, and nothing sits on a second line. *Claude's call on the order,
  after the maintainer's answer.*
- It leaves out "valid until …": the code shows its day, and the post gives
  the sentence. The maintainer: "yes ok".
- For a free extra: "🎄 Christmas offer 🎁 Code XMAS-1214: free Foot Massage
  with a 90-minute Thai Massage 🌷".
- The app's limit of 120 characters for a story text holds. A text that
  would pass it drops the word "Code" first: "🎄 Christmas offer 🎁
  XMAS-1214: free Surf & Sport Recovery Massage with a 90-minute Balinese
  Lulur Scrub & Massage 🌸". With the word, 4 of Sen's 56 pairs of a free
  extra and a treatment and 8 of Svarga's 42 pass 120 characters; without
  it, none does. A text that still passes is left out and recorded, as an
  offer line too long is today. *Claude's call, after the builder check.*
- **One text for both places.** The maintainer: "I can add the main story
  copy on the image itself, and use caption to paste a short story copy as i
  did until now". The same text serves both: on the story image it shows in
  full, and in the caption place what shows before the cut still gives the
  code. The app keeps one story text and one copy button, and no code is
  typed by hand. *Claude's call: one text, not two.*

### After roadmap 2.28

This item is planned and built once `posts/text-fits-image` (roadmap 2.28,
approved on 2026-12-09 and being built) is merged. Both change the same
checks, the same notes for the owner, the prompt versions and the two
recorded Christmas plans: side by side, parts of one would be done twice.
*Claude's call, after the builder check.* On top of 2.28:

- Code adds the code line as its last step, and takes it off a caption it
  reads again, as it does with the 🎄. Every check reads the caption as it is
  today: 2.28's reading of the question and of the parts of the body never
  sees the code line, and neither does the note on Christmas.
- 2.28's second request, for a text that names another part of the body
  than its image, runs as 2.28 says. Its new text gets the two lines, like
  any new text.

### What it costs

No new AI call, and the images don't change at all.

### Testing it

- Free first: unit tests, and the recorded Christmas plans replayed through
  code's checks.
- Then, asked first: the two Christmas plans of Sen and Svarga recorded
  again, on top of roadmap 2.28, since the rules the model reads change:
  2 text requests, more when 2.28's second request runs or Google cuts a
  call. The maintainer reads the 4 posts: none names Christmas under its
  first line.
- No image is made.

### Later special times

Each special time in code's list gets its code word: `XMAS` for Christmas.
Another special time brings its own, in its own spec.

### The owner guide

The Christmas line of the guide changes, in the three languages: "From
1 December to 7 January, 🎄 Christmas offer sets a Christmas offer the same
way. Pick its last day: each post then shows a code, like XMAS-1214, that
guests give you when they book. After that day, the code is no longer good."
*Claude's call.*

## Acceptance criteria

```gherkin
Scenario: Picking the last day
  Given the phone's date is Saturday 12 December
  When the owner opens "🎄 Christmas offer" and taps "3 days"
  Then the sheet shows "until Mon 14 Dec · code XMAS-1214"
  And after "Done" the offer's line ends on "until Mon 14 Dec"

Scenario: A day of the owner's own
  Given the phone's date is 12 December
  When the owner taps "Pick a day"
  Then the phone's calendar offers the days from 12 December to 7 January
  And picking 24 December gives the code XMAS-1224

Scenario: Never after 7 January
  Given the phone's date is Tuesday 5 January
  When the owner taps "1 week"
  Then the sheet shows "until Thu 7 Jan · code XMAS-0107"

Scenario: The post carries its code
  Given a Christmas offer of 10% on "Thai Massage" until 14 December
  When the owner taps "Make 2 suggestions"
  Then each caption opens on "🎄 Christmas offer: 10% off our 90-minute Thai Massage" and a flower
  And its next line is "🎁 Code XMAS-1214, valid until Monday 14 December"
  And no line says "Offer ends"

Scenario: Christmas only at the top
  Given a Christmas offer
  When the posts are planned
  Then the request tells the model never to name Christmas, a code or the last day
  And a caption whose question says "this Christmas" gets the note "Check the offer in this text before posting: Christmas."

Scenario: The story text
  Given a post that carries the Christmas offer of 10% on "Thai Massage" until 14 December
  Then its story text is "🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage" and a flower, on one line

Scenario: The offer ends by itself
  Given a Christmas offer until 14 December
  When the owner opens "Create Posts" on 15 December
  Then its line is gone and the "🎄 Christmas offer" button is back
  And yesterday's suggestions that carried it say "Offer ended"

Scenario: An offer saved without a last day
  Given a Christmas offer saved by the version before this one
  When the app opens
  Then the offer is dropped and the "🎄 Christmas offer" button shows

Scenario: New texts keep the two lines
  Given a suggestion that carries the Christmas offer
  When the owner taps "Write new texts"
  Then its new caption opens on its offer line, then its code line

Scenario: A long story text loses the word "Code"
  Given a Christmas offer of a free "Surf & Sport Recovery Massage" with "Balinese Lulur Scrub & Massage" until 14 December
  Then the post's story text is "🎄 Christmas offer 🎁 XMAS-1214: free Surf & Sport Recovery Massage with a 90-minute Balinese Lulur Scrub & Massage" and a flower

Scenario: No request for the code
  Given a Christmas offer
  When the owner makes 2 suggestions with their images
  Then code writes the code line and the story text itself
  And the app makes no request it wouldn't make for a Christmas offer without a code
```

## Known limits

- A guest can make up a code for a later day. The spa knows which offers it
  ran; the app doesn't check codes.
- The code says the last day, not the discount or the treatment: two offers
  that end the same day share it.
- The prompt keeps Christmas out of the question; when the model slips, code
  notes it for the owner and doesn't rewrite the text.
- An owner who removes the code line from a caption posts an offer with no
  code.

## Out of scope

- A code on the special offer: it already says "until …" and "Offer ends …".
- Checking a code in the app, or in the answers of the "Questions" tab.
- A code of its own for each post, or a hidden date.
- Other special times: each brings its code word in its own spec.
