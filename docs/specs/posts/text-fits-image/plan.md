# Text fits its image Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline (AGENTS.md, "Plans"). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A post of a business that comes to its guests never reaches the owner naming another part of the body than its image shows, unless it carries a note.

**Architecture:** A pure reader (`lib/posts/parts.ts`) finds the parts of the guest's body a text names and compares them with the post's set-up. The posts run (`lib/posts/run.ts`) holds back a new post that names another part, asks the model once more through the new-texts request (`lib/posts/part-fix.ts`), and sets a `part` note on a post that still doesn't fit. The prompt (`posts-24`) gives each post its part in plain words.

**Tech Stack:** TypeScript, Next.js App Router, Vitest, next-intl, Zod, pnpm. No new dependency.

**Spec:** `docs/specs/posts/text-fits-image/spec.md` (approved 2026-12-09).

## Global Constraints

- Only posts whose set-up has a `reason` are read. Every other business keeps `posts-23`, its posts and its recordings.
- The image set-up never changes: no task writes `setup.bodyPart`.
- One second request a post, never a third. It never fails the step.
- A second request gets `20_000` ms, or what is left of the step's `60_000` when less; none under `5_000`.
- A second request counts in the app's daily pool for `TEXT_MODELS.posts`, never in an owner's count.
- The note, English: `This text speaks of "{text}", and the image shows another part of the body. Check it before posting, or tap "Write new texts".` Indonesian: `Teks ini menyebut "{text}", padahal gambarnya menunjukkan bagian tubuh yang lain. Periksa sebelum memposting, atau ketuk "Tulis teks baru".` Vietnamese: `Nội dung này nhắc đến "{text}", nhưng hình ảnh lại cho thấy một phần cơ thể khác. Hãy kiểm tra trước khi đăng, hoặc chạm "Viết chữ mới".`
- Records: `{ field: 'part', reason: 'post-1: asked again ("legs" on an image of the back)' }` and `{ field: 'part', reason: 'post-1: "legs" on an image of the back' }`.
- No model request and no image request without the maintainer's OK for that run (Task 9 only).
- pnpm only; stage files by path; commit subjects start lower case, scope `posts` or `docs`.
- Each task's RED and GREEN summary lines go in `journal.md`, as Vitest prints them.

## Review Focus

1. A listed word used another way ("on your way back", "her hands", "four hands", "head out", "on foot") names nothing: Task 2's table.
2. A treatment name that holds a body word ("Four-Hands Massage", "Foot Reflexology") names nothing, in a caption and in an offer post's line and story text: Tasks 2 and 3.
3. Both posts of an attempt name another part: two second requests, one after the other, the second with the time that is left: Task 5.
4. A second answer that is empty, repeats the question, throws, or names another part again: the first text stays, with the note, and the step still ends in `final`: Tasks 5 and 6.
5. A post with no set-up, no reason or a whole-body set-up is never read and keeps its flags as they are: Task 3.

---

### Task 1: A legs massage never gets the laptop reason

**Files:**
- Modify: `lib/posts/reasons.ts` (`reasonFor`, `withReasons`, `newTextsPost`)
- Test: `tests/unit/posts-reasons.test.ts`

**Interfaces:**
- Produces: `reasonFor(look: LookKey, taken: readonly Reason[], random: () => number, part?: BodyPart): Reason`.

- [ ] **Step 1: Write the failing tests** in `describe('reasonFor')`:

```ts
it('never gives laptop to an image of the legs', () => {
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
    const random = seededRandom(seed);
    expect(reasonFor('plain', [], random, 'legs')).not.toBe('laptop');
    expect(reasonFor('plain', ['dayOut', 'stayIn', 'firstNight'], random, 'legs')).toBe('stayIn');
  }
});
it('still gives laptop to an image of the arms and hands', () => {
  expect(reasonFor('plain', ['dayOut', 'stayIn', 'firstNight'], seededRandom('a'), 'arms and hands')).toBe('laptop');
});
```

and in `describe('withReasons')` / `describe('newTextsPost')`: a post saved without a reason, `look: 'plain'`, `bodyPart: 'legs'`, over 8 seeds, never gets `laptop`. A last test over every look: `dealReasonSetups` on a profile with each look never deals `laptop` with `legs` or `feet` (20 seeds).

- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/posts-reasons.test.ts` — the two `legs` tests fail.
- [ ] **Step 3: Implement.** `reasonFor` drops `laptop` from its choices when `part === 'legs'`; `withReasons` and `newTextsPost` pass `post.setup.bodyPart`.
- [ ] **Step 4: Run** the same command — all pass.
- [ ] **Step 5: Commit** `feat(posts): a legs massage never gets the laptop reason (roadmap 2.28)`.

### Task 2: The reader

**Files:**
- Create: `lib/posts/parts.ts`
- Test: `tests/unit/posts-parts.test.ts`
- Modify: `tests/unit/posts-fixtures-replay.test.ts` (its own `PART_WORDS` goes; it imports the reader)

**Interfaces:**
- Consumes: `folded` from `lib/posts/variety.ts`; `BodyPart` from `lib/posts/setup.ts`.
- Produces:
  - `PART_WORDS: Record<Exclude<BodyPart, 'whole body'>, readonly string[]>`, the spec's table.
  - `type Named = { part: BodyPart; word: string }`
  - `partsNamed(text: string, treatments?: readonly string[]): Named[]`, in the order they appear, `word` as the text writes it, lower case.
  - `otherPart(text: string, part: BodyPart, treatments?: readonly string[]): string | null`: the text's own words for the parts it names, joined by `", "` without repeats, when it names at least one part and none is `part`; `null` otherwise, and always for `'whole body'`.

**The algorithm** (the signature and tests don't settle it):

1. Fold the text; take out each treatment name (folded, longest first, whole words) and each set phrase: `(lie|lies|lying|rest|rests|resting|flat) on your back`, `on your feet`, `off your feet`, `head to toe(s)`.
2. Split into word tokens. Each body word matches in the singular and the plural (`calf`/`calves`, `foot`/`feet`, else `+s`).
3. A plain word counts wherever it stands: neck, shoulder, leg, calf, thigh, knee, ankle, toe, forearm, wrist, scalp.
4. A guarded word (back, head, hand, arm, finger, foot, heel, sole) counts only as the guest's own: right after `your`; after `your` and one or two modifiers (an ache word, or lower, upper, middle, whole, own, left, right, both); right after an ache word; right before an ache word or `ache`, `aches`, `hurts`, `pain`; or joined by `and`, `or` or a comma to a body word that counts.
5. Ache words: stiff, sore, tired, tight, tense, aching, achy, heavy, painful, cramped, knotted, weary, swollen.

- [ ] **Step 1: Write the failing tests.** A table `[text, part, expected]` for `otherPart`, with at least:

```ts
['Stiff back from days of laptop work this Christmas in Da Nang?', 'arms and hands', 'back'],
['Your back eases and you finish your work with light shoulders', 'arms and hands', 'back, shoulders'],
['Stiff neck and shoulders after days of work on your laptop in Son Tra?', 'arms and hands', 'neck, shoulders'],
['Sore legs after a long surf at Echo Beach this Christmas?', 'back', 'legs'],
['Marble Mountains in your legs?', 'shoulders and neck', 'legs'],
['Stiff arms and hands from days of laptop work in Seminyak?', 'arms and hands', null],
['Stiff neck and back after your flight?', 'back', null],
['Is your back stiff from a long flight to Da Nang?', 'back', null],
['Laptop neck? A therapist at your flat this afternoon', 'back', 'neck'],
['Raining outside and staying in this Christmas?', 'legs', null],
['Two therapists come back to your villa, and their hands work in step.', 'legs', null],
['On your way back from Echo Beach?', 'legs', null],
['You lie on your back while she stretches your legs.', 'legs', null],
['You are back on your feet before dinner.', 'back', null],
['Relaxed from head to toe.', 'back', null],
['Head out again after an hour.', 'legs', null],
['A day on foot around Hoi An?', 'legs', null],
['Tired feet after walking Hoi An?', 'legs', 'feet'],
['Heavy head after a week of screens?', 'head', null],
['Your shoulders and backs relax together.', 'legs', 'shoulders, backs'],
['Sore legs after the surf?', 'whole body', null],
```

and, with `treatments = ['Four-Hands Massage', 'Foot Reflexology', 'Thai Massage']`: `'10% off our 90-minute Four-Hands Massage 🌸'` and `'A therapist comes for Foot Reflexology.'` on `'legs'` give `null`. `partsNamed('Stiff neck and back?')` equals `[{ part: 'shoulders and neck', word: 'neck' }, { part: 'back', word: 'back' }]`.

- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/posts-parts.test.ts` — fails, no module.
- [ ] **Step 3: Implement** `lib/posts/parts.ts`.
- [ ] **Step 4: Run** it, and `pnpm exec vitest run tests/unit/posts-fixtures-replay.test.ts` after swapping its `PART_WORDS` for the reader's — both pass.
- [ ] **Step 5: Commit** `feat(posts): read the parts of the body a text names (roadmap 2.28)`.

### Task 3: A post's fault and its note

**Files:**
- Modify: `lib/posts/parts.ts`, `lib/posts/batch.ts` (`FLAG_KINDS`), `lib/posts/variety.ts` (export `plainSentences`), `lib/posts/edit.ts`, `components/posts/post-card.tsx` (`SHOWN_FLAGS`), `messages/en.json`, `messages/id.json`, `messages/vi.json` (`posts.flags.part`)
- Test: `tests/unit/posts-parts.test.ts`, `tests/unit/posts-edit.test.ts`, `tests/unit/posts-card-parts.test.tsx`

**Interfaces:**
- Consumes: Task 2's `otherPart`; `questionOf`, `plainSentences` (variety), `paragraphsOf`.
- Produces:
  - `FLAG_KINDS` gains `'part'`.
  - `type PartFault = { caption: string | null; story: string | null }`
  - `partFault(post: Post, treatments?: readonly string[]): PartFault | null`: `null` when the post has no set-up, no reason, a whole-body set-up, or three texts that fit. `caption` holds the words of its question and of the rest of its caption that name another part (each read on its own; an offer post's first paragraph is skipped), `story` those of its story text.
  - `withPartFlags(post: Post, treatments?: readonly string[]): Post`: the post with its `part` flags set from `partFault`, in `unchecked` and `storyUnchecked`; older `part` flags go, other flags stay; `storyUnchecked` stays absent when it would be empty and was absent.
  - `treatmentNames(profile: Profile): string[]`: the profile's offering names.

- [ ] **Step 1: Write the failing tests.**
  - `partFault`: Svarga's surf post (question legs, set-up back) gives `{ caption: 'legs', story: 'legs' }`; Sen's two-of-you post (caption shoulders, story "Marble Mountains in your legs?", set-up shoulders and neck) gives `{ caption: null, story: 'legs' }`; a question that fits with an answer `She works your legs loose` on the back gives `caption: 'legs'`; an offer post whose first paragraph and story text are `10% off our 90-minute Four-Hands Massage 🌸`, on the legs, with the treatments passed, gives `null`; a post with no set-up, with no reason, with `bodyPart: 'whole body'` gives `null`.
  - `withPartFlags`: sets `{ kind: 'part', text: 'legs' }` in `unchecked`, keeps a `price` flag beside it, removes a stale `part` flag when the text fits, and leaves `storyUnchecked` undefined on a post that had none and needs none.
  - `applyEdit` (posts-edit): editing "Sore legs…" into "Sore back…" on a set-up of the back removes the `part` flag; editing a fitting caption into one that names the legs adds it; the story text's `part` flag stays after a caption edit.
  - `flagsFor` / `storyFlagsFor`: an out-of-date edited post keeps its `part` flag when its text still names another part.
  - Card: a post with `unchecked: [{ kind: 'part', text: 'legs' }]` shows `This text speaks of "legs", and the image shows another part of the body. Check it before posting, or tap "Write new texts".` in a `note`; with the flag in `storyUnchecked` it shows under the story text.
  - Section (`tests/unit/posts-section.test.tsx`): the tile of a suggestion whose post has a `part` flag shows the "check" mark.
- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/posts-parts.test.ts tests/unit/posts-edit.test.ts tests/unit/posts-card-parts.test.tsx` — the new tests fail.
- [ ] **Step 3: Implement.** In `edit.ts`, `applyEdit`, `flagsFor` and `storyFlagsFor` pass their result through `withPartFlags` wherever they recompute flags. Add the three messages from Global Constraints.
- [ ] **Step 4: Run** the same command, then `pnpm exec vitest run tests/unit/i18n-messages.test.ts` — all pass.
- [ ] **Step 5: Commit** `feat(posts): a note on a text that names another part than its image (roadmap 2.28)`.

### Task 4: The prompt, posts-24

**Files:**
- Modify: `lib/posts/reasons-prompt.ts`, `lib/posts/prompt.ts` (`planUserText`)
- Test: `tests/unit/posts-reasons-prompt.test.ts`, `tests/unit/posts-prompt.test.ts`, `tests/unit/posts-run.test.ts` (version pins)

**Interfaces:**
- Produces: `REASONS_PROMPT_VERSION = 'posts-24'`; under `### Reasons`, `1. dayOut: one guest, one therapist; the massage is on the back`.

- [ ] **Step 1: Write the failing tests.**
  - Version: `REASONS_PROMPT_VERSION` is `'posts-24'`; `POSTS_PROMPT_VERSION` stays `'posts-23'`; the run test's pins say `posts-24`.
  - `planUserText` with a `dayOut` set-up on the back holds `1. dayOut: one guest, one therapist; the massage is on the back`; with a `laptop` set-up on the arms and hands, `; the massage is on the arms and hands`.
  - The three prompts (`reasonsPlanPrompt`, `reasonsRewritePrompt`, `reasonsNewTextsPrompt`) no longer hold `neck, shoulders or back` nor `a stiff back, neck or legs`; each holds the laptop rule's `the arms or the hands`, the sentence `Whatever its reason, a caption or a story text that names a part of the guest's body names that one, never another.` and the sentence `The samples name parts of their own: a post takes its part from its own`.
  - `reasonsNewTextsPrompt` holds `The part of the body stays its "bodyPart", whatever its reason` and no longer `For dayOut and twoOfYou, the part of the body stays`.
- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/posts-reasons-prompt.test.ts tests/unit/posts-prompt.test.ts tests/unit/posts-run.test.ts` — the new tests fail.
- [ ] **Step 3: Implement.** In `reasonRules`: `firstNight` reads "Its question names the flight in the part of the body its {partFrom}, in its own word."; `laptop` reads "Its question names the screen days in the part of the body its {partFrom}, in its own word: the neck, the shoulders, the back, the arms or the hands; the head on a head massage." The caption rule's last clause becomes the "Whatever its reason…" sentence, pointing at `shows.part`; the story text paragraph ends on "It names no other part of the body than its post's." `PLAN_SHOWS.part` becomes `the part its line under "### Reasons" says the massage is on`. Update the file's header comment with `posts-24` and this spec.
- [ ] **Step 4: Run** the same command — all pass.
- [ ] **Step 5: Commit** `feat(posts): tell the model each post's part of the body, posts-24 (roadmap 2.28)`.

### Task 5: The second request

**Files:**
- Create: `lib/posts/part-fix.ts`
- Test: `tests/unit/posts-part-fix.test.ts`

**Interfaces:**
- Consumes: Task 3's `partFault`, `withPartFlags`.
- Produces:
  - `FIX_MS = 20_000`, `FIX_MIN_MS = 5_000`
  - `type SecondAsk = (post: Post, other: Post | undefined, signal: AbortSignal) => Promise<Post | null>`
  - `fixParts(posts: Post[], opts: { treatments: readonly string[]; ask: SecondAsk; msLeft: () => number; take?: () => Promise<boolean>; signal: AbortSignal }): Promise<{ posts: Post[]; dropped: Dropped[]; fixes: number; misses: number }>`

  Posts are taken in order. A post with no fault is kept. Otherwise: with `Math.min(FIX_MS, msLeft()) < FIX_MIN_MS`, or `take` answering `false`, there is no ask; else `ask(post, other, signal)` runs once with a signal that also ends after that many milliseconds, `other` being the list's other post as it stands. A fresh post with no fault replaces the post (`fixes`); anything else keeps it (`misses`). Every post leaves through `withPartFlags`. An `ask` that throws counts as `null`.

- [ ] **Step 1: Write the failing tests**, with a fake `ask`:
  - a fitting post: no ask, no record, no flag;
  - legs on the back, `ask` answers a post that names the back: the fresh caption and story text are kept, `fixes` is 1, `dropped` equals `[{ field: 'part', reason: 'post-1: asked again ("legs" on an image of the back)' }]`, no `part` flag;
  - `ask` answers `null`, throws, or answers the legs again: the first text stays, `misses` is 1, `dropped` equals `[{ field: 'part', reason: 'post-1: "legs" on an image of the back' }]`, `unchecked` holds `{ kind: 'part', text: 'legs' }`, and `ask` ran once;
  - `msLeft: () => 4_000`: no ask, a miss; `msLeft: () => 9_000`: the ask's signal aborts after about 9 seconds (fake timers);
  - `take: async () => false`: no ask, a miss; `take` runs only for a post with a fault;
  - two posts with faults: two asks in order, the second called with the first post as fixed for `other`;
  - only the story text names another part: one ask.
- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/posts-part-fix.test.ts` — fails, no module.
- [ ] **Step 3: Implement** `lib/posts/part-fix.ts`.
- [ ] **Step 4: Run** it — all pass.
- [ ] **Step 5: Commit** `feat(posts): ask once more for a text that names another part (roadmap 2.28)`.

### Task 6: The run

**Files:**
- Modify: `lib/posts/run.ts`, `lib/posts/log.ts`, `lib/ai/replay.ts`
- Test: `tests/unit/posts-run.test.ts`, `tests/unit/posts-log.test.ts`

**Interfaces:**
- Consumes: Task 5's `fixParts`, `SecondAsk`; Task 3's `partFault`, `treatmentNames`; `reasonsNewTextsPrompt`, `newTextsUserText`, `checkNewTexts`.
- Produces:
  - `PostsDeps.takeFix?: () => Promise<boolean>`
  - `PostsLog.partFixes: number`, `PostsLog.partMisses: number`, printed as `part_fixes=` and `part_misses=` after `light_misses=`.
  - `replayTextModel` option `fixes?: Recording[]`: the first posts call (plan or rewrite) replays `posts`; each later `streamPostRewrite` replays the next of `fixes`, and fails with `ModelError('failed', 'no recorded second request')` when none is left.

- [ ] **Step 1: Write the failing tests** (a Svarga profile, which comes to its guests; recordings built by hand):
  - a plan whose post 1 asks "Sore legs after a long surf at Echo Beach?" on a set-up of the back (pick the seed that deals it, or wrap `random`), with `fixes: [a new-texts answer naming the back]`: the lines are `post` (post 2 only), then `final`; the final's post 1 opens on the second answer's question, keeps its set-up, hashtags and alt text; `dropped` holds the "asked again" record; the log has `partFixes: 1`, `partMisses: 0`;
  - the same plan with no `fixes`: `final` still comes, post 1 keeps its first text with `{ kind: 'part', text: 'legs' }`, the log has `partMisses: 1`;
  - a plan whose two posts fit: two `post` lines as today, no second call (a model wrapper counts `streamPostRewrite` calls);
  - `streamNewTexts` whose answer names the legs on a post of the back, with a fitting `fixes[0]`: the final's post is the second answer; one `texts` log line with `partFixes: 1`;
  - `streamRewrite` of two posts, one answer naming another part: one second call, for that post;
  - `takeFix: async () => false`: no second call, the note;
  - `timeoutMs: 6_000` with a first call that takes 2 seconds (the replay's `delayMs`): no second call, `final` with the note;
  - a spa its guests come to: a caption that names the legs gets no second call and no `part` flag.
  - `formatPostsLog` prints `part_fixes=1 part_misses=0`.
- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/posts-run.test.ts tests/unit/posts-log.test.ts` — the new tests fail.
- [ ] **Step 3: Implement.** `Step` gains `ask?: SecondAsk`. One helper in `run.ts` builds it for the three steps: it sends `reasonsNewTextsPrompt(!!offer, spa, reasonsOf(…))` with `newTextsUserText(input, post, other, offer)` through `deps.model.streamPostRewrite`, reads the stream to its end, and returns `checkNewTexts(…).posts[0]`, or `null` on any error. `run()` calls `fixParts` after `step.finish` when the step has an `ask`, with `msLeft` counted from the step's start and `timeoutMs`, and `take: deps.takeFix`. `emit()` doesn't yield a post for which `partFault` isn't `null` when the step has an `ask`. Only a business that comes to its guests gets an `ask`. Update `run.ts`'s header comment: the second request is the one exception to "No retry".
- [ ] **Step 4: Run** the same command, then `pnpm test` — all pass. A test that relied on one replay model answering several rewrite calls builds one model per call.
- [ ] **Step 5: Commit** `feat(posts): the posts run asks again and sets the note (roadmap 2.28)`.

### Task 7: The pool

**Files:**
- Modify: `lib/usage/meter.ts`, `app/api/posts/plan/route.ts`, `app/api/posts/rewrite/route.ts`, `app/api/posts/texts/route.ts`
- Test: `tests/unit/usage-meter.test.ts`, `tests/unit/posts-route.test.ts`

**Interfaces:**
- Consumes: Task 6's `PostsDeps.takeFix`.
- Produces: `MeteredAction` gains `'partFixes'`, mapped to `TEXT_MODELS.posts`; `takePartFix(ownerId: string): Promise<boolean>` in `meter.ts`, `true` when `takeUsage` is `ok`.

- [ ] **Step 1: Write the failing tests.** `usageItems('sen', 'partFixes', now, env)` holds the pool's key for `TEXT_MODELS.posts` and no owner key; `takePartFix` answers `false` when that pool is full and `true` otherwise, and leaves the owner's `attempts` and `newTexts` counts as they were; the plan route hands `streamPlan` a `takeFix`.
- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/usage-meter.test.ts tests/unit/posts-route.test.ts` — the new tests fail.
- [ ] **Step 3: Implement.** Each route passes `{ ...defaultPostsDeps(), takeFix: () => takePartFix(ownerId) }`.
- [ ] **Step 4: Run** the same command — all pass.
- [ ] **Step 5: Commit** `feat(posts): a second request counts in the daily pool only (roadmap 2.28)`.

### Task 8: Fixtures and the eval

**Files:**
- Modify: `lib/brand/fixtures.ts` (`PostsFixture.fixes?: Recording[]`), `scripts/eval-posts.ts`, `tests/unit/posts-fixtures-replay.test.ts`, `AGENTS.md` (the `pnpm eval:posts` row)
- Test: `tests/unit/posts-fixtures-replay.test.ts`

**Interfaces:**
- Consumes: Task 6's `fixes` option.
- Produces: a fixture file `{ modelId, promptVersion, recording, fixes? }`, `fixes` holding the second requests in the order they were made, absent when there were none.

- [ ] **Step 1: Write the failing test** `recorded parts of the body`: for Sen and Svarga, each of `posts.json`, `posts-offer.json`, `posts-christmas.json` replayed with its `fixes`, and `new-texts.json` with its own, every final post has `partFault(post, treatmentNames(profile)) === null` or carries a `part` flag in `unchecked` or `storyUnchecked`. It passes on today's recordings (their 5 posts get the note); it is the test Task 9's recordings must keep green.
- [ ] **Step 2: Run** `pnpm exec vitest run tests/unit/posts-fixtures-replay.test.ts` — the new test fails until the replays pass `fixes`.
- [ ] **Step 3: Implement.** Every replay in the test file and in `eval-posts.ts` passes `fixes: fixture.fixes`. `eval-posts.ts --record` keeps every posts call in order: the first is `recording`, the rest `fixes`. Its header comment and the `AGENTS.md` row say a run spends one more request for each post asked again.
- [ ] **Step 4: Run** the test, then `pnpm eval:posts sen svarga --replay`, `--offer --replay`, `--christmas --replay` and `--new-texts --replay`: no request; the five posts print `⚠ part:` and their `part` record.
- [ ] **Step 5: Commit** `test(posts): replay the recordings with their second requests (roadmap 2.28)`.

### Task 9: The recordings (asked first)

**Files:**
- Modify: `tests/fixtures/sites/{sen,svarga}/{posts,posts-offer,posts-christmas,new-texts}.json`, `tests/unit/posts-fixtures-replay.test.ts` (version pins), `docs/specs/posts/text-fits-image/journal.md`

- [ ] **Step 1: Ask the maintainer** for the run: 8 text requests plus the second requests, about 10 to 15 Flash-Lite requests, no image; not on a pilot day. `.env.local` needs the text key line: ask them to copy it.
- [ ] **Step 2: Record**, a few at a time: `pnpm eval:posts sen svarga --record`, `--offer --record`, `--christmas --record`, then `--new-texts --record`. A cut stream ("finish other", 503) is Google's: wait and run that one again, never change the prompt for it.
- [ ] **Step 3: Pin the versions** in the replay tests (`posts-24` for the four recordings) and run `pnpm exec vitest run tests/unit/posts-fixtures-replay.test.ts` — all pass. An older assertion a new recording breaks is read first: the recording is made again only if the post is at fault, with the maintainer's OK.
- [ ] **Step 4: Write the journal's table**: for the 12 posts and the 2 new texts, the part dealt, the parts the first text names, a second request or not, a note or not. The prompt passes with at most 2 of 12 first texts naming another part and no note left; otherwise its words change and Steps 1 to 4 run once more.
- [ ] **Step 5: Commit** `test(posts): posts-24 recordings for Sen and Svarga (roadmap 2.28)`, then give the maintainer the recorded posts to read (`--replay` prints them).

### Task 10: Done

**Files:**
- Modify: `docs/roadmap.md` (2.28 `done`), `docs/specs/posts/text-fits-image/journal.md`

- [ ] **Step 1: Run** `pnpm check` — green; copy its last lines to the journal. Then the posts' Playwright tests (`posts`, `story-text`, `suggestions`, `special-offer`, `editor`) on a free port through a scratch config: ports 3000 and 3101 belong to other projects.
- [ ] **Step 2: Review** the branch's diff against the spec's scenarios, one by one; fix what is missing, test first.
- [ ] **Step 3: Commit** `docs(posts): text fits its image, roadmap 2.28 done`, push the branch, and give the maintainer the PR's title and full text for a PR to `develop`.
