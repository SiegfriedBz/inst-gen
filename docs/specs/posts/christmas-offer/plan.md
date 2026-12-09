# Christmas offer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans, inline (AGENTS.md: subagents only for independent tasks). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** From 1 December to 7 January, a "🎄 Christmas offer" button sets an offer with no end date; its two suggestions open on "🎄 Christmas offer: …", ask their question about Christmas, and their images (wider photos only) show red and gold baubles and a small snow globe.

**Architecture:** An offer gains an optional `occasion` (`'christmas'`) and, with it, has no `until` or `lastDay`; the special times live in `lib/posts/occasions.ts`. Text: code's offer line opens on "Christmas offer: ", code puts the 🎄 in front last, and the "### Special offer" block of the user text carries the Christmas rules, so the plan, new-texts and update prompts all get them. Images: each set-up carries the occasion, so the first image and every new one get code's touch sentence; the dealer picks the two wider scenes. No new request anywhere.

**Tech Stack:** Next.js App Router, TypeScript, zod, next-intl, Vitest with Testing Library, Biome, pnpm.

**Spec:** `docs/specs/posts/christmas-offer/spec.md`

## Global Constraints

- Season: 1 December to 7 January, both days included, by the phone's own calendar.
- No new model request: one plan, new-texts, update or image request each, as without an offer.
- Code's line: `Christmas offer: 10% off our 90-minute <treatment>.` or `Christmas offer: free <gift> with a 90-minute <treatment>.`; code puts `🎄 ` in front of it, in the caption and the story text, as its last step.
- A Christmas offer has no `until` and no `lastDay`, never ends by itself, and its posts have no "Offer ends" line.
- One offer at a time: the phone keeps one offer record per owner, as today.
- Every new visible string goes in `messages/en.json`, `id.json` and `vi.json` in the same commit (the i18n test fails otherwise); `id` says "Anda" and "ketuk", `vi` says "bạn" and "Chạm", as their offer lines do.
- Versions: reasons prompt `posts-22`, other businesses' prompt `posts-23`, image prompt `images-13`.
- Commits: Conventional Commits with scope `posts` (or `docs`), files staged by path, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Real model runs only in Task 6, each one asked first: 2 text requests, then 4 images (about $0.20).
- `journal.md` next to the spec gets each call made along the way and the RED and GREEN summary lines as Vitest prints them.

## Review Focus

1. A Christmas offer reopened on 10 January: its line still shows with its ✕, the button doesn't, and the next attempt still carries it (Task 4, "it stays past the season until removed").
2. The model writes the 🎄 itself, as it may in "Write new texts", where it sees the owner's caption: the caption and story text still have exactly one 🎄 (Task 2, "the model's own 🎄 is not doubled").
3. A long treatment name: once the 🎄 is added, the story text would pass 120 characters; code reports "offer line too long for the story text" instead of saving a text the batch schema refuses (Task 2, `offerStory` reserve test).
4. An offer saved on the phone before this change (with `until`, no occasion) still loads, shows its date and ends on its last day (Task 1, "an offer saved before … still parses").
5. The plan's image prompt names a Christmas thing in the same sentence as the massage: the whole sentence goes, and code's cast and pose lines still describe the massage (Task 3, "the plan's Christmas sentences go").

---

### Task 1: Special times, and an offer with no end date

**Files:**
- Create: `lib/posts/occasions.ts`
- Modify: `lib/posts/offer.ts` (`shared`, `offerSchema`'s refine, `toOffer`, `isOver`)
- Modify: `lib/posts/offer-line.ts` (`statesOffer` only), `lib/posts/checks.ts` (`offerFlags` only)
- Modify: `components/posts/offer-line.tsx`, `components/posts/offer-badge.tsx`
- Modify: `messages/en.json`, `messages/id.json`, `messages/vi.json` (`posts.offer.christmas`)
- Create: `docs/specs/posts/christmas-offer/journal.md` from `docs/templates/journal.md`
- Test: `tests/unit/posts-occasions.test.ts` (new), `tests/unit/posts-offer.test.ts`, `tests/unit/posts-offer-store.test.ts`, `tests/unit/posts-checks.test.ts`, `tests/unit/posts-offer-view.test.tsx` (new)

**Interfaces:**
- Produces, in `lib/posts/occasions.ts`:
  - `OCCASIONS = ['christmas'] as const`, `type Occasion = (typeof OCCASIONS)[number]`
  - `OCCASION_INFO: Record<Occasion, { emoji: string; name: string; from: { month: number; day: number }; to: { month: number; day: number }; rules: string[]; things: RegExp }>`; Christmas: `emoji: '🎄'`, `name: 'Christmas'`, `from: { month: 12, day: 1 }`, `to: { month: 1, day: 7 }`, `rules` filled in Task 2 (`[]` here), `things` below
  - `inSeason(occasion: Occasion, today: Date): boolean` (local date; a season that runs over the new year wraps)
  - `occasionInSeason(today: Date): Occasion | null` (the first occasion in season)
  - `withoutOccasionThings(text: string, occasion: Occasion | undefined): string` (drops each sentence, as `sentences` in `lib/posts/story.ts` splits them, that `things` matches; trims the result; returns `text` unchanged without an occasion)
  - Christmas `things`: `/\b(?:christmas|xmas|santa|baubles?|ornaments?|tinsel|wreaths?|reindeer|mistletoe|holly|poinsettias?|snow\w*|fairy lights|string lights|festive|gingerbread|candy canes?)\b/i`
- Produces, in `lib/posts/offer.ts`: `Offer` with `until?: string; lastDay?: string; occasion?: Occasion`; `toOffer(answers: OfferAnswers, today: Date, occasion?: Occasion): Offer | null`; `isOver(offer: Offer, now: Date): boolean`, false without `until`.

- [ ] **Step 1: Write the failing tests**

`tests/unit/posts-occasions.test.ts`:

```ts
describe('the Christmas season', () => {
  test.each([
    [new Date(2026, 10, 30, 23, 59), false],
    [new Date(2026, 11, 1, 0, 0), true],
    [new Date(2026, 11, 25, 12, 0), true],
    [new Date(2027, 0, 7, 23, 59), true],
    [new Date(2027, 0, 8, 0, 0), false],
    [new Date(2027, 5, 15, 12, 0), false],
  ])('%s: %s', (day, expected) => {
    expect(inSeason('christmas', day)).toBe(expected);
    expect(occasionInSeason(day)).toBe(expected ? 'christmas' : null);
  });
});

describe('Christmas things in an image prompt', () => {
  test('a sentence naming one goes, the others stay', () => {
    expect(
      withoutOccasionThings(
        'A therapist works on her back. A small Christmas tree glows by the window. Golden oil on the tray.',
        'christmas',
      ),
    ).toBe('A therapist works on her back. Golden oil on the tray.');
  });
  test.each(['Festive garlands hang above', 'A red bauble on the tray', 'Snow falls outside', 'Fairy lights glow', 'A Santa hat on the chair'])(
    '"%s" goes',
    (sentence) => {
      expect(withoutOccasionThings(`Hands on the back. ${sentence}.`, 'christmas')).toBe('Hands on the back.');
    },
  );
  test('without an occasion nothing goes', () => {
    const text = 'Hands on the back. A small Christmas tree glows.';
    expect(withoutOccasionThings(text, undefined)).toBe(text);
  });
});
```

`tests/unit/posts-offer.test.ts`, new describe `a Christmas offer` (answers `{ ...DEFAULT_ANSWERS, treatments: ['Thai Massage'] }`, today `new Date(2026, 11, 9)`):

```ts
expect(toOffer(answers, today, 'christmas')).toEqual({
  kind: 'discount', percent: 10, treatments: ['Thai Massage'], occasion: 'christmas',
});
expect(isOver(toOffer(answers, today, 'christmas')!, new Date(2027, 2, 1))).toBe(false);
// An end date with an occasion, or no end date without one, is refused.
expect(offerSchema.safeParse({ kind: 'discount', percent: 10, treatments: ['Thai Massage'], occasion: 'christmas', until: '2026-12-25', lastDay: 'Friday 25 December' }).success).toBe(false);
expect(offerSchema.safeParse({ kind: 'discount', percent: 10, treatments: ['Thai Massage'] }).success).toBe(false);
// An offer saved before Christmas offers still parses, and ends on its last day.
const old = { kind: 'discount', percent: 10, treatments: ['Thai Massage'], until: '2026-10-27', lastDay: 'Tuesday 27 October' };
expect(offerSchema.safeParse(old).success).toBe(true);
expect(isOver(offerSchema.parse(old), new Date(2026, 9, 28))).toBe(true);
```

`tests/unit/posts-offer-store.test.ts`, built as the file's other records are: a record whose offer is the Christmas offer above loads unchanged with `now = new Date(2027, 0, 10)`.

`tests/unit/posts-checks.test.ts`: `findFlags('Christmas offer: 10% off our 90-minute Thai Massage.', <the file's profile with a Thai Massage>, { offer: <the Christmas offer>, carries: true })` holds no flag of kind `'offer'`.

`tests/unit/posts-offer-view.test.tsx` (jsdom, `NextIntlClientProvider` with `messages/en.json`, as `posts-offer-sheet.test.tsx` does):

```ts
// The offer's line on Create Posts, with no end.
render(<OfferLine offer={christmas} onOpen={() => {}} onRemove={() => {}} />);
expect(screen.getByRole('button', { name: '🎄 10% off · 1 treatment' })).toBeTruthy();
// The badge, which never ends.
const t = createTranslator({ locale: 'en', messages, namespace: 'posts.offer' });
expect(offerBadgeText(t, christmas, new Date(2027, 2, 1))).toBe('🎄 10% off');
expect(offerBadgeText(t, { kind: 'freeExtra', gift: 'Foot Massage', treatments: ['Thai Massage'], occasion: 'christmas' }, new Date(2027, 2, 1))).toBe('🎄 Free extra');
```

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm vitest run tests/unit/posts-occasions.test.ts tests/unit/posts-offer.test.ts tests/unit/posts-offer-store.test.ts tests/unit/posts-checks.test.ts tests/unit/posts-offer-view.test.tsx`
Expected: FAIL (no `lib/posts/occasions`, `toOffer` takes no occasion). Copy the summary line into the journal's RED.

- [ ] **Step 3: Implement**

- `lib/posts/occasions.ts` as in Interfaces.
- `offer.ts`: `until` and `lastDay` optional and `occasion: z.enum(OCCASIONS).optional()` in `shared`; the refine becomes: with an occasion, no `until` and no `lastDay`; without, `until` given and `lastDay === englishDay(until)` (message `'an offer has an end date unless it has an occasion'`). `toOffer` builds `{ treatments, occasion }` with an occasion, `{ treatments, until, lastDay }` without. `isOver` is false without `until`.
- `offer-line.ts` `statesOffer`: the day test only with `offer.until`. `checks.ts` `offerFlags`: the missing-day flag only with `offer.until`.
- `offer-line.tsx`: with an occasion, `t('christmas.line', { what, count })`, no date. `offer-badge.tsx`: `offerBadgeText` gives `t('christmas.badgeDiscount', { percent })` or `t('christmas.badgeFree')` with an occasion and never `badgeEnded`; `OfferBadge` shows no date without `until`.
- Messages, `posts.offer.christmas`:
  - en: `"line": "🎄 {what} · {count}"`, `"badgeDiscount": "🎄 {percent}% off"`, `"badgeFree": "🎄 Free extra"`
  - id: `"🎄 {what} · {count}"`, `"🎄 Diskon {percent}%"`, `"🎄 Bonus gratis"`
  - vi: `"🎄 {what} · {count}"`, `"🎄 Giảm {percent}%"`, `"🎄 Tặng thêm"`
- `journal.md` from the template, its first call: "2026-12-09: the offer's emoji is added by code last, so the emoji checks stay as they are (plan, Task 2)".

- [ ] **Step 4: Run them and see them pass, then `pnpm typecheck`**

Run: the Step 2 command, then `pnpm typecheck`.
Expected: PASS, and no type error. Copy the summary line into the journal's GREEN.

- [ ] **Step 5: Commit**

```bash
git add lib/posts/occasions.ts lib/posts/offer.ts lib/posts/offer-line.ts lib/posts/checks.ts components/posts/offer-line.tsx components/posts/offer-badge.tsx messages/en.json messages/id.json messages/vi.json docs/specs/posts/christmas-offer/journal.md tests/unit/posts-occasions.test.ts tests/unit/posts-offer.test.ts tests/unit/posts-offer-store.test.ts tests/unit/posts-checks.test.ts tests/unit/posts-offer-view.test.tsx
git commit -m "feat(posts): an offer for a special time, with no end date (roadmap 2.27)"
```

### Task 2: Christmas in the posts' words

**Files:**
- Modify: `lib/posts/occasions.ts` (Christmas `rules`), `lib/posts/offer-line.ts` (`offerLine`, `offerStory`, two new helpers), `lib/posts/checks.ts` (`checkedWords`), `lib/posts/input.ts` (`ctaFor`), `lib/posts/prompt.ts` (`offerText`, `POSTS_PROMPT_VERSION`), `lib/posts/reasons-prompt.ts` (`REASONS_PROMPT_VERSION`)
- Test: `tests/unit/posts-offer-line.test.ts`, `tests/unit/posts-checks.test.ts`, `tests/unit/posts-input.test.ts`, `tests/unit/posts-prompt.test.ts`, and every test that asserts `posts-19` or `posts-21`

**Interfaces:**
- Consumes: `Offer.occasion`, `OCCASION_INFO` (Task 1).
- Produces, in `lib/posts/offer-line.ts`: `withOccasionEmoji(text: string, offer: Offer): string` (puts `${emoji} ` in front when the offer has an occasion and the text doesn't start with its emoji); `withoutOccasionEmoji(text: string, offer: Offer): string` (drops a leading emoji of the offer's occasion and the spaces after it); `offerStory(line, caption, story, spa, reserve = 0)`, whose length check counts `reserve`.
- Christmas `rules`, in this order:
  1. `For: Christmas, with no end date: never write one.`
  2. `Each offer post's question names Christmas once, as part of the guest's moment, and never one day of it (Christmas Eve, Christmas Day, 25 December): guests keep Christmas on different days.`
  3. `The image prompts never name Christmas or a Christmas thing: the app adds its own.`

- [ ] **Step 1: Write the failing tests**

`posts-offer-line.test.ts`:

```ts
const christmas = { kind: 'discount', percent: 10, treatments: ['Traditional Balinese Massage'], occasion: 'christmas' } as const;
expect(offerLine(christmas, 'Traditional Balinese Massage')).toBe('Christmas offer: 10% off our 90-minute Traditional Balinese Massage.');
expect(offerLine({ kind: 'freeExtra', gift: 'Foot Massage', treatments: ['Traditional Balinese Massage'], occasion: 'christmas' }, 'Traditional Balinese Massage'))
  .toBe('Christmas offer: free Foot Massage with a 90-minute Traditional Balinese Massage.');
expect(withOccasionEmoji('Christmas offer: 10% off', christmas)).toBe('🎄 Christmas offer: 10% off');
expect(withOccasionEmoji('🎄 Christmas offer: 10% off', christmas)).toBe('🎄 Christmas offer: 10% off');
expect(withoutOccasionEmoji(' 🎄  Christmas offer: 10% off', christmas)).toBe('Christmas offer: 10% off');
// 120 characters with its flower: it fits alone, not with the 🎄 in front.
const line = `Christmas offer: 10% off our 90-minute ${'X'.repeat(77)}.`;
expect(offerStory(line, '', undefined, true).fix).toBe('set');
expect(offerStory(line, '', undefined, true, 3)).toEqual({ fix: 'too long' });
```

`posts-checks.test.ts`, with the file's Svarga-like profile and an offer post set-up on `Traditional Balinese Massage`, through `checkPost(raw, profile, 'p1', { offer: christmas, carries: true }, setup)`:

```ts
// The model copied the line without the 🎄.
expect(post.caption.startsWith('🎄 Christmas offer: 10% off our 90-minute Traditional Balinese Massage')).toBe(true);
expect(post.caption.match(/🎄/gu)).toHaveLength(1);
expect(post.storyText).toBe('🎄 Christmas offer: 10% off our 90-minute Traditional Balinese Massage 🌸');
expect(post.cta).not.toContain('Offer ends');
// "the model's own 🎄 is not doubled": the same raw post, its caption and story text opening on "🎄 ".
expect(post.caption.match(/🎄/gu)).toHaveLength(1);
expect(post.storyText?.match(/🎄/gu)).toHaveLength(1);
```

`posts-input.test.ts`: `ctaFor(<a profile with a WhatsApp>, christmas)` does not contain `Offer ends` and ends on `👉 Book Your Wellness on WhatsApp today: <its number>`; the dated offer's test still gets `Offer ends <lastDay>`.

`posts-prompt.test.ts`: `planUserText(...)` with the Christmas offer contains `- For: Christmas, with no end date: never write one.` and the two other rules, each as a `- ` line, and no `- Until:` line; with the dated offer it still contains `- Until: Sunday 1 November` and not `Christmas`. `POSTS_PROMPT_VERSION` is `posts-23`, `REASONS_PROMPT_VERSION` is `posts-22`.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm vitest run tests/unit/posts-offer-line.test.ts tests/unit/posts-checks.test.ts tests/unit/posts-input.test.ts tests/unit/posts-prompt.test.ts`
Expected: FAIL. Summary line into the journal's RED.

- [ ] **Step 3: Implement**

- `offerLine`: with an occasion, `${name} offer: ` then `${percent}% off our 90-minute ${treatment}.` or `free ${gift} with a 90-minute ${treatment}.`; without, as today.
- `checkedWords`: on a post that carries an offer with an occasion, `withoutOccasionEmoji` on the raw caption and story text before `lineFirst`; `offerStory(..., spa, reserve)` with `reserve = \`${emoji} \`.length` (3 for 🎄); `withOccasionEmoji` on the shown caption and on the story text, after `dropStopsBeforeEmoji`, when `offered.line` isn't null.
- `ctaFor`: `Offer ends …` only with `offer.lastDay`.
- `offerText`: the `- Until:` line only with `lastDay`; with an occasion, each of its `rules` as a `- ` line before the posts' offer lines.
- Versions: `POSTS_PROMPT_VERSION = 'posts-23'`, `REASONS_PROMPT_VERSION = 'posts-22'`; update the tests that assert the old ones.

- [ ] **Step 4: Run them and see them pass**

Run: the Step 2 command, then `pnpm vitest run`.
Expected: PASS. Summary line into the journal's GREEN.

- [ ] **Step 5: Commit**

```bash
git add lib/posts/occasions.ts lib/posts/offer-line.ts lib/posts/checks.ts lib/posts/input.ts lib/posts/prompt.ts lib/posts/reasons-prompt.ts tests/unit/posts-offer-line.test.ts tests/unit/posts-checks.test.ts tests/unit/posts-input.test.ts tests/unit/posts-prompt.test.ts docs/specs/posts/christmas-offer/journal.md
git commit -m "feat(posts): Christmas offer line, question and no end date in the posts (roadmap 2.27)"
```

(Add by path any other test file whose version assertion changed.)

### Task 3: The Christmas touch in the images

**Files:**
- Modify: `lib/posts/setup.ts` (`setupSchema`, `WIDE_SCENES`, `dealScenes`, `dealSetups`), `lib/posts/reasons.ts` (`dealReasonSetups`), `lib/posts/image-prompt.ts`
- Test: `tests/unit/posts-setup.test.ts`, `tests/unit/posts-reasons.test.ts`, `tests/unit/posts-image.test.ts`, `tests/unit/posts-image-run.test.ts`

**Interfaces:**
- Consumes: `Occasion`, `OCCASIONS`, `withoutOccasionThings` (Task 1).
- Produces:
  - `setupSchema` gains `occasion: z.enum(OCCASIONS).optional()`; `dealSetups` and `dealReasonSetups` put `occasion` on every set-up when the offer has one, and nothing otherwise.
  - `WIDE_SCENES = ['treatment', 'place'] as const`; `dealScenes(looks: readonly LookKey[], random: () => number, wide = false): Scene[]` deals from `WIDE_SCENES` when `wide`.
  - In `image-prompt.ts`: `occasionTouch(occasion: Occasion, locals?: Locals): string`; `imageStyle(locals?, light = 'day', staffLook?, occasion?: Occasion)` puts it right after the flower sentence; `imagePrompt` reads `setup?.occasion`, and runs `withoutOccasionThings` on the cleaned post prompt. `IMAGE_PROMPT_VERSION = 'images-13'`.
  - What the globe holds, by locals: Vietnamese `a tiny Vietnamese conical hat`; Balinese and Indonesian `a tiny Balinese temple gate`; Southeast Asian nothing.
  - The Christmas touch, exactly: `A discreet touch of Christmas on the tray or a side table, near the flower: a few red and gold Christmas baubles and a small snow globe with snow and shining glitter inside, holding <thing>. They are small and to the side, yet sharp enough to see; never in front of the massage, never covering a guest or a therapist. No other Christmas decoration. ` (without a thing: `…shining glitter inside. They are small…`).

- [ ] **Step 1: Write the failing tests**

`posts-setup.test.ts` and `posts-reasons.test.ts`, with each file's own profiles:

```ts
for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
  const setups = dealSetups(profile, christmas, seededRandom(seed)); // dealReasonSetups(profile, christmas, seededRandom(seed)) in posts-reasons
  expect(setups.map((s) => s.scene).sort()).toEqual(['place', 'treatment']);
  expect(setups.every((s) => s.occasion === 'christmas')).toBe(true);
}
expect(dealSetups(profile, dated, seededRandom('a')).some((s) => 'occasion' in s)).toBe(false);
```

The existing seeded-deal tests stay unchanged: a dated offer or none deals what it dealt before.

`posts-image.test.ts`, with the file's set-up plus `occasion: 'christmas'`:

```ts
const sen = imagePrompt('A therapist works on the back.', undefined, { ...setup, locals: 'Vietnamese', occasion: 'christmas' });
expect(sen).toContain('a few red and gold Christmas baubles and a small snow globe with snow and shining glitter inside, holding a tiny Vietnamese conical hat.');
expect(sen).toContain('No other Christmas decoration.');
expect(imagePrompt('A therapist works on the back.', undefined, { ...setup, locals: 'Balinese', occasion: 'christmas' })).toContain('holding a tiny Balinese temple gate.');
expect(imagePrompt('A therapist works on the back.', undefined, { ...setup, locals: 'Indonesian', occasion: 'christmas' })).toContain('holding a tiny Balinese temple gate.');
const elsewhere = imagePrompt('A therapist works on the back.', undefined, { ...setup, locals: 'Southeast Asian', occasion: 'christmas' });
expect(elsewhere).toContain('shining glitter inside. They are small');
expect(elsewhere).not.toContain('holding');
expect(imagePrompt('A therapist works on the back.', undefined, setup)).not.toMatch(/christmas|snow globe/i);
// The plan's Christmas sentences go; code's cast and pose lines stay.
const dropped = imagePrompt('A therapist works on the back. A Christmas tree glows behind her.', undefined, { ...setup, occasion: 'christmas' });
expect(dropped).not.toContain('Christmas tree');
expect(dropped).toContain('A therapist works on the back.');
expect(dropped).toContain(castLine({ ...setup, occasion: 'christmas' }));
```

`posts-image-run.test.ts`: the version it asserts is `images-13`; and "a new image keeps the touch": a request whose `setup` has `occasion: 'christmas'`, made as the file's other requests are, sends the model a prompt holding `a small snow globe with snow and shining glitter inside`.

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm vitest run tests/unit/posts-setup.test.ts tests/unit/posts-reasons.test.ts tests/unit/posts-image.test.ts tests/unit/posts-image-run.test.ts`
Expected: FAIL. Summary line into the journal's RED.

- [ ] **Step 3: Implement** as in Interfaces; `dealSetups` and `dealReasonSetups` pass `wide = offer?.occasion !== undefined`.

- [ ] **Step 4: Run them and see them pass, then `pnpm vitest run`**

Expected: PASS. Summary line into the journal's GREEN.

- [ ] **Step 5: Commit**

```bash
git add lib/posts/setup.ts lib/posts/reasons.ts lib/posts/image-prompt.ts tests/unit/posts-setup.test.ts tests/unit/posts-reasons.test.ts tests/unit/posts-image.test.ts tests/unit/posts-image-run.test.ts docs/specs/posts/christmas-offer/journal.md
git commit -m "feat(posts): baubles and a snow globe in Christmas offer images, wider photos only (roadmap 2.27)"
```

### Task 4: The button, the sheet, one offer at a time

**Files:**
- Modify: `components/posts/posts-section.tsx`, `components/posts/offer-sheet.tsx`
- Modify: `messages/en.json`, `id.json`, `vi.json` (`posts.offer.christmas.add`, `.title`; `posts.offer.replacesSpecial`, `.replacesChristmas`)
- Test: `tests/unit/posts-offer-sheet.test.tsx`, `tests/unit/posts-section.test.tsx`

**Interfaces:**
- Consumes: `toOffer(answers, today, occasion)`, `occasionInSeason`, `OfferLine` with an occasion (Task 1).
- Produces: `OfferSheet` props gain `occasion?: Occasion` (title `christmas.title`, no "Until when?", `toOffer(answers, now, occasion)` for `ready`) and `replaces?: 'special' | Occasion` (a line above "Done": `replacesSpecial` or `replacesChristmas`). In `posts-section.tsx`, `const [sheet, setSheet] = useState<'special' | Occasion | null>(null)` replaces `offerOpen`; `keepOffer(answers, occasion?)`.
- The row above "Make 2 suggestions", in a wrapping flex row: the special offer's line or "+ Special offer", then, while `occasionInSeason(new Date())` is Christmas or a Christmas offer is set, the Christmas offer's line or "🎄 Christmas offer". A sheet opened for the kind of offer that isn't set starts from `DEFAULT_ANSWERS` and gets `replaces` set to the kind that is.
- Messages:
  - en: `"add": "🎄 Christmas offer"`, `"title": "Christmas offer"`; `"replacesSpecial": "This replaces your special offer."`, `"replacesChristmas": "This replaces your Christmas offer."`
  - id: `"🎄 Promo Natal"`, `"Promo Natal"`; `"Ini menggantikan promo spesial Anda."`, `"Ini menggantikan promo Natal Anda."`
  - vi: `"🎄 Ưu đãi Giáng sinh"`, `"Ưu đãi Giáng sinh"`; `"Ưu đãi này sẽ thay cho ưu đãi đặc biệt của bạn."`, `"Ưu đãi này sẽ thay cho ưu đãi Giáng sinh của bạn."`

- [ ] **Step 1: Write the failing tests**

`posts-offer-sheet.test.tsx`, `show()` taking `occasion` and `replaces`:

```ts
show({ occasion: 'christmas' });
expect(screen.getByRole('dialog', { name: 'Christmas offer' })).toBeTruthy();
expect(screen.queryByText('Until when?')).toBeNull();
tick('Thai Massage');
fireEvent.click(done());
expect(onDone).toHaveBeenCalledWith(expect.objectContaining({ kind: 'discount', percent: 10, treatments: ['Thai Massage'] }));
// What it replaces, each way.
show({ occasion: 'christmas', replaces: 'special' }); // → getByText('This replaces your special offer.')
show({ replaces: 'christmas' });                       // → getByText('This replaces your Christmas offer.')
```

`posts-section.test.tsx`, new describe `the Christmas offer on Create Posts`, the clock at `new Date(2026, 11, 9, 16, 0)` unless a test says otherwise:

```ts
// In season: both buttons, the Christmas one after "+ Special offer".
expect(await screen.findByRole('button', { name: '🎄 Christmas offer' })).toBeTruthy();
// Out of season, 30 November and 8 January: no Christmas button.
expect(screen.queryByRole('button', { name: '🎄 Christmas offer' })).toBeNull();
// Done: its line with no end; the plan carries the occasion and no end date.
expect(await screen.findByRole('button', { name: /^🎄 10% off · 1 treatment$/ })).toBeTruthy();
expect(planBody().offer).toEqual({ kind: 'discount', percent: 10, treatments: ['Balinese massage'], occasion: 'christmas' });
expect(fetchMock.mock.calls.filter((c) => String(c[0]).endsWith('/api/posts/plan'))).toHaveLength(1);
// Tapping its line reopens the Christmas sheet on its answers.
expect((within(await screen.findByRole('dialog', { name: 'Christmas offer' })).getByRole('checkbox', { name: 'Balinese massage' }) as HTMLInputElement).checked).toBe(true);
// One offer at a time: with a special offer set, the Christmas sheet says so, and Done replaces it.
expect(within(sheet).getByText('This replaces your special offer.')).toBeTruthy();
expect(screen.queryByRole('button', { name: /until Wed 9 Dec$/ })).toBeNull();
expect(await screen.findByRole('button', { name: '+ Special offer' })).toBeTruthy();
// It stays past the season until removed: set on 20 December, the app opened again on 10 January.
expect(await screen.findByRole('button', { name: /^🎄 10% off · 1 treatment$/ })).toBeTruthy();
expect(screen.queryByRole('button', { name: '🎄 Christmas offer' })).toBeNull();
fireEvent.click(screen.getByRole('button', { name: 'Remove the offer' }));
// → no offer line; the next plan carries no offer
```

- [ ] **Step 2: Run them and see them fail**

Run: `pnpm vitest run tests/unit/posts-offer-sheet.test.tsx tests/unit/posts-section.test.tsx`
Expected: FAIL. Summary line into the journal's RED.

- [ ] **Step 3: Implement** as in Interfaces.

- [ ] **Step 4: Run them and see them pass, then `pnpm vitest run`**

Expected: PASS, the i18n messages test included. Summary line into the journal's GREEN.

- [ ] **Step 5: Commit**

```bash
git add components/posts/posts-section.tsx components/posts/offer-sheet.tsx messages/en.json messages/id.json messages/vi.json tests/unit/posts-offer-sheet.test.tsx tests/unit/posts-section.test.tsx docs/specs/posts/christmas-offer/journal.md
git commit -m "feat(posts): the Christmas offer button and sheet, one offer at a time (roadmap 2.27)"
```

### Task 5: The owner guide's line

**Files:**
- Modify: `components/guide/owner-guide.tsx` (`BLOCKS.posts`: `'offerChristmas'` after `'offerLine'`; `values['posts.offerChristmas'] = { button: t('posts.offer.christmas.add') }`)
- Modify: the guide's `posts.offerChristmas` message, next to `offerLine`, in the three files
- Test: `tests/unit/guide.test.tsx`

Messages:
- en: `From 1 December to 7 January, <b>{button}</b> sets a Christmas offer the same way. It has no end date: tap ✕ when Christmas is over.`
- id: `Dari 1 Desember sampai 7 Januari, <b>{button}</b> membuat promo Natal dengan cara yang sama. Promo ini tidak punya tanggal akhir: ketuk ✕ setelah Natal selesai.`
- vi: `Từ 1/12 đến 7/1, <b>{button}</b> tạo ưu đãi Giáng sinh theo cách tương tự. Ưu đãi này không có ngày kết thúc: chạm ✕ khi Giáng sinh đã qua.`

- [ ] **Step 1: Write the failing test**: the English guide's posts section shows the text `From 1 December to 7 January, 🎄 Christmas offer sets a Christmas offer the same way. It has no end date: tap ✕ when Christmas is over.`, right after the offer line's paragraph, as the file's other section tests read their text.
- [ ] **Step 2: Run it and see it fail**: `pnpm vitest run tests/unit/guide.test.tsx`, FAIL; RED into the journal.
- [ ] **Step 3: Implement** as above.
- [ ] **Step 4: Run it and see it pass**: the same command, then `pnpm vitest run`; GREEN into the journal.
- [ ] **Step 5: Commit**

```bash
git add components/guide/owner-guide.tsx messages/en.json messages/id.json messages/vi.json tests/unit/guide.test.tsx docs/specs/posts/christmas-offer/journal.md
git commit -m "feat(posts): the owner guide says how to set a Christmas offer (roadmap 2.27)"
```

### Task 6: The evals, and the check with the real models

**Files:**
- Modify: `lib/brand/fixtures.ts` (`postsChristmas: PostsFixture | null` from `posts-christmas.json`; `fixtureChristmasOffer(profile: Profile): Offer`: 10% off the first two offerings, `occasion: 'christmas'`)
- Modify: `scripts/eval-posts.ts` (`--christmas`), `scripts/eval-images.ts` (`--christmas`, `--dry`), `AGENTS.md` (the two commands' rows)
- Create: `tests/fixtures/sites/sen/posts-christmas.json`, `tests/fixtures/sites/svarga/posts-christmas.json` (recorded in Step 4)
- Test: the test file that covers `lib/brand/fixtures.ts`, or a new `tests/unit/posts-christmas-fixture.test.ts`

Flags:
- `eval:posts --christmas`: the plan carries `fixtureChristmasOffer(profile)`, with `fixtureRecent(slug, true)` and the seed `${slug}:christmas`; `--record` writes `posts-christmas.json`; `--replay` reads it. It refuses `--offer` and `--new-texts` with it.
- `eval:images --christmas`: the posts are `posts-christmas.json`'s, replayed with the same offer, recent posts and seed as `eval:posts --christmas`. `--dry` prints each post's whole image request (`imagePrompt(post.imagePrompt, undefined, post.setup, staffLook)`) and spends nothing, with no key needed; its last line says `dry run, nothing spent`.

- [ ] **Step 1: Write the failing test**: `offerSchema.safeParse(fixtureChristmasOffer(profile)).success` is true, its `occasion` is `'christmas'`, and it has no `until`.
- [ ] **Step 2: Run it and see it fail**; RED into the journal.
- [ ] **Step 3: Implement** the fixture and both flags; `pnpm vitest run` and `pnpm typecheck` pass; GREEN into the journal. Commit:

```bash
git add lib/brand/fixtures.ts scripts/eval-posts.ts scripts/eval-images.ts AGENTS.md tests/unit/posts-christmas-fixture.test.ts docs/specs/posts/christmas-offer/journal.md
git commit -m "test(posts): Christmas offer evals, with a dry run for images (roadmap 2.27)"
```

- [ ] **Step 4: Record two plans (ask the maintainer first: 2 text requests)**

Check `.env.local` holds `GOOGLE_GENERATIVE_AI_API_KEY=`; if not, give the maintainer the one-line command that copies that line from another worktree's `.env.local`. Then: `pnpm eval:posts sen svarga --christmas --record`.
Expected: 2 plans, 4 posts; each caption opens on `🎄 Christmas offer: 10% off our 90-minute …`, one 🎄 per caption and story text, a question naming Christmas and no day of it, no `Offer ends`. A Google 503 or "finish other" is Google cutting streams: rerun that slug later; don't touch the prompt.

- [ ] **Step 5: Check the image requests for free**: `pnpm eval:images sen svarga --christmas --dry`.
Expected: 4 requests, one `treatment` and one `place` scene per spa; Sen's touch holds `a tiny Vietnamese conical hat`, Svarga's `a tiny Balinese temple gate`; no other sentence names Christmas.

- [ ] **Step 6: Make the 4 images (ask the maintainer first: about $0.20)**

Check `.env.local` holds `GOOGLE_IMAGE_API_KEY=` (same one-line copy if not). Then `pnpm eval:images sen svarga --christmas`; send the maintainer the 4 story images and the 4 posts as the owner would copy them, and ask: would you post each as it is? Write the verdict in the journal. If the touch is too big, too small or missing, change only the touch's words, bump `images-14`, and make the 4 again only with their OK.

- [ ] **Step 7: Commit the recordings and the verdict**

```bash
git add tests/fixtures/sites/sen/posts-christmas.json tests/fixtures/sites/svarga/posts-christmas.json docs/specs/posts/christmas-offer/journal.md
git commit -m "test(posts): Christmas offer recordings for Sen and Svarga (roadmap 2.27)"
```

### Task 7: Finish the branch

- [ ] **Step 1:** `pnpm check`. Expected: every step passes. GREEN line into the journal.
- [ ] **Step 2:** `tests/e2e/special-offer.spec.ts` still passes: check `ss -ltnp | grep -E ':3000|:3101'` first; if either is taken, run Playwright from a scratch config in `.superpowers/` on a free port, as the port memory says. Expected: its tests pass.
- [ ] **Step 3:** Roadmap 2.27's status becomes `done`; commit `docs(posts): roadmap 2.27 done` with the journal.
- [ ] **Step 4:** `git push -u origin claude/christmas-special-offers-bda0fb`, then give the maintainer the PR's title and its whole body, paste-ready, for a PR to `develop` on github.com, ending with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. Say in one line that nothing is live until it's merged and deployed.
