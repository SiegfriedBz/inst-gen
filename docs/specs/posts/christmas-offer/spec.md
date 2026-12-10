---
title: "Christmas offer"
description: "From 1 December to 7 January, 'Create Posts' has a second offer button, '🎄 Christmas offer': the special offer's first two questions, with no end date. Both suggestions of an attempt then open on code's line '🎄 Christmas offer: …', ask their question about Christmas, and show in their images a few red and gold baubles and a small snow globe holding a thing of the business's country. It runs until the owner removes it, one offer at a time, with no extra AI call."
status: approved
approved: { by: siegfried.bozza@protonmail.com, at: 2026-12-09T15:37:18Z }
date: "2026-12-09"
---

# Christmas offer

## Goal

On 2026-12-09 the maintainer asked for special offers "like for xmas": the
copy should say something about Christmas, and the images should show
"visible yet discreet signs of xmas", without burning many credits on the
Google keys.

Today's special offer (`posts/special-offer`) can't do it. It runs a week at
most, and its posts never say Christmas: on 9 December, "10% off our
90-minute Traditional Balinese Massage, until Tuesday 15 December" reads
oddly for a Christmas offer. And Christmas has no single day: 25 December
for most guests, 7 January for Russian and other Orthodox guests. In the
maintainer's words, the offer "should last until the user decides".

This item adds a Christmas offer, set in the same few taps. Its posts say it
is a Christmas offer, ask their question about Christmas, and show a small
touch of Christmas in their images. It costs nothing more to run: it rides
on the requests the app already makes.

Christmas is the first of the special times. Others (New Year, Tết) can come
later, each with its own button and touches, in their own specs.

## Behaviour

> Changed by `posts/christmas-code` (2026-12-09): a Christmas offer has a last day again, picked in its sheet, and ends by itself after it; each of its posts carries a code line under its offer line, and its question no longer names Christmas.

### The button

- From 1 December to 7 January, both days included, by the phone's calendar,
  "Create Posts" shows a second button next to "+ Special offer":
  **"🎄 Christmas offer"**. The rest of the year it isn't there.
- It opens the offer sheet titled "Christmas offer", with the special offer's
  first two questions, their choices and defaults unchanged: "What kind of
  offer?" (a discount, 10% ticked, or a free extra) and "On which
  treatments?", with its 90-minute rule. There is no "Until when?".
- Once set, the button becomes the offer's line, as the special offer's does
  but with no end: "🎄 10% off · 2 treatments", with an "✕" to remove it.
  Tapping the line reopens the sheet on its answers.
- **One offer at a time.** While a special offer is set, the Christmas sheet
  shows "This replaces your special offer." above "Done", and "Done" replaces
  it. The special offer's sheet does the same the other way round: "This
  replaces your Christmas offer." Both buttons stay on screen.
- It applies to the next "Make 2 suggestions", like the special offer:
  suggestions already on screen don't change.
- **No end date.** It stays on the phone until the owner taps "✕", past 7
  January too: its line stays on "Create Posts", with its "✕", when the
  button is gone. Midnight and Google's reset leave it.
- A treatment renamed or removed in "Your business" leaves it, as for the
  special offer; with no treatment left, or a free extra whose treatment
  left, it goes.

### What the posts say

With a Christmas offer, both suggestions of an attempt carry it, as with the
special offer (`posts/two-suggestions`). For a spa that comes to its guests,
each reads:

```
🎄 Christmas offer: 10% off our 90-minute Traditional Balinese Massage. 🌸

<its question, naming Christmas> 🌸

🛵 <its answer, as today> 😊

📍 <as today>

🕑 <as today>

👉 Book Your Wellness on WhatsApp today: <number>
```

- **The offer line** is code's, as today, with "🎄 Christmas offer: " in
  front and no end date: "🎄 Christmas offer: 10% off our 90-minute
  Traditional Balinese Massage." For a free extra: "🎄 Christmas offer: free
  Foot Massage with a 90-minute Traditional Balinese Massage." The flower
  after it stays.
- **The story text** is that line and its flower, as today.
- **The question** names Christmas once, tied to the post's reason to book
  (the maintainer agreed to "Christmas Eve for the two of you?" as the idea).
  It never names one day of Christmas (Christmas Eve, Christmas Day,
  25 December): guests keep it on different days. *Claude's call, from the
  maintainer's 7 January remark.*
- **The answer**, the 📍 and the 🕑 lines don't change.
- **The booking line** has no "Offer ends …". An owner who wants an end date
  types it into the post's text.
- The 🎄 is the only new emoji: in the offer line and its story text, nowhere
  else.
- "Write new texts" and "Update captions" keep the Christmas line, and a
  question naming Christmas, on a post that carries it.
- Hashtags follow today's rules: a Christmas one is allowed, never required.
  *Claude's call.*
- The owner's-language view translates the post as it does today.
- Every other business gets the same line, story text and question naming
  Christmas; the rest of its post is today's.
- The suggestion tile's badge reads "🎄 10% off" or "🎄 Free extra". It never
  says "Offer ended": the offer has no end. *Claude's call.*

### What the images show

Both images of an attempt with a Christmas offer, and every image made later
for one of its posts ("Create new image"), get a discreet touch of Christmas,
which code adds to the image request:

- a few red and gold Christmas baubles;
- a small snow globe, with snow and shining glitter inside, as in the photo
  the maintainer sent, holding a tiny thing of the business's country:
  - Vietnam (Sen): a conical hat;
  - Bali (Svarga): a Balinese temple gate, and the same for the rest of
    Indonesia (*Claude's call*);
  - anywhere else: no thing named, the image model picks (*Claude's call*);
- both on a small table or tray beside the guest, at the height of the bed
  or mattress: small, but sharp enough to see; never in front of the massage,
  never covering a guest or a therapist.

**Balanced on the golden ratio.** The image request asks for the massage on
one golden-section line, a little more than a third in from one side of the
image, and the Christmas touch toward the other side, near the other
golden-section line, at the same height. Neither is in the centre, and the
touch is never at the bottom edge or at the top. The images of posts without
a Christmas offer keep today's framing, the subject in the middle. It costs
nothing: it is words in the request the app already sends. *Amended twice on
2026-12-09. In the first four images the touch sat on a tray at the bottom
edge, which the post's crop cut off; the maintainer: "both stories and posts
images should have visible xmas attributes, not just the stories". Then,
before the next images: "makes the images balanced, the xmas attributes
should not be in the center", and "would it be possible to use some golden
number ratio on the main images items?".*

**The post shows it too.** The post image is cut from the story image: for
every other image, its middle. The image model follows the request's balance
roughly: in seven of the first eight Christmas images it put the touch on a
tray near the bottom of the story, off the centre but below the post's
middle cut, which lost it. So the post of an image with a Christmas touch is
cut lower: it starts 470 rows down the story's 1,920 and leaves its last
100, instead of 285 above and 285 below. On those eight images, every post
then shows the massage and the touch, and no head is cut. The story is the
whole image, as today. *Amended 2026-12-09, after the second four images:
their clothes and their balance were right, and three of their four posts
still lost the touch.*

**Wider photos only.** Two of the four scenes code deals are close-ups with
no tray or table in them: `detail` (a close view of the hands on the body)
and `guest` (from above). While a Christmas offer is on, code deals the two
wider scenes instead, `treatment` (from the side) and `place` (the room), one
each, in either order, so the touch always has a place to sit. Close-ups come
back once the offer is removed. A new image keeps its post's scene. *The
maintainer's choice, 2026-12-09, after the builder check.*

Nothing else changes, and nothing else says Christmas (*Claude's call, said
to the maintainer on 2026-12-09*): no tree, no lights, no hats, no words or
letters; guests and therapists dressed as today; the room, the light, the
flower and the pose as today. The post plan's own image prompt never names
Christmas or a Christmas thing: the prompt says so, and code drops any of its
sentences that does before the image model reads it.

### What it costs

No new AI call. The plan, "Write new texts", "Update captions" and the image
requests are the ones the app already makes, one each. An image costs what it
costs today, and the daily limits don't change.

### Testing it

The maintainer asked not to burn many credits, so:

- Free first: unit tests; the recorded Christmas plans replayed through
  code's checks, with no request; the image requests printed, with no call.
- Then, each run asked first: one plan with a Christmas offer per spa (Sen,
  Svarga), 2 text requests; then the two images of each plan, one day and
  one night, one from the side and one of the room: 4 images, about $0.20 of
  the image balance.
- The maintainer reads the 4 posts and the 4 images before the item is done.
  If the touch is too big, too small or missing, its words change, and the
  4 images are made again only with their OK (another $0.20).

### Later special times

Code keeps the special times in one list: each with its name, its emoji, the
days its button shows, the words its line opens on, its question rule and its
image touch. Christmas is the only one. New Year or Tết is a new entry in its
own spec, with the touches the maintainer picks.

### The owner guide

The special offer's part of the guide gets one line, in the three languages:
"From 1 December to 7 January, 🎄 Christmas offer sets a Christmas offer the
same way. It has no end date: tap ✕ when Christmas is over." *Claude's call.*

## Acceptance criteria

```gherkin
Scenario: The button shows in the Christmas season
  Given the phone's date is 1 December, or 7 January
  When the owner opens "Create Posts"
  Then "🎄 Christmas offer" shows next to "+ Special offer"

Scenario: Not outside it
  Given the phone's date is 30 November, or 8 January, and no Christmas offer is set
  When the owner opens "Create Posts"
  Then there is no "🎄 Christmas offer" button

Scenario: Setting a Christmas offer
  Given the phone's date is 9 December
  When the owner taps "🎄 Christmas offer", ticks "Traditional Balinese Massage" and taps "Done" with "A discount" at 10%
  Then the button reads "🎄 10% off · 1 treatment", with an "✕"
  And the sheet had no "Until when?"

Scenario: One offer at a time
  Given a special offer is set
  When the owner opens "🎄 Christmas offer"
  Then the sheet shows "This replaces your special offer."
  And after "Done" only the Christmas offer is set

Scenario: Christmas posts
  Given a Christmas offer of 10% on "Traditional Balinese Massage"
  When the owner taps "Make 2 suggestions"
  Then each caption opens on "🎄 Christmas offer: 10% off our 90-minute Traditional Balinese Massage." and a flower
  And its question names Christmas, and no single day of it
  And its story text is that line and its flower
  And no line says "Offer ends"

Scenario: The images
  Given a Christmas offer, at Sen
  When the two images are made
  Then one is seen from the side and the other shows the room
  And each image request asks for red and gold baubles and a small snow globe with snow and glitter, holding a tiny conical hat
  And it asks for the massage and the touch balanced on the golden ratio, at the same height, neither in the centre
  And no other sentence of it names Christmas or a Christmas thing

Scenario: The post keeps the touch
  Given an image made for a post that carries the Christmas offer
  When its post image is cut from its story image
  Then the post starts 470 rows down the story and leaves its last 100 rows
  And the post of any other image is still the middle of its story

Scenario: A new image keeps the touch
  Given a suggestion that carries the Christmas offer
  When the owner taps "Create new image"
  Then its image request asks for the baubles and the snow globe

Scenario: New texts keep Christmas
  Given a suggestion that carries the Christmas offer
  When the owner taps "Write new texts"
  Then its new caption opens on its Christmas line, and its question names Christmas

Scenario: It lasts until removed
  Given a Christmas offer set on 20 December
  When the owner opens "Create Posts" on 10 January
  Then its line still shows, with its "✕"
  When the owner taps "✕"
  Then the next suggestions carry no offer, and their images no Christmas touch

Scenario: No extra request
  Given a Christmas offer
  When the owner makes 2 suggestions with their images
  Then the app makes one plan request and two image requests, as without it
```

## Known limits

- An owner who forgets the offer keeps getting Christmas posts after the
  holidays: its line on "Create Posts" is the only reminder.
- The image model decides how big the baubles and the globe come out. The
  test round checks 4 images, not every batch; "Create new image" makes
  another.
- The thing inside the globe is tiny: on the post's 4:5 crop it may be hard
  to make out.
- The golden ratio is asked in words: the image model follows it roughly,
  not to the pixel.
- The post of a Christmas image shows more of the floor and less of the
  ceiling than other posts, and a therapist standing tall near the camera can
  have the top of her hair at its top edge.
- Christmas posts have no close-ups, so their photos vary less while the
  offer is on.

## Out of scope

- Other special times (New Year, Tết, Valentine's Day): each in its own spec.
- Christmas posts without an offer.
- An end date picked in the app: the owner types it into the text.
- Christmas in review replies and answers to questions.
- Any other change to the special offer than "This replaces your Christmas
  offer.".
