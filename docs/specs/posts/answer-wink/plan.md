# A wink in the answer: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans
> to implement this plan task-by-task, inline (AGENTS.md). Steps use checkbox
> (`- [ ]`) syntax for tracking.

**Goal:** For a business that comes to its guests, the answer after 🛵 ends on
a wink about the guest's own day, never on what the photo shows, and code asks
once more for a post whose answer describes its photo.

**Architecture:** A new reader, `lib/posts/photo.ts`, finds the photo's words
in a post's answer, using the tokens `lib/posts/parts.ts` already reads. The
second request of `posts/text-fits-image` (`fixParts`) is asked for either
fault, once a post, and records each. The prompt `posts-27` asks for the wink
and Maré's samples show it.

**Tech Stack:** TypeScript, Vitest, Gemini Flash-Lite through
`lib/ai/text-model.ts`, pnpm.

**Spec:** `docs/specs/posts/answer-wink/spec.md`

## Global Constraints

- Only posts with a reason to book are read (`post.setup?.reason`); every other
  business keeps `posts-26` and is never read for photo words.
- `REASONS_PROMPT_VERSION` becomes `posts-27`; `POSTS_PROMPT_VERSION` stays
  `posts-26`.
- The answer: two short sentences of at most 12 words each
  (`POSTS_LIMITS.sentenceAsked`).
- The prompt quotes no wink: none of the four approved Sen answers, no made-up
  one. Maré's samples show it.
- One second request a post, whatever asks for it; never a third. 20 s each,
  none under 5 s left (`FIX_MS`, `FIX_MIN_MS`, unchanged).
- No note for a photo fault; 2.28's part note is unchanged.
- Records: `{ field: 'photo', reason: 'post-1: asked again ("kneels", "mattress", "pressing")' }`
  and `{ field: 'photo', reason: 'post-1: "kneels", "mattress", "pressing"' }`.
- Log line: `photo_fixes=<n> photo_misses=<n>` right after `part_misses`.
- Every visible string in three languages: this item adds none.
- Commits: Conventional Commits, scope `posts` (or `docs`), subject in lower
  case; stage files by path.

## Review Focus

1. A first sentence that names a treatment by a short name ("a Lulur scrub",
   "Hot stone") is no photo: no needless second request. Task 1 pins it.
2. The guest's own hands on an arms-and-hands post ("your hands", "your
   palms") are no photo. Task 1 pins it.
3. Ordinary phrases holding a listed word ("palm trees", "beach towel", "yoga
   mat", "midnight oil") are no photo. Task 1 pins it.
4. A post whose first text names another part, and whose second text fixes
   the part but describes its photo: the second text is kept, with a `part:`
   fix and a `photo:` miss. Task 2 pins it.
5. An offer post: its first paragraph (offer line and 🎁 code line) is never
   read. Task 1 pins it.

---

### Task 1: The photo's words in an answer

**Files:**
- Create: `lib/posts/photo.ts`
- Modify: `lib/posts/parts.ts` (export the token reader and the caption's
  texts; `partFault` uses the latter, behaviour unchanged)
- Test: `tests/unit/posts-photo.test.ts` (new), `tests/unit/posts-parts.test.ts`
  (still green, untouched)

**Interfaces:**
- Produces, in `lib/posts/parts.ts`:
  - `readWords(text: string, treatments?: readonly string[]): string[]`:
    today's `tokens(cleaned(text, treatments))`, lower case, treatment names
    and set phrases out, `.` for a break, `,` kept.
  - `captionTexts(post: Post): { question: string; rest: string }`: today's
    split in `partFault` (an offer post's first paragraph dropped, then
    `plainSentences`, the first sentence the question, the others joined by
    `\n`).
- Produces, in `lib/posts/photo.ts`:
  - `PHOTO_WORDS: { does: readonly string[]; hands: readonly string[]; things: readonly string[]; pose: readonly string[] }`
  - `photoWords(text: string, treatments?: readonly string[]): string[]`: the
    photo words the text holds, lower case, in their order, each once, as the
    text writes them ("kneels", "massage beds", "her hands").
  - `photoFault(post: Post, treatments?: readonly string[]): string[] | null`:
    `photoWords(captionTexts(post).rest, treatments)` for a post with a
    reason, or null when it holds none or the post has no reason.

The lists (singular; code adds the forms below):

| Key | Words |
|---|---|
| `does` | kneel, press, stretch, knead |
| `hands` | palm, thumb, elbow |
| `things` | mattress, mat, massage bed, massage table, towel, oil, stone, scrub, pillow, bowl, reclining chair, loose clothes, cotton clothes |
| `pose` | face down, face up |

Forms: kneels, kneeling, knelt; presses, pressed, pressing; stretches,
stretched, stretching; kneads, kneaded, kneading; an `s` plural for every
noun, `-es` after `ss` (mattresses). "Loose clothes", "cotton clothes", "face
down" and "face up" have no other form.

Rules the tests pin (the builder's calls, written in the journal):
- `hand` and `finger` (and plurals) count only right after her, his, their,
  therapist's, therapists', skilled, expert, warm, strong, gentle or firm, and
  are returned with that word ("her hands").
- `palm`, `thumb` and `elbow` don't count right after "your": the guest's own.
- Not counted: "palm tree(s)", "beach towel(s)", "yoga mat(s)", "smoothie
  bowl(s)", "midnight oil".
- A treatment's short name: a listed word right after a word of one of the
  business's treatment names (that word not being massage, and, or, of, the)
  doesn't count: "Lulur scrub", "Hot stone", "Aroma oil", "Thai stretching".

- [ ] **Step 1: Write the failing tests** in `tests/unit/posts-photo.test.ts`

```ts
const SVARGA = ['Traditional Balinese Massage', 'Four-Hands Massage', 'Couple Massage',
  'Deep Tissue Tension Release', 'Surf & Sport Recovery Massage',
  'Balinese Lulur Scrub & Massage', 'Foot Reflexology'];

describe('photoWords', () => {
  it("finds the maintainer's flat line", () =>
    expect(photoWords('A therapist comes to your villa tonight. She kneels beside your hip on a floor mattress, pressing into your back so you rest well.'))
      .toEqual(['kneels', 'mattress', 'pressing']));
  it('finds the recorded flat lines it can', () => {
    expect(photoWords('A therapist comes to your My Khe hotel room. She stretches your legs so your evening stays relaxed.')).toEqual(['stretches']);
    expect(photoWords('Tonight a therapist comes to your An Thuong apartment and works your back on a firm floor mat.')).toEqual(['mat']);
  });
  it("finds the therapist's hands, with whose they are", () => {
    expect(photoWords('Her hands find every knot.')).toEqual(['her hands']);
    expect(photoWords('Two therapists come to your villa, and their hands work in step.')).toEqual(['their hands']);
    expect(photoWords("The therapist's palms on your back.")).toEqual(['palms']);
  });
  it('finds two-word things and poses', () =>
    expect(photoWords('Face down on two massage beds, in loose cotton clothes.'))
      .toEqual(['face down', 'massage beds', 'cotton clothes']));
  it('finds nothing in a wink', () => {
    for (const wink of ['The laptop gets the night off, and so does your back.',
      'Your back lands in Da Nang at last.',
      'Your legs did the Marble Mountains, so the spa comes to them.',
      'For once, nobody has to wait their turn.']) expect(photoWords(wink)).toEqual([]);
  });
  it("leaves the guest's own hands", () => {
    expect(photoWords('Your hands get their holiday in Bali too.')).toEqual([]);
    expect(photoWords('Your palms and wrists get the afternoon off.')).toEqual([]);
  });
  it('leaves ordinary phrases', () =>
    expect(photoWords('Palm trees, a beach towel, a yoga mat, a smoothie bowl and the midnight oil.')).toEqual([]));
  it("takes the treatments' names out, short ones too", () => {
    expect(photoWords('A therapist brings a Balinese Lulur Scrub & Massage to your Seminyak hotel.', SVARGA)).toEqual([]);
    expect(photoWords('A therapist brings a Lulur scrub to your villa.', SVARGA)).toEqual([]);
    expect(photoWords('A therapist brings a Lulur scrub to your villa.')).toEqual(['scrub']);
  });
  it('misses what it has no word for (Known limits)', () =>
    expect(photoWords('They work in sync on your shoulders and neck while you rest inside.')).toEqual([]));
});

describe('photoFault', () => {
  const laptop = setupAt('night', { reason: 'laptop', bodyPart: 'back', look: 'thai' });
  it('reads the answer only', () => {
    expect(photoFault(post({ setup: laptop, caption: 'Tired back after days of work on a laptop in An Thuong? 🌷\n\n🛵 A therapist comes to your villa tonight. She kneels beside your hip on a floor mattress 😊' })))
      .toEqual(['kneels', 'mattress']);
    expect(photoFault(post({ setup: laptop, caption: 'Floor mattress tonight? 🌸\n\n🛵 A therapist comes to your villa 😊' }))).toBeNull();
  });
  it("never reads an offer post's first paragraph", () =>
    expect(photoFault(post({ setup: laptop, offer: true, caption: '🎄 Christmas offer: 10% off our 90-minute Hot Stone Massage 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December\n\nTired back after a week on the laptop? 🌷\n\n🛵 A therapist comes to your villa tonight. The laptop gets the night off, and so does your back 😊' }))).toBeNull());
  it('never reads a post without a reason', () =>
    expect(photoFault(post({ caption: 'Sore back? 🌸\n\n🛵 She kneels beside you 😊' }))).toBeNull());
});
```

(`post`, `setupAt` from `./helpers/posts`; `offer: true` stands for whatever
`Post['offer']` takes, as `posts-parts.test.ts` builds an offer post.)

- [ ] **Step 2: Run them to see them fail**

Run: `pnpm vitest run tests/unit/posts-photo.test.ts`
Expected: FAIL, `Cannot find module '@/lib/posts/photo'`.

- [ ] **Step 3: Export `readWords` and `captionTexts` from `lib/posts/parts.ts`,
  and write `lib/posts/photo.ts`**

`partFault` uses `captionTexts`; nothing else in `parts.ts` changes. In
`photo.ts`, match one-word entries on a token and two-word entries on two
tokens in a row, over `readWords(text, treatments)`.

- [ ] **Step 4: Run the posts tests**

Run: `pnpm vitest run tests/unit/posts-photo.test.ts tests/unit/posts-parts.test.ts`
Expected: PASS, both files.

- [ ] **Step 5: Commit**

```bash
git add lib/posts/photo.ts lib/posts/parts.ts tests/unit/posts-photo.test.ts
git commit -m "feat(posts): read the photo's words in a post's answer (roadmap 2.30)"
```

---

### Task 2: The second request, for a photo too

**Files:**
- Modify: `lib/posts/part-fix.ts` (`fixParts`), `lib/posts/run.ts`,
  `lib/posts/log.ts`, `lib/usage/meter.ts` (its comment on `partFixes` only),
  `scripts/eval-posts.ts` and `AGENTS.md` (the cost line: "or its answer
  described its photo")
- Modify: `tests/unit/helpers/posts.ts`: `modelPost`'s caption becomes
  `` `Caption ${i + 1}. Slow hands after a day in Canggu.` `` ("oil" is a photo
  word now, and would send every run test with Svarga's profile a second
  request)
- Test: `tests/unit/posts-part-fix.test.ts`, `tests/unit/posts-run.test.ts`,
  `tests/unit/posts-log.test.ts`, `tests/unit/posts-route-fix.test.ts`

**Interfaces:**
- Consumes: `photoFault(post, treatments)` (Task 1), `partFault` (today).
- Produces: `fixParts(posts, opts)` returns
  `{ posts; dropped; fixes; misses; photoFixes: number; photoMisses: number; replaced }`,
  `fixes` and `misses` still the part's. `PostsLog` gains
  `photoFixes: number` and `photoMisses: number`.

What `fixParts` does with each post, in order:
1. Asked again when `partFault(post) || photoFault(post)`, once, as today
   (time, pool, signal unchanged).
2. A fresh text replaces the first when `fresh && !partFault(fresh) && (!photoFault(fresh) || partFault(first))`.
3. Part records as today, from the first text's part fault.
4. Photo records: when the first answer held photo words and the kept text
   holds none, `photo: id: asked again ("…")` with the first's words and
   `photoFixes += 1`; whenever the kept text holds photo words, `photo: id: "…"`
   with the kept text's words and `photoMisses += 1`.

`run.ts` holds back a post with either fault until it is settled
(`step.second && (partFault(…) || photoFault(…))`), and sets
`entry.photoFixes` and `entry.photoMisses` from `fixParts`.

- [ ] **Step 1: Write the failing tests**

In `tests/unit/posts-part-fix.test.ts`, with
`FLAT = { caption: 'Sore back after the surf at Echo Beach? 🌸\n\n🛵 She kneels beside your hip on a floor mattress 😊', storyText: BACK.storyText }`
and `WINK = { caption: 'Sore back after the surf at Echo Beach? 🌸\n\n🛵 Tomorrow\'s waves will need that back 😊', storyText: BACK.storyText }`:
- `'asks again for an answer that describes its photo, and takes a wink'`:
  one call; the post takes `WINK`; `dropped` is
  `[{ field: 'photo', reason: 'post-1: asked again ("kneels", "mattress")' }]`;
  `{ fixes: 0, misses: 0, photoFixes: 1, photoMisses: 0 }`; no note.
- `'keeps the first answer, with no note, when the second describes its photo too'`:
  answers `FLAT`; the post is the first; `dropped` is
  `[{ field: 'photo', reason: 'post-1: "kneels", "mattress"' }]`;
  `photoMisses: 1`; `unchecked` holds no flag.
- `'asks once for both faults'`: a post on `LEGS` whose answer holds
  "kneels"; one call, never a second.
- `'a wrong part is worse than a flat line'`: the first text is `LEGS`, the
  fresh one `FLAT`; the fresh one is kept; `dropped` holds `ASKED` and
  `{ field: 'photo', reason: 'post-1: "kneels", "mattress"' }`;
  `{ fixes: 1, misses: 0, photoFixes: 0, photoMisses: 1 }`.
- `'records a flat answer that gets no request'`: `msLeft: () => 0`;
  `photo: post-1: "kneels", "mattress"`, `photoMisses: 1`, no call.
- The first test's `toEqual` gains `photoFixes: 0, photoMisses: 0`.

In `tests/unit/posts-run.test.ts`, in `describe('a text that names another
part of the body than its image')`:
- `'an answer that describes its photo is asked again, and never shown'`: a
  plan whose post 1 caption is `'Grey skies over Canggu, and no plans to go
  out? 🌸\n\nA therapist comes to your Canggu villa. She kneels beside your
  hip on a floor mattress.'` (no part named, so only the photo asks; a
  question other than `NO_PART`'s) and a recorded second answering
  `NO_PART`; lines are `['post', 'final']`, post 1 opens on "Rain over
  Canggu", calls are `['plan', 'rewrite']`, the records hold
  `post-1: asked again ("kneels", "mattress")`, and the log entry has
  `{ photoFixes: 1, photoMisses: 0, partFixes: 0, partMisses: 0 }`.
- `'"Write new texts" asks once more for an answer that describes its photo'`:
  as the test `'"Write new texts" asks once more by itself, in one step'`,
  with the flat answer.

In `tests/unit/posts-log.test.ts`: every entry gains `photoFixes`,
`photoMisses`; the two lines read `… part_fixes=0 part_misses=0 photo_fixes=0 photo_misses=0 model_ms=…`
and `… part_fixes=2 part_misses=1 photo_fixes=3 photo_misses=1 model_ms=…`.

In `tests/unit/posts-route-fix.test.ts`: `'"Write new texts" for a flat
answer: two from the pool, one new text'`, as its part twin, with the flat
answer; `{ pool: 2, owner: 1 }`.

- [ ] **Step 2: Run them to see them fail**

Run: `pnpm vitest run tests/unit/posts-part-fix.test.ts tests/unit/posts-run.test.ts tests/unit/posts-log.test.ts tests/unit/posts-route-fix.test.ts`
Expected: FAIL on the new tests (no `photo` record, no `photoFixes`).

- [ ] **Step 3: Implement it** in `part-fix.ts`, `run.ts`, `log.ts`; change
  the helper's caption, the comments and the cost lines.

- [ ] **Step 4: Run the whole suite**

Run: `pnpm test`
Expected: PASS. The recordings of `posts-24` and `posts-25` replay; Sen's
"floor mat" and "stretches" answers now get a `photo:` miss (no recorded
second request), which no replay test reads yet.

- [ ] **Step 5: Commit**

```bash
git add lib/posts/part-fix.ts lib/posts/run.ts lib/posts/log.ts lib/usage/meter.ts scripts/eval-posts.ts AGENTS.md tests/unit/helpers/posts.ts tests/unit/posts-part-fix.test.ts tests/unit/posts-run.test.ts tests/unit/posts-log.test.ts tests/unit/posts-route-fix.test.ts
git commit -m "feat(posts): ask once more for an answer that describes its photo (roadmap 2.30)"
```

---

### Task 3: The prompt and Maré's samples

**Files:**
- Modify: `lib/posts/reasons-prompt.ts`, `lib/posts/samples.ts`
- Test: `tests/unit/posts-reasons-prompt.test.ts`, `tests/unit/posts-samples.test.ts`

**Interfaces:**
- Consumes: `photoWords` (Task 1), for the samples' test.
- Produces: `REASONS_PROMPT_VERSION = 'posts-27'`; the new `SAMPLES` captions;
  `SAMPLE_PHRASES` with four more entries.

Exact copy, in `captionRules`:

The answer's line, in place of today's "- The paragraph after the question
answers it: …":

```
- The paragraph after the question answers it in two short sentences of at most ${POSTS_LIMITS.sentenceAsked} words each. The first says a therapist comes to the guest's own hotel room, apartment or villa, as the profile writes it; it may say when, and name the post's treatment. The second is a wink: a short, friendly twist on the guest's own day that makes them smile, taken from the question's moment: their laptop, their flight, their climb or surf, the rain, the kids asleep, the two of them. It may give that thing, or the guest's part of the body, a little life of its own, or turn their day around. It smiles with the guest, never at them, in plain words a tourist reads in their second language: no pun on a name, no slang, nothing about the body beyond its part. Each post's wink is its own: never the other post's, never a sample's. Nothing else in the caption is a question.
```

The setting's line ends, in place of "Never describe what the photo shows: the
image prompt's light, room and garden are for the image only.":

```
Never describe what the photo shows: what the therapist does, her hands, the pose, the mattress or massage bed, the towels, the oil, the stones; the image shows them, and the image prompt's light, room and garden are for the image only.
```

stayIn's line loses "; the answer says they don't have to go anywhere" and
ends "Its question names that moment."

The samples' captions (questions, story texts, reasons, lights and guests
unchanged), as the spec's table "Answer now" gives them:

```
Sore calves after all the stairs at Sintra? 🌸\n\nTonight a therapist comes to your room. This time, someone else climbs the stairs.
Kids asleep, and neither of you can go out? 🌷\n\nWe send two therapists to your Alfama apartment for a Couple Massage. Date night, and nobody needs a babysitter.
Massage for two, side by side, in your own room? 🌼\n\nTwo therapists come to your Belém hotel, one for each of you. The only thing left to decide is dinner.
Stiff back after the long-haul flight into Lisbon? 🪷\n\nWe come to your hotel tonight. The jet lag can stay up late; you won't.
A week of laptop calls, and now your neck won't turn? 🌺\n\nA therapist comes to your Chiado flat this afternoon. Your neck finally gets an out-of-office.
```

`SAMPLE_PHRASES` gains `'someone else climbs'`, `'only thing left to decide'`,
`'jet lag can stay up'`, `'out-of-office'`.

- [ ] **Step 1: Write the failing tests**

In `tests/unit/posts-reasons-prompt.test.ts`:
- the version test becomes `'is posts-27, and the other businesses keep posts-26'`.
- `describe('the answer\'s wink (docs/specs/posts/answer-wink)')`, for the
  plan, rewrite and new-texts prompts: each contains the answer's line above
  (with `12`) and the photo sentence above; none contains `'A person does the
  acting'`, `'what changes for the rest of their day or evening'`,
  `"the answer says they don't have to go anywhere"`, nor any of
  `'gets the night off'`, `'lands in Da Nang'`, `'so the spa comes to them'`,
  `'wait their turn'`; each contains
  `"- stayIn: the guest would rather not go out: it's late, it's raining, or the kids are asleep. Its question names that moment."`.
- `'- The paragraph after the question answers it:'` in the clear-structure
  test becomes `'- The paragraph after the question answers it in two short sentences'`.

In `tests/unit/posts-samples.test.ts`:
- `'every answer ends on a wink and describes no photo'`: for each sample,
  `photoWords(paragraphsOf(sample.caption)[1])` is `[]`, and its second
  paragraph's last sentence is not its first's (two sentences).
- `'the old answers are gone'`: no caption contains `'in bed by ten'`,
  `'You lie side by side'`, `'both done at the same time'`,
  `'works the flight out'`, `'works your neck and shoulders loose'`.
- `SAMPLE_PHRASES` contains the four new phrases.

- [ ] **Step 2: Run them to see them fail**

Run: `pnpm vitest run tests/unit/posts-reasons-prompt.test.ts tests/unit/posts-samples.test.ts`
Expected: FAIL on the version, the wink line and the samples.

- [ ] **Step 3: Change `reasons-prompt.ts` (version comment too) and
  `samples.ts`**

- [ ] **Step 4: Run the whole suite**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add lib/posts/reasons-prompt.ts lib/posts/samples.ts tests/unit/posts-reasons-prompt.test.ts tests/unit/posts-samples.test.ts
git commit -m "feat(posts): the answer ends on a wink, and Maré's samples show it (roadmap 2.30)"
```

---

### Task 4: The recordings, and the maintainer's read

**Files:**
- Re-record: `tests/fixtures/sites/{sen,svarga}/{posts,posts-offer,posts-christmas,new-texts}.json`
- Modify: `tests/unit/posts-fixtures-replay.test.ts`
- Create: `docs/specs/posts/answer-wink/journal.md` (from `docs/templates/journal.md`)

- [ ] **Step 1: Ask the maintainer** to run the recordings: about 10 to 15
  Flash-Lite requests, no image, never on a pilot day. The worktree has no
  `.env.local`: give the one-line copy of the `GOOGLE_GENERATIVE_AI_API_KEY=`
  line from another worktree for them to run.

- [ ] **Step 2: Record**, in this order (new texts replay the plan):

```bash
pnpm eval:posts sen svarga --record
pnpm eval:posts sen svarga --offer --record
pnpm eval:posts sen svarga --christmas --record
pnpm eval:posts sen svarga --new-texts --record
```

A slug Google cuts (see the memory on cut streams) is run again alone.

- [ ] **Step 3: Read the 14 answers** against the spec: count the first
  answers that described their photo (pass: at most 2 of 14), the ones still
  doing so (pass: none), and read a wink in each. If it fails, change the
  prompt's words (Task 3), ask, record once more; after that round, go on.

- [ ] **Step 4: Update the replay tests**: the pinned versions `posts-24` and
  `posts-25` of the re-recorded files become `posts-27`, comments included;
  `'recorded parts of the body'` holds what the new recordings hold; a new
  `describe('recorded answers (docs/specs/posts/answer-wink)')` replays the 6
  plans and 2 new texts and expects `photoFault(post, treatments)` null for
  every post whose records hold no `photo: <id>: "` miss.

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 5: Write the journal**: the calls of Task 1's rules, the RED and
  GREEN lines as Vitest prints them, the 14 answers as the owner sees them,
  the counts, the requests spent.

- [ ] **Step 6: Show the maintainer the 14 answers**, Sen first, and write
  their verdict in the journal.

- [ ] **Step 7: Commit**

```bash
git add tests/fixtures/sites/sen tests/fixtures/sites/svarga tests/unit/posts-fixtures-replay.test.ts docs/specs/posts/answer-wink/journal.md
git commit -m "test(posts): sen's and svarga's posts recorded with posts-27 (roadmap 2.30)"
```

(Check `commitlint.config.mjs` takes `test`; else `feat(posts)`.)

---

### Task 5: Done

**Files:**
- Modify: `docs/roadmap.md` (2.30 `done`)

- [ ] **Step 1: Run every check**

Run: `pnpm check`
Expected: exits 0.

- [ ] **Step 2: Commit, push, PR text**

```bash
git add docs/roadmap.md
git commit -m "docs(posts): answer wink done (roadmap 2.30)"
git push -u origin claude/sen-spa-posts-copy-0f634d
```

Write the PR's title and body, paste-ready, to `.superpowers/pr-2.30.md`
(base `develop`), and give it to the maintainer in full: they open the PR on
github.com. Nothing is live until it is merged to `develop` and `develop` to
`main`.

---

## Amendment for couple posts and long first sentences (2026-12-12)

The spec's "Amended for couple posts and long first sentences", approved
2026-12-12. Branch `claude/couple-wink-first-sentence`, from `develop` after
#74, for a PR of its own. Prompt `posts-29`. Same constraints as above.

### Task 6: The first sentence within 12 words

- `lib/posts/clear-structure.ts`: `shortFirstSentence(answer: string,
  treatments: readonly string[]): { answer: string; words: number | null }`,
  `words` being the first sentence's count when a treatment was taken out.
  `lib/posts/checks.ts`: `clearCaption` gets the treatments and records
  `{ field: 'words', reason: 'post-1: treatment taken out of a first sentence
  of 15 words' }`.
- Tests (`tests/unit/posts-clear-structure.test.ts`): Sen's couple answer
  loses "for a Couple Massage" and reads "🛵 Two therapists come to your Da
  Nang hotel room this afternoon. …", with the record; a first sentence of
  12 words keeps its treatment; "for your Traditional Balinese Massage" goes
  too; a long first sentence with no "for a <treatment>" stays.

### Task 7: A plain result

- `lib/posts/plain.ts`: `plainResult(post: Post): string | null`, the
  answer's second sentence as written when it only says a part of the body
  rests, drops, loosens, relaxes or eases.
- `lib/posts/part-fix.ts`: `secondFault` reads it too; `fixParts` asks once
  for any fault, replaces when the fresh text names no other part and (the
  first named one, or a photo word counting 2 and a plain result 1, the
  fresh text scores less), records `wink:` like `photo:`, and returns
  `winkFixes`, `winkMisses`. `lib/posts/prompt.ts`: `newTextsUserText`'s last
  parameter becomes `asked?: { photo?: readonly string[]; plain?: string }`,
  the plain line under `### Asked again`: `Its second sentence is a plain
  result, no wink: "Your shoulders finally drop". Its new answer ends on a
  wink.` `lib/posts/log.ts`: `wink_fixes`, `wink_misses` after
  `photo_misses`.
- Tests: `tests/unit/posts-plain.test.ts` (plain: "Your shoulders finally
  drop", "Your back loosens up", "Side by side, your shoulders finally drop";
  not plain: the 13 winks the maintainer read on 2026-12-12), and the
  part-fix, run, log and route tests as for the photo.

### Task 8: The prompt, `posts-29`

- `lib/posts/reasons-prompt.ts`: `twoOfYou` ends "Its wink is about the two
  of them together, never one part of the body."; the answer's first
  sentence "may say when, and name the post's treatment when it stays within
  12 words".
- Tests: `tests/unit/posts-reasons-prompt.test.ts`, the run test's version.

### Task 9: The recordings, the review and the PR

- Ask the maintainer first: Sen and Svarga, plan, offer, Christmas and new
  texts, about 8 to 12 Flash-Lite requests.
- Replay tests: versions `posts-29`; no answer ends on a plain result unless
  its records hold a `wink:` miss; no first sentence past 12 words unless
  code recorded it.
- The journal, a fresh review of the branch, `pnpm check`, push, and the PR
  text to `.superpowers/pr-couple-wink.md`, given in full.

---

## Amendment after the posts-29 recordings (2026-12-13)

The spec's "Amended after the posts-29 recordings", approved 2026-12-13. Same
branch, `claude/couple-wink-first-sentence`, same PR. The prompt stays
`posts-29`. Same constraints as above.

### Task 10: The guest's own body is no photo

- `lib/posts/photo.ts`: `guests(words, i)` reads back to the start of its
  sentence or a comma: "your" within three words, or a part of the guest's
  body (`PART_FORMS`, "body", "muscle", "muscles") at any distance, makes the
  word the guest's; a therapist's word (`THERAPIST`) stops it first.
- Tests (`tests/unit/posts-photo.test.ts`): no photo word in "Your fingers
  can finally drop the keyboard and stretch out" nor in "Your hiking legs can
  finally stretch out"; "stretch" in "A therapist comes to your My Khe
  apartment to stretch your muscles"; "stretches" in "Your back can rest
  while she stretches your legs".

### Task 11: A plain result, read wider

- `lib/posts/plain.ts`: "from" among the fillers, "ear" and "ears" among the
  body words, "stretch" and "stretches" among the relief words; one word may
  stand between "your" and a body word ("your hiking legs").
- Tests (`tests/unit/posts-plain.test.ts`): plain "Your shoulders finally
  drop away from your ears", "Your hiking legs can finally stretch out"; not
  plain the 13 winks, and the posts-29 winks "Your back forgets the middle
  seat", "Your shoulders drop the heavy weather", "Your fingers can finally
  drop the keyboard and stretch out", "Your typing fingers get a break".

### Task 12: A couple wink about one part of the body

- `lib/posts/plain.ts`: `onePart(post: Post): string | null`, a `twoOfYou`
  post's second sentence as written but for its stop, when it opens on a part
  of the body (the part, or "your" or "the" and at most one word before it)
  and holds none of "both", "two", "together", "each".
- `lib/posts/part-fix.ts`: `secondFault` reads it; it weighs 1, as a plain
  result does, and once for both; its records are `wink:` ones.
  `lib/posts/prompt.ts`: `asked` gets `onePart?: string`, its line under
  `### Asked again` (in place of the plain one): `Its second sentence is about
  one part of the body: "…". Its new answer ends on a wink about the two of
  them together.` `lib/posts/run.ts`: the second ask passes it.
- Tests: `onePart` in `tests/unit/posts-plain.test.ts` ("Your shoulders
  finally drop away from your ears", "Shoulders…", "Your tired backs…"; not
  "Both of you leave the mountain tracks behind on the tables.", not a
  dayOut post); the part-fix test (asked again, replaced, the record) and
  the prompt line.

### Task 13: The first sentence: "with a" and the photo

- `lib/posts/clear-structure.ts`: `shortFirstSentence` takes out "for" or
  "with", then "a", "an", "the" or "your", and the treatment's name;
  `photoOutOfFirstSentence(answer: string, treatments: readonly string[]):
  { answer: string; taken: string | null }`: after the first sentence's first
  "your", the first "with" or "to" whose words to the sentence's end hold
  the photo's words (`photoWords`) goes with them, the stop kept.
- `lib/posts/checks.ts`: `clearCaption` takes the photo out before the name,
  and records `{ field: 'photo', reason: 'post-1: "with warm oil" taken out' }`.
- Tests (`tests/unit/posts-clear-structure.test.ts`, the checks test): the
  spec's examples; "A therapist comes with warm oil to your villa." stays;
  "to your villa" never goes; a treatment's name is no photo.

### Task 14: The recordings, the review and the PR

- Asked with the addition: about 10 to 14 Flash-Lite requests.
- Record Sen and Svarga: plan, offer, Christmas, then new texts.
- Replay tests: versions `posts-29`; no couple wink opens on a part of the
  body, no answer ends on a plain result, no answer describes its photo,
  unless its records hold a miss; no first sentence past 12 words unless code
  recorded it.
- The journal, a fresh review of the branch, `pnpm check`, push, and the PR
  text to `.superpowers/pr-couple-wink.md`, given in full.

## Amendment after the second posts-29 recordings (2026-12-13)

The spec's "Amended after the second posts-29 recordings", approved
2026-12-13 with a cap: 4 Flash-Lite requests at most. Same branch,
`claude/couple-wink-first-sentence`, same PR. The prompt stays `posts-29`.
Same constraints as above.

### Task 15: A sentence past 12 words is asked again

**Files:** `lib/posts/long-sentence.ts` (new), `lib/posts/part-fix.ts`,
`lib/posts/prompt.ts`, `lib/posts/run.ts`, `lib/posts/log.ts`; tests
`tests/unit/posts-long-sentence.test.ts` (new), `posts-part-fix`,
`posts-prompt`, `posts-run`, `posts-log`.

**Interfaces:**

- Produces `longSentence(post: Post): { words: number; sentence: string } |
  null`: the longest sentence of a reason post's answer when it passes
  `POSTS_LIMITS.sentenceAsked`, as written but for its stop; the first of two
  as long. Null for a post with no reason, and for the question.
- `secondFault` reads it; `flatness` adds 1 for it.
- `fixParts` returns `wordsFixes` and `wordsMisses`, and records `words:
  post-1: asked again (a sentence of 15 words)` or `words: post-1: a sentence
  of 15 words`.
- `newTextsUserText`'s `asked` gains `long?: { words: number; sentence:
  string }`, its line the last under "### Asked again": `Its answer has a
  sentence of 15 words: "…". Each sentence of its new answer has at most 12
  words.`
- `PostsLog` gains `wordsFixes` and `wordsMisses`, printed `words_fixes=`
  and `words_misses=` after `wink_misses=`.

Tests first, each seen failing: the three recorded sentences are long (13,
15, 15); a sentence of 12 words, a long question, a post with no reason are
not; a long sentence alone is asked again and replaced by a fresh text
within 12 words, kept when the fresh one is as flat; the request holds the
line; the run's log counts both.

### Task 16: Only the second requests, `--second`

**Files:** `lib/ai/replay.ts`, `scripts/eval-posts.ts`, `AGENTS.md`; test
`tests/unit/replay-first-posts.test.ts` (new).

**Interfaces:**

- Produces `replayFirstPosts(first: Recording, real: TextModel): TextModel`:
  the first posts call, a plan or a rewrite, replays `first`; every posts
  call after it goes to `real`.
- `pnpm eval:posts <slug> --second [--record]`: the fixture's recording
  answers the first call, the real model its second requests; `--record`
  saves the recording with the new second requests after it. Refused with
  `--replay`, and for a recording of another prompt version.

### Task 17: The recordings, the review and the PR

- 3 requests, 4 at most: `pnpm eval:posts svarga --second --record`, then
  `--new-texts` for `sen` and for `svarga`, one at a time, the count read
  after each.
- Replay tests: versions `posts-29`; no couple wink opens on a part of the
  body, no answer ends on a plain result, no answer describes its photo, no
  answer holds a sentence past 12 words, unless its records hold a miss.
- The journal, a fresh review of the branch, `pnpm check`, push, and the PR
  text to `.superpowers/pr-couple-wink.md`, given in full.

## Amendment after the first of the four requests (2026-12-14)

The spec's "Amended after the first of the four requests", approved
2026-12-14. Two of the maintainer's 4 Flash-Lite requests are spent; the
last 2 are Task 20's. Same branch, same PR, the prompt stays `posts-29`.
Same constraints as above. Task 17's recordings, tests, review and PR move
to Task 20.

### Task 18: The request keeps the wink

**Files:** `lib/posts/prompt.ts`; tests `posts-prompt`, `posts-run`.

**Interfaces:**

- `newTextsUserText`'s words line, alone under "### Asked again": `Its
  answer has a sentence of 15 words: "…". Its new answer says the same in
  sentences of at most 12 words, and still ends on a wink.`
- After another line (the photo, one part of the body, a plain result), it
  keeps its first form, `Each sentence of its new answer has at most 12
  words.`: that line already asks for a new wink, so there is none to keep
  and nothing to say again.

Tests first, each seen failing: the line alone holds the new text, in the
prompt and in the run's second request; after a plain result's line, its
first form.

### Task 19: The treatment out after "brings a"

**Files:** `lib/posts/clear-structure.ts`; test `posts-clear-structure`.

**Interfaces:**

- `shortFirstSentence(answer, treatments)`, same signature: in a first
  sentence past 12 words, "brings" or "bring", then "a", "an", "the" or
  "your", a treatment's name and "to" become "comes to" or "come to";
  `words` is the sentence's count, as for a name after "for". `checkPost`
  records it unchanged: `words: post-1: treatment taken out of a first
  sentence of 13 words`.

Tests first, each seen failing: Svarga's recorded sentence (13 words)
becomes "A therapist comes to your hotel room tonight.", recorded; "Two
therapists bring your Couple Massage to…" becomes "Two therapists come
to…"; a first sentence of 12 words keeps its treatment; a name with no "to"
after it stays.

### Task 20: The last 2 requests, the review and the PR

- 2 requests, no more: `pnpm eval:posts sen --new-texts --second --record`,
  then the same for `svarga`, one at a time, the count read after each.
  Svarga's plan needs none: its replay shows Task 19's trim.
- Replay tests: versions `posts-29`; no couple wink opens on a part of the
  body, no answer ends on a plain result, no answer describes its photo, no
  answer holds a sentence past 12 words, unless its records hold a miss.
- The journal, a fresh review of the branch, `pnpm check`, push, and the PR
  text to `.superpowers/pr-couple-wink.md`, given in full.

## Amendment after the last two requests (2026-12-14)

The spec's "Amended after the last two requests", approved 2026-12-14. No
request is left, and none is needed: the recordings are replayed. Task 20's
review and PR follow this task.

### Task 21: A second answer may keep its question

**Files:** `lib/posts/checks.ts`, `lib/posts/run.ts`; tests `posts-checks`
(or wherever `checkNewTexts` is tested), `posts-run`,
`posts-fixtures-replay`.

**Interfaces:**

- Produces `checkSecondTexts(raw: ModelRewrite, post: Post, other: Post |
  undefined, profile: Profile, offer?: Offer): { posts: Post[]; dropped:
  Dropped[] }`: `checkNewTexts`'s checks, without refusing a fresh text for
  the caption or question of `post`. `checkNewTexts` keeps both refusals.
- `secondAsk` (run.ts) checks its answer with `checkSecondTexts`. The
  new-texts run's guard against the owner's own caption or question stays.

Tests first, each seen failing: `checkSecondTexts` keeps a fresh text that
opens on `post`'s question, where `checkNewTexts` throws; a post of a plan
asked again for a sentence of 15 words takes a fresh text that keeps its
question; on "Write new texts", the second answer may keep the first answer's
question, and is still refused when it opens on the owner's. The replay test
holds Sen's new texts' record `words: post-1: asked again (a sentence of 15
words)`.

## Amendments after the final review and for questions past 12 words (2026-12-14)

The spec's "Amended after the final review" and "Amended for questions past
12 words", approved 2026-12-14 ("Yes, approve both"), with 2 Flash-Lite
requests to test, 1 more only if Google cuts one. Same branch, same PR, the
prompt stays `posts-29`.

### Task 22: The final review's minor fixes

**Files:** `lib/posts/clear-structure.ts`, `lib/posts/photo.ts`,
`lib/posts/plain.ts`, `lib/posts/prompt.ts`, `scripts/eval-posts.ts`; tests
`posts-clear-structure`, `posts-photo`, `posts-plain`, `posts-prompt`.

- `shortFirstSentence`: "brings a <treatment> to" becomes "comes to" only
  before "you" or "your"; "for/with a <treatment>" goes only when the name
  ends the sentence or a comma or a time word follows it (tonight, today,
  now, tomorrow, this morning, this afternoon, this evening).
- `photoOutOfFirstSentence`: no second stop after a kept word that ends on
  one ("p.m.").
- `photo.ts`: "press pause" in `NOT_PHOTO`; in `guests`, a photo verb right
  after "to" is the therapist's unless a part of the guest's body comes
  before it in its sentence.
- `plain.ts`: "go" is relief only after "let" or "lets".
- `newTextsUserText`: the words line alone, for an answer of one sentence,
  ends "…at most 12 words, and ends on a wink.".
- `scripts/eval-posts.ts`: one header line on `--second --record` with no
  second request.

Tests first, each seen failing: the review's inputs ("to life", "you both
earned", "8 p.m.", "press pause", "go out again", "to knead your
shoulders", a one-sentence answer), and the recordings replay as before.

### Task 23: A question past 12 words is asked again

**Files:** `lib/posts/long-sentence.ts`, `lib/posts/part-fix.ts`,
`lib/posts/prompt.ts`, `lib/posts/run.ts`; tests `posts-long-sentence`,
`posts-part-fix`, `posts-prompt`, `posts-run`.

**Interfaces:**

- Produces `longQuestion(post: Post): { words: number; question: string } |
  null`: a reason post's question (`questionOf`, an offer post's after its
  line) when it passes `POSTS_LIMITS.sentenceAsked`, without its emoji.
- `secondFault` reads it; `flatness` adds 1 for it.
- `fixParts` records `words: post-1: asked again (a question of 14 words)`
  or `words: post-1: a question of 14 words`, counted in `wordsFixes` and
  `wordsMisses`.
- `newTextsUserText`'s `asked` gains `question?: { words: number; question:
  string }`, its line the last under "### Asked again": `Its question has 14
  words: "…". Its new question asks the same in at most 12 words, and its
  answer stays as it is.`, ending at "12 words." after a line that asks for
  a new answer.

Tests first, each seen failing: Sen's two recorded questions are long (14,
15); a question of 12 words, an offer line, a post with no reason are not;
a long question alone is asked again and replaced by a fresh text within 12
words; the request holds the line, in both forms.

### Task 24: The 2 requests, the review and the PR

- `pnpm eval:posts sen --offer --second --record`, then `--christmas`, one
  at a time, the count read after each; 1 more only if Google cuts one.
- Replay tests: no question passes 12 words unless its records hold a
  `words:` miss; the two recorded outcomes pinned.
- The journal, a fresh review of the new commits, `pnpm check`, push, and the
  PR text in `.superpowers/pr-couple-wink.md`, given in full.

## Amendment after the question requests (2026-12-14)

The spec's "Amended after the question requests", approved 2026-12-14. No
request is left, and none is needed. Task 24's replay pins, review and PR
follow this task.

### Task 25: "Of work" out of a long question

**Files:** `lib/posts/clear-structure.ts`, `lib/posts/checks.ts`; tests
`posts-clear-structure`, `posts-fixtures-replay`.

**Interfaces:**

- Produces `shortQuestion(question: string): { question: string; words:
  number | null }`: in a question past `POSTS_LIMITS.sentenceAsked` words,
  "days", "hours" or "weeks", then "of work on" and "your", "a" or "the"
  laptop, lose "of work"; `words` is the question's count when they went.
- `clearCaption` (checks.ts) runs it on the question and records `words:
  post-1: "of work" taken out of a question of 14 words`.

Tests first, each seen failing: Sen's recorded offer question (14 words)
becomes "Stiff arms and hands after days on your laptop in Da Nang?",
recorded; a question of 12 words keeps "of work"; "hours of work on a
laptop" goes too. Replay pins: Sen's offer post opens on that question with
no second request; its Christmas post on the model's.

## Amendment after the second final review (2026-12-14)

The spec's "Amended after the second final review", approved 2026-12-14. No
request. Same branch, same PR.

### Task 26: The first answer stays; the therapist opens the sentence

**Files:** `lib/posts/part-fix.ts`, `lib/posts/run.ts`, `lib/posts/photo.ts`;
tests `posts-part-fix`, `posts-run`, `posts-photo`.

**Interfaces:**

- `FixOptions` gains `withQuestionOf?: (first: Post, fresh: Post, other: Post
  | undefined) => Post | null`: the fresh question with the first answer and
  story text, checked as second answers are, its records the post's; null
  when there is none. `fixParts` calls it only for a post asked again for its
  question alone whose fresh text doesn't fit, and keeps what it gives when
  that fits: no other part, less flat than the first.
- `secondAsk` (run.ts) produces it; the run passes it with `ask`.
- `guests` (photo.ts): for a photo verb, "your" no longer makes it the
  guest's when "she", "he", "therapist" or "therapists" comes before it in
  its sentence; the guest's part of the body still does. The rule for a verb
  right after "to" goes.

Tests first, each seen failing: "She comes to your villa and kneads your
shoulders" finds "kneads"; "Your turn to stretch out" and "Your chance to
press snooze" find nothing; a fresh answer naming the photo leaves the
fresh question over the first answer, in `fixParts` and in a run; a fresh
text that fits whole is never spliced; a post asked again for more than its
question is never spliced.

