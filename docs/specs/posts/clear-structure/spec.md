---
title: "Clear structure"
description: "For a spa that comes to its guests, every post has the same five parts, as in the maintainer's own post on Sen's Instagram: the question with a flower; 🛵, the answer and 😊; then three lines code writes under the caption, each a paragraph: 📍 where the business goes and its free travel, written once by the website read and shown in 'Your business'; 🕑 the opening hours, as '08h30 - 23h00 every day'; and the 👉 WhatsApp line. The fact paragraph and the second flower go; an offer post keeps its offer line first; story texts and every other business keep today's posts."
status: approved
approved: { by: siegfried.bozza@protonmail.com, at: 2026-12-01T18:11:08Z }
date: "2026-12-01"
---

# Clear structure

## Goal

On 2026-12-01 the maintainer sent a screenshot of a post on Sen's
Instagram. The image is one of the app's; they wrote the caption:

```
Stiff back from your flight to Da Nang? 🌸

🛵 Get a therapist to your hotel room for a Thai Massage. Indulge yourself, lie on your bed and just relax 😊

📍 Da Nang & Hoi An. Free travel to our core area

🕑 08h30 - 23h00 every day

👉 Book Your Wellness on WhatsApp today: +84898661224

#danang #thaimassage #mobilemassage #danangmassage
```

In their words: "I want the posts to always have this clear structure: a
hook with a question mark and flower emoji; scooter emoji + text; location
pin emoji; clock emoji; hand emoji pointing to whatsapp".

The app's post for the same image, from Sen's `posts-20` recording (roadmap
2.24), as the owner copies it:

```
A stiff back from your long flight into Da Nang? 🌸

A therapist comes to your hotel room tonight for a traditional Thai massage. You lie on a mattress in loose clothes, and she stretches your stiff back.

Open every day until 11 pm 🌺

👉 Book Your Wellness on WhatsApp today: +84898661224

#danang #thaimassage #bestdanangspas #danangwellness
```

Why it differs (read in the code, 2026-12-01):

- The question with its flower, the 👉 line and the hashtags are there
  already.
- Code removes every emoji of a spa's caption but its flowers (2.13), so a
  🛵, 📍, 🕑 or 😊 the model wrote would never reach the owner.
- No post says where the business goes. The profile's service area is a long
  list of areas and their neighbourhoods, kept for the model's places and the
  answers to guests' questions (2.21): too long for a post.
- The hours appear only on some night posts, as the fact (2.24).
- The third paragraph is a fact code deals from the highlights, and the
  caption ends on a second flower.

Asked whether the owner should type the 📍 line once, the maintainer
answered: "no, I want it to be automatic". Shown the structure below, with
Sen's example and the 📍 line written once by the website read, they
answered "Yes, write it up".

Success: in the new recordings, Sen's and Svarga's, with and without an
offer, and their new texts, every post shows the five parts in their order;
Sen's 📍 line names Da Nang and Hoi An with no one typing it; and the
maintainer would post each as it is.

## Behaviour

### Who it's for

A business that comes to its guests, as 2.24 defines it: a spa (2.13's word
test on its category) whose profile has a service area. Sen and Svarga are
both.

Every other business keeps today's posts: `posts-19`'s captions and the one
👉 line (developer's call: the 🛵 says a therapist rides to the guest, and
the pilot has no other business).

### The five parts

A post of such a business reads, as the owner copies it:

```
<question>? 🌸

🛵 <answer> 😊

📍 <where the business goes>. <its free travel>

🕑 08h30 - 23h00 every day

👉 Book Your Wellness on WhatsApp today: <number>

#<hashtags>
```

1. **The question**, the hook, alone on its first line, ending in "?" and
   one flower.
2. **The answer**, after 🛵 and a space, ending on a space and 😊.
3. **📍** where the business goes and its free travel.
4. **🕑** the opening hours.
5. **👉** the WhatsApp line.

The model writes the question and the answer. Code puts every emoji in its
place and writes the three lines (below). The hashtags stay as today.

Sen's would read:

```
Stiff back from your flight to Da Nang? 🌸

🛵 A therapist comes to your hotel room for a Thai Massage. Lie on your bed and just relax 😊

📍 Da Nang & Hoi An. Free travel to our core area

🕑 08h30 - 23h00 every day

👉 Book Your Wellness on WhatsApp today: +84898661224
```

### The caption

What the model writes, and what code makes sure of: two paragraphs with a
blank line between them, never more.

1. **The question**, as 2.24 asks it: the post's reason to book, asked to the
   guest with "you" or "your", about the moment they are living, at most 12
   words and 125 characters, ending in "?", never in the first person. One
   flower follows it: the model's, one of the five (🌸 🌺 🌼 🌷 🪷), or 🌸 when
   it wrote none.
2. **The answer**, as 2.24 asks it: what the guest gets and how easy it is,
   in two short sentences of at most 12 words each. A therapist comes to the
   guest's own room (hotel room, apartment or villa, as the profile writes
   it), and something changes for the rest of their day or evening. It may
   name the post's treatment. A person does the acting. Code puts "🛵 " before
   it and " 😊" after it.

**No third paragraph.** 2.24's fact goes: code deals none to these
businesses, and the prompt asks for none. The free travel and the hours are
the 📍 and 🕑 lines' now; the other highlights no longer appear in posts.
They stay in the profile, and answers to guests' questions still use them
(2.19).

**No second flower.** The caption ends on 😊.

The rest of 2.24's caption rules stay: the guests and therapists its set-up
shows, only what its image shows, one of the business's real places in the
question or the answer, the post's light, the banned words and clichés, no
setting, never a price, no call to action, 80 to 280 characters before the
app's lines, never "Imagine…", a "not this, it's that" contrast or an em
dash. One rule is new: never the opening hours or the free travel, which the
app's lines give.

**With a special offer.** A post that carries it opens on its offer line
(2.13b), alone, ending on a flower; then its question, alone on its line
with its flower; then the answer, after 🛵 and ending on 😊. Three paragraphs.
Today the question opens the answer's paragraph on an offer post (2.18,
amended 2026-11-12); it now has its own line, as on every other post.

```
10% off our 90-minute Thai Massage, until Sunday 1 November 🌺

Tired legs after climbing the Marble Mountains today? 🌸

🛵 A therapist comes to your Non Nuoc villa. Your legs feel light for the rest of the afternoon 😊

📍 Da Nang & Hoi An. Free travel to our core area

🕑 08h30 - 23h00 every day

Offer ends Sunday 1 November
👉 Book Your Wellness on WhatsApp today: +84898661224
```

### Code's fixes to the caption

For these businesses, code's steps on a caption, in this order. The offer
line and the prices come first, as today. Today's three-paragraph steps
don't run for them: the fact on its own line, the question joined to its
answer on an offer post, and the two flowers.

1. **Every emoji goes but the flowers**, as today.
2. **The question alone on its line.** The hook goes alone on the first line,
   as today. On a post that carries the offer, the first sentence after the
   offer line, when it ends in "?", goes alone on its line the same way.
3. **Two paragraphs**: the question and the paragraph right after it stay
   (on a post that carries the offer, three: the offer line, the question and
   the answer). Any paragraph past them goes, recorded as today (`{ field:
   'caption', reason: 'post-1: paragraph dropped "…"' }`).
4. **The cut** at 400 characters, at the last full sentence, as today.
5. **The emojis in place**: one flower at the end of the question, the
   model's if it wrote one there, or else 🌸; on a post that carries the offer,
   one at the end of its offer line too, chosen the same way; no other flower
   anywhere; "🛵 " opening the answer and " 😊" ending it. One record per
   caption, for steps 1 and 5 together, lists the emojis code removed and the
   ones it added; one the model wrote that stays counts as neither (`{ field:
   'emoji', reason: 'post-1: caption added 🛵, added 😊, removed 🌺' }`)
   (developer's call).
6. **A stop right before an emoji goes**, as today: "just relax. 😊" becomes
   "just relax 😊".

A caption whose answer is gone (every sentence held a price, say) keeps its
question and gets no 🛵 or 😊. Code writes 🛵 and 😊 only around an answer
(developer's call).

A post that carries the offer with no question after its offer line (code
records it, as today: `post-1: no question after the offer line`) has no
question line: the paragraph right after the offer line is the answer, with
🛵 and 😊, and the caption keeps two paragraphs. Without the offer, the first
line is the question whatever it ends in, as the hook is today (`post-1: hook
is no question`) (developer's call: a flower never ends a sentence that
isn't a question on an offer post, and a fact paragraph is never taken for
the answer).

### The lines under the caption

Code writes them, as it writes the 👉 line today (2.15). They show under the
caption in the suggestion's card and in its editor. The owner copies them
with the caption and its hashtags, and doesn't edit them in the post: they
come from "Your business". An edit there reaches them on every post, with no
AI call. A post whose lines change loses "copied", as one whose WhatsApp
number changes does today: the text copied before held the old lines.

Each line is a paragraph, with a blank line between them, as in the
maintainer's post. On a post that carries the special offer, "Offer ends
<day>" stays on the line right above the 👉 line, as today.

A line with nothing to say is left out, with its blank line. With no
WhatsApp number there are no lines and no posts, as today.

#### 📍 Where the business goes

"📍 ", then the profile's 📍 line as it is (the profile's new field,
`location.pinLine`, written by the website read, below).

When that field is empty (a profile read before this spec, a read that
found nothing, or an owner who emptied it), code writes the town, then the
first highlight that names free travel ("free travel", whole words, case
ignored), with ". " between them:

- Sen: "📍 Da Nang. Free travel in our core areas".
- Svarga: "📍 Canggu. Free travel within Canggu, Pererenan, Seminyak, and
  Kerobokan".

With no such highlight, the town alone. With no town, no 📍 line.

#### The website read writes it

- The read gets one more field: the line a business that comes to its
  guests shows after 📍 on its posts. It names the places a tourist would
  name: the city, when the areas the business goes to are parts of one city
  (never its districts); each town or village, when they are separate ones;
  then any other town the site says the business goes to, even on request or
  for a fee. Joined with commas and "&". Then, when the site gives free
  travel, one short sentence on where travel is free, never wider than the
  site says, without listing the places again. At most 14 words, with the
  URL of its page as its source. Empty for a business that doesn't come to
  its guests.
- The prompt's example is made up, in Maré's Lisbon (2.24's made-up
  business): "Lisbon & Cascais. Free travel in central Lisbon". Never Sen's or
  Svarga's words (developer's call: a copy would show nothing about the read).
- Expected: Sen's names Da Nang and Hoi An. Sen's site lists four Da Nang
  areas, and answers "Do you come to Hoi An?" with "On request, yes. Hoi An is
  outside our free-travel area…". Svarga's names Canggu, Pererenan, Seminyak
  and Kerobokan, the four areas its site lists, each with a page of its own.
- Code checks it as it checks the service area: a page URL as its source,
  then any emoji removed and the line cut to 14 words.
- The brand prompt becomes `brand-11` and the profile version 5. A saved
  version-4 profile reads as version 5 with the field empty, so its posts get
  code's line until the next read.
- "Your business" shows it in its place section, right after "Where you go":
  "📍 line on your posts" (Indonesian "Baris 📍 di postingan Anda", Vietnamese
  "Dòng 📍 trên bài đăng của bạn"). The owner can change it like any other
  field, but never has to (developer's call). It is never listed among the
  missing details. What the owner types is kept as typed, as in every field,
  with no 14-word cut (that is for the read's line); a 📍 they type at its
  start isn't written twice (developer's call).
- The posts' AI never gets it: it stays out of the profile the posts' prompts
  send and out of the profile's hash, so changing it puts no post out of date.
  Only the 📍 lines change.
- The hours stay in the profile the posts' AI gets, and in its hash, as today
  (developer's call: the model still needs them so a night post never falls
  after closing time, and taking them out would change every profile's hash,
  setting off an automatic caption update, an AI call, on every phone).

After this ships, Sen and Svarga get the read's line by tapping "Read it
again" once. As today, that replaces their own edits with what the website
says, and Shopfront asks first. Until then, their posts show code's line.

#### 🕑 The opening hours

"🕑 ", then the profile's hours as code writes them:

- **Open every day, with one opening and one closing time**: "08h30 - 23h00
  every day". Hours and minutes in two digits with "h" between them, then a
  space, a dash and a space; midnight is "00h00" (the maintainer's own
  form). Sen's "08:30-23:00 daily" and Svarga's "Mo-Su 08:30-23:00" both give
  "08h30 - 23h00 every day".
- **Open round the clock, every day**: "Open 24 hours, every day".
- **Open every day, opening at different times but closing at one time**:
  2.24's words, "Open every day until 10 pm".
- **Anything else** (hours that skip a day, close at different times on
  different days, or that code can't read): no 🕑 line.

#### 👉 The WhatsApp line

Unchanged: "👉 Book Your Wellness on WhatsApp today: <number>", with "Offer
ends <day>" on the line above it on a post that carries the offer.

### What the model gets

`posts-21`, for these businesses, in the plan, caption updates and new
texts: `posts-20` with these changes.

- The caption: two paragraphs, never more; on a post that carries the offer,
  three: its offer line, its question, its answer. "The app puts 🛵 before
  the second paragraph and 😊 after it, and adds its 📍, 🕑 and WhatsApp lines
  after the caption: write none of them."
- The emojis: one flower right after the question (on a post that carries
  the offer, one after its offer line too), and no other emoji.
- No fact: the third paragraph's rule, `### Facts` in the plan's user text
  and each post's `fact` in a caption update's and new texts' go. "Facts only
  from the profile and the post's fact" becomes "Facts only from the profile".
- New: "Never the opening hours or the free travel: the app's lines give
  them."
- New texts: "Its fact is new: use it" goes, and "Never the fact, the opening
  or the ending of the post under `### Other post`" becomes "Never the
  opening or the ending…".
- The samples (2.24's five posts of Maré) lose their third paragraph and
  second flower: each shows its question with its flower and its answer, and
  the text says "the two paragraphs". "Maré's facts" go, and with them the
  three listed phrases of Maré's facts ("within the hour", "no payment
  until", "until midnight"). The story texts stay.
- The rest of `posts-20` stays: what a post is for, the five reasons, the
  story text, the image rules.

Every other business keeps `posts-19`.

### Facts, no longer dealt

Code deals these businesses no fact. Their plan's set-ups carry none, a
caption update and new texts send none, and a saved post's fact is no longer
sent. A highlight that turns a request away still never reaches the posts'
AI (2.24): the profile it gets still holds the highlights.

### Story texts

Unchanged (2.18, 2.24): at most 10 words, one flower, the moment and that
the business comes to the guest; an offer post's story text is its offer
line.

### Posts already on the phone

Their captions stay as they were (three paragraphs, two flowers) until a
caption update or new texts rewrite them in the new form. Their lines change
at once: they get the 📍 and 🕑 lines, so one already copied loses "copied"
once (developer's call: the lines are the business's facts, true for
yesterday's posts too, and the phone keeps only two days of them, 2.25).

### Code's records

2.24's records stay: a question in the first person, a question that misses
its reason, a highlight that turns a request away, a copied sample, a caption
for two guests or two therapists on an image of one. The repeat records
compare sentences with their emojis removed, so the 😊 that ends every
caption is never a repeated ending.

### The owner guide

"Tap Copy. It copies the caption, your WhatsApp line and the hashtags"
becomes "…the caption, the lines under it (where you go, your hours and your
WhatsApp) and the hashtags", in English, Indonesian and Vietnamese.

### Recordings

Sen's and Svarga's website reads are recorded again with `brand-11`: 2
Flash-Lite requests. Their plans with and without an offer, and their new
texts, are recorded with `posts-21`: 6 Flash-Lite requests. All of them with
the maintainer's go-ahead, never on a pilot day.

## Acceptance criteria

```gherkin
Scenario: A Sen post has the five parts
  Given Sen's profile, read with brand-11
  When the owner makes an attempt without an offer
  Then each caption is its question ending in "?" and a flower, a blank line, then "🛵 ", its answer and " 😊"
  And under the caption come "📍 Da Nang & Hoi An…", "🕑 08h30 - 23h00 every day" and "👉 Book Your Wellness on WhatsApp today: +84898661224", each a paragraph
  And the copied text is the caption, the three lines and the hashtags, with a blank line between each part

Scenario: An offer post keeps its offer line first
  Given Sen's profile and 10% off 90-minute sessions until Sunday 1 November
  When the owner makes an attempt
  Then each caption opens on its offer line ending on a flower, then its question alone on its line with a flower, then "🛵 ", its answer and " 😊"
  And "Offer ends Sunday 1 November" is on the line right above the 👉 line

Scenario: The model writes a fact paragraph out of habit
  Given the model answers a question, an answer and a third paragraph
  When code checks the post
  Then the third paragraph goes, recorded as a dropped paragraph

Scenario: Code puts the emojis in place
  Given the model's answer has no 🛵, ends on "relax." and a 🌺, and its question has no flower
  When code checks the post
  Then the question ends on 🌸, the answer reads "🛵 … relax 😊", and the 🌺 is gone
  And one record lists the changes

Scenario: Sen's website read finds Hoi An
  Given Sen's saved website
  When the website read runs with brand-11
  Then its 📍 line names Da Nang and Hoi An, in at most 14 words, with a page of the site as its source
  And "Your business" shows it as "📍 line on your posts"

Scenario: A profile read before this spec
  Given a saved version-4 profile with the town "Da Nang" and the highlight "Free travel in our core areas"
  When its posts show
  Then their 📍 line is "📍 Da Nang. Free travel in our core areas"

Scenario: The owner changes the 📍 line
  Given two posts on the phone, one of them copied
  When the owner changes the 📍 line in "Your business"
  Then both posts show the new 📍 line, with no AI call
  And the copied post loses "copied"

Scenario: Hours that skip a day
  Given the hours "Mo-Fr 09:00-21:00"
  When a post shows
  Then it has no 🕑 line, and its 📍 line is followed by its 👉 line

Scenario: Any other business
  Given a café's profile
  When the owner makes an attempt
  Then its posts are as today: posts-19's captions and the one 👉 line

Scenario: The recordings
  Given new recordings for Sen and Svarga, with and without an offer, and their new texts
  Then every post shows the five parts in their order
  And the maintainer would post each as it is
```

## Known limits

- The read's 📍 line is the AI's reading of the website: it may miss a town
  the site names only once, or name one the owner wouldn't. The owner sees it
  in "Your business" and can change it.
- Sen and Svarga see the read's line only after tapping "Read it again",
  which replaces their own edits; until then, code's line from the town and
  the free-travel highlight, without Hoi An.
- The 📍 and 🕑 lines are not translated in the owner's-language view, like
  the 👉 line today.
- "08h30" is the maintainer's form of the hours; a tourist from the United
  States may expect "8:30 am".
- After the update, every copied post on the phone loses "copied" once.

## Out of scope

- The faults the maintainer marked "Fix first" in the `posts-20` recordings
  (2026-11-23): a part of the body that differs from the image in 2 posts of
  8, answers with sentences of 19 or 20 words, story texts past 10 words.
  This spec doesn't address them; the new recordings show whether they
  remain.
- Other businesses' posts, and businesses that come to their guests but
  aren't spas.
- The owner typing their own 📍 line from scratch: they can change the read's.
- Translating the lines under the caption.
