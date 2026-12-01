# Clear structure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task, inline (AGENTS.md: subagents only for independent tasks). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** For a spa that comes to its guests, every post reads like the maintainer's own: the question with a flower; 🛵, the answer and 😊; then the 📍, 🕑 and 👉 lines code writes under the caption. Every other business keeps today's posts.

**Architecture:**
- **The lines.** The 📍 and 🕑 lines join the 👉 line in each post's call to action (`ctaFor`). They reach the card, the editor, the copied text and every saved post the way the WhatsApp line does today (`applyCta`, the stale-line effect, `postCta` at display), with no model call.
- **The read.** The website read gains one field, `location.pinLine` (`brand-11`, profile version 5), shown and edited in "Your business". Code falls back to the town and the free-travel highlight.
- **The checks.** Code's caption checks take a second path for these businesses: `clearCaption` in `checks.ts`, with its helpers in `clear-structure.ts`.
- **The prompt.** Facts are no longer dealt, and `posts-21` asks for two paragraphs.

**Tech Stack:** TypeScript, Next.js, React, zod, next-intl, Vercel AI SDK with Gemini Flash-Lite, Vitest, Playwright, pnpm.

**Spec:** `docs/specs/posts/clear-structure/spec.md` (approved 2026-12-01). Read it before each task.

## Global Constraints

**Who it's for**
- A business comes to its guests when `isSpa(profile.category)` and `profile.location.serviceArea` holds text (`comesToGuests`, 2.24).
- Every other business keeps `posts-19` byte for byte, today's caption checks and the one 👉 line.

**The lines under the caption**
- They read `📍 <line>`, `🕑 <hours>` and `👉 Book Your Wellness on WhatsApp today: <number>`, each a paragraph, with `\n\n` between them.
- On a post that carries the offer, `Offer ends <lastDay>` sits on the line right above 👉, joined by a single `\n`.
- A line with nothing to say is left out. With no WhatsApp number there are no lines: `ctaFor` returns `null`.

**The caption**
- `🛵 ` goes before the answer and ` 😊` after it.
- One flower ends the question: the model's, or 🌸. On a post that carries the offer, one ends its offer line too. No other flower appears in the caption.

**The 🕑 hours**
- One opening and one closing time every day: `HHhMM - HHhMM every day`. Two digits each, `h` between them, ` - ` between the times, and midnight as `00h00`.
- Round the clock: `Open 24 hours, every day`.
- Different openings but one closing: 2.24's `Open every day until <time>`.
- Anything else gives no 🕑 line.

**The 📍 line**
- When the profile's line is empty, the fallback is `<town>. <first highlight with "free travel", whole words, case ignored>`. With no such highlight it is the town alone; with no town there is no line.
- The read's line has a page URL as its source, any emoji removed, and at most 14 words.
- The owner's line is kept as typed.
- It never goes into `postsModelInput` or `profileHash`, and it is never among the missing details.

**Records** (verbatim shape)
- `{ field: 'caption', reason: 'post-1: paragraph dropped "…"' }`.
- `{ field: 'emoji', reason: 'post-1: caption added 🛵, added 😊, removed 🌺' }`, one per caption.

**Versions**
- Brand prompt `brand-11`, profile `schemaVersion: 5`.
- Posts prompt `posts-21` for these businesses; `posts-19` stays for every other.

**Strings**
- Labels: `📍 line on your posts`, `Baris 📍 di postingan Anda`, `Dòng 📍 trên bài đăng của bạn`.
- Every new visible string goes in `messages/en.json`, `id.json` and `vi.json` in the same commit.

**Commits**
- Conventional Commits, with scopes `posts`, `brand` and `docs`. Stage files by path.
- Author `SiegfriedBz <siegfried.bozza@protonmail.com>`.
- Each message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

**Model calls**
- None before Task 8. Those only with the maintainer's go-ahead, and never on a pilot day.

## Review Focus

1. **The model writes its own 🛵 or 😊, or puts 😊 mid-answer.** The caption still has exactly one 🛵 opening the answer and one 😊 ending it. When the counts already match, there is no emoji record. Test in Task 5.
2. **A question with a flower before its "?", or with two flowers.** Exactly one flower remains, at the question's end. Test in Task 5.
3. **Hours that close at midnight**, written `24:00`, `00:00`, `23:59` or `midnight`, or with seconds, all give `… - 00h00 every day`. Test in Task 1.
4. **An owner who types the 📍 into the field (`📍 Da Nang`), or only spaces.** Posts show one 📍, and spaces fall back to code's line. Tests in Tasks 3 and 4.
5. **A caption update of a post saved before this spec** (a fact in its set-up, three paragraphs, two flowers). No fact is sent, and the new caption has the five parts. Tests in Tasks 5 and 6.

---

### Task 1: The 🕑 line from the opening hours

**Files:**
- Modify: `lib/posts/hours.ts` (add `hoursLine` after `hoursInWords`; header comment)
- Create: `docs/specs/posts/clear-structure/journal.md`
- Test: `tests/unit/posts-hours.test.ts`

**Interfaces:**
- Produces: `hoursLine(hours: string): string | null` (without the 🕑).

- [ ] **Step 1: Write the journal's head** from `docs/templates/journal.md`: `# Clear structure: journal`, `## Calls made along the way`, `## RED`, `## GREEN`. Under the calls, note:
  - the builder check (nothing important left; four edge cases settled in the spec as developer's calls);
  - this plan's calls: 23:59 shows as `00h00`; a stop that ends the free-travel highlight goes; in `posts-21`, "the app puts 🛵 before the answer" (the spec's "second paragraph" is the third on an offer post); a test profile, `spaProfile()`, for every other business's rules.

- [ ] **Step 2: Write the failing tests**

```ts
describe('hoursLine', () => {
  it.each([
    ['08:30-23:00 daily', '08h30 - 23h00 every day'], // Sen
    ['Mo-Su 08:30-23:00', '08h30 - 23h00 every day'], // Svarga
    ['Every day, 9am to 10pm', '09h00 - 22h00 every day'],
    ['Mo-Fr 09:00-22:00; Sa-Su 09:00-22:00', '09h00 - 22h00 every day'],
    ['Mo-Su 08:30:00-23:00:00', '08h30 - 23h00 every day'],
    ['Mo-Su 10:00-24:00', '10h00 - 00h00 every day'],
    ['Mo-Su 10:00-00:00', '10h00 - 00h00 every day'],
    ['Mo-Su 10:00-23:59', '10h00 - 00h00 every day'],
    ['Every day, 9am to midnight', '09h00 - 00h00 every day'],
    ['Mo-Su 00:00-24:00', 'Open 24 hours, every day'],
    ['Mo-Fr 09:00-22:00; Sa-Su 10:00-22:00', 'Open every day until 10 pm'],
  ])('%s → %s', (hours, line) => {
    expect(hoursLine(hours)).toBe(line);
  });

  it.each([
    'Mo-Fr 09:00-21:00',
    'Mo-Fr 09:00-22:00; Sa-Su 10:00-23:00',
    'Mon-Sat 9am-10pm, Sun off',
    'By appointment',
    '',
  ])('%s gives no line', (hours) => {
    expect(hoursLine(hours)).toBeNull();
  });
});
```

- [ ] **Step 3: Run it to make sure it fails.** Run `pnpm vitest run tests/unit/posts-hours.test.ts`. Expected: FAIL (`hoursLine` is not exported). Copy the summary line into the journal under RED.

- [ ] **Step 4: Implement `hoursLine` in `lib/posts/hours.ts`.**
  - Reuse `RANGE`, `minutesOf`, `daysIn` and `DAY`.
  - Return `null` when there is no range, when a time is unreadable, or when the days cover fewer than 7.
  - When every range is round the clock (open `0`, close `0`, `DAY` or `DAY - 1`), return `'Open 24 hours, every day'`.
  - When every range gives the same `${clock(open)} - ${clock(close)}`, return it with ` every day`.
  - Otherwise return `hoursInWords(hours)`.
  - `clock(minutes)` writes `HHhMM` from `minutes % DAY`, with `DAY - 1` shown as `00h00`.

- [ ] **Step 5: Run it to make sure it passes.** Run `pnpm vitest run tests/unit/posts-hours.test.ts`. Expected: PASS. Copy the summary line under GREEN.

- [ ] **Step 6: Commit.** Stage `lib/posts/hours.ts`, `tests/unit/posts-hours.test.ts` and `docs/specs/posts/clear-structure/journal.md`. Commit as `feat(posts): the opening hours as the 🕑 line (roadmap 2.26)`.

### Task 2: The website read writes the 📍 line

**Files:**
- Modify: `lib/brand/profile.ts`
  - `location` gets `pinLine: sourced(text).nullable()`.
  - `modelProfileSchema.location` gets `pinLine: looseSourced`.
  - `LIMITS` gets `pinLineWords: 14`.
  - `schemaVersion: z.literal(5)`.
  - `upgradeProfile` turns v4 into v5.
- Modify: `lib/brand/checks.ts`
  - `mergeAndCheck`'s `location.pinLine`.
  - `finalise` writes `schemaVersion: 5` and `pinLine: loc.pinLine ?? null`.
- Modify: `lib/brand/prompt.ts` (`BRAND_PROMPT_VERSION = 'brand-11'`; the field note after `location.serviceArea`)
- Modify: `lib/posts/input.ts` (`PostsModelInput`'s location: `Omit<Profile['location'], 'address' | 'pinLine'>`)
- Modify: `scripts/eval-brand.ts` (print `pin=${p.location.pinLine?.value}` beside the town)
- Modify: `tests/unit/helpers/brand.ts` (`schemaVersion: 5`, `pinLine: null` in both profiles), and the `schemaVersion: 4` literals in `tests/unit/brand-checks.test.ts`, `brand-home.test.tsx` and `brand-store.test.ts`
- Test: `tests/unit/brand-profile.test.ts`, `brand-checks.test.ts`, `brand-prompt.test.ts`, `posts-input.test.ts`

**Interfaces:**
- Produces: `Profile['location']['pinLine']: { value: string; source: string } | null`; `LIMITS.pinLineWords`; `BRAND_PROMPT_VERSION === 'brand-11'`.

- [ ] **Step 1: Write the failing tests**

```ts
// brand-profile.test.ts
test('a version-4 profile reads as version 5, with no 📍 line', () => {
  const { pinLine: _, ...location } = senProfile().location;
  const v4 = { ...senProfile(), schemaVersion: 4, location };
  expect(profileSchema.parse(upgradeProfile(v4))).toEqual(senProfile());
});

// brand-checks.test.ts
test('the 📍 line: from a page, its emoji gone, at most 14 words', () => {
  const pin = (value: string, source = HOME) =>
    run({ location: { pinLine: { value, source } } }).profile.location?.pinLine;
  expect(pin('📍 Da Nang & Hoi An. Free travel to our core area 😊')).toEqual({
    value: 'Da Nang & Hoi An. Free travel to our core area',
    source: HOME,
  });
  const fifteen = 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen';
  expect(pin(fifteen)?.value.split(' ')).toHaveLength(14);
  expect(pin('Da Nang', 'https://elsewhere.com/')).toBeNull();
  expect(pin('📍')).toBeNull();
});

// brand-prompt.test.ts
test('brand-11 asks for the 📍 line, with a made-up example', () => {
  expect(BRAND_PROMPT_VERSION).toBe('brand-11');
  const note = brandPrompt().split('\n').find((l) => l.startsWith('- location.pinLine:')) ?? '';
  expect(note).toContain('"Lisbon & Cascais. Free travel in central Lisbon"');
  expect(note).toContain('At most 14 words');
  expect(note).not.toMatch(/Da Nang|Hoi An|Canggu|Pererenan|Seminyak|Kerobokan/);
});

// posts-input.test.ts
it("the 📍 line never reaches the posts' AI or their hash", () => {
  const profile = svargaProfile();
  const pinned = {
    ...profile,
    location: { ...profile.location, pinLine: { value: 'Canggu & Seminyak', source: 'owner' } },
  };
  expect(postsModelInput(pinned)).toEqual(postsModelInput(profile));
  expect(profileHash(pinned)).toBe(profileHash(profile));
});
```

- [ ] **Step 2: Run them to make sure they fail.** Run `pnpm vitest run tests/unit/brand-profile.test.ts tests/unit/brand-checks.test.ts tests/unit/brand-prompt.test.ts tests/unit/posts-input.test.ts`. Expected: FAIL on the first three (version, `pinLine` not checked, `brand-10`). Copy the summary line under RED.

- [ ] **Step 3: Implement.**
  - The schema and the upgrade, as listed under Files.
  - In `mergeAndCheck`: `pinLine: pinLineOf(checked('location.pinLine', mLoc.pinLine))`.
    - `pinLineOf` removes `\p{Extended_Pictographic}`, `\p{Regional_Indicator}`, U+20E3, U+FE0F and U+200D, collapses spaces and keeps the first `LIMITS.pinLineWords` words.
    - It returns `null` when nothing is left.
    - Code's JSON-LD has no such fact: the model's alone.
  - The prompt's field note, verbatim, right after the `location.serviceArea` note:

```
- location.pinLine: for businesses that come to the client, the line their posts show after 📍. Name the places a tourist would name: the city, when the areas the business goes to are parts of one city (never its districts); each town or village, when they are separate ones; then any other town the site says the business goes to, even on request or for a fee. Join them with commas and "&". Then, when the site gives free travel, one short sentence on where travel is free, never wider than the site says, without listing the places again. At most 14 words, with the URL of its page, for example "Lisbon & Cascais. Free travel in central Lisbon". Leave it empty for a business that doesn't come to the client.
```

- [ ] **Step 4: Run the whole suite.** Run `pnpm test`. Expected: PASS, the brand replays included (older recordings have no `pinLine`; `mergeAndCheck` reads a partial model answer). Then run `pnpm typecheck`; expected: no error. Copy the summary line under GREEN.

- [ ] **Step 5: Commit.** Stage the files listed above. Commit as `feat(brand): the website read writes the 📍 line, profile version 5 (roadmap 2.26)`.

### Task 3: "Your business" shows and edits the 📍 line

**Files:**
- Modify: `lib/brand/edit.ts` (`PlaceValues.pinLine`; the place values; `applySection`'s place branch: `pinLine: field(location.pinLine, v.pinLine)`)
- Modify: `components/brand/panel.tsx` (a `SourcedField` for `pinLine` right after `serviceArea`)
- Modify: `components/brand/section-sheet.tsx` (place keys `['town', 'area', 'address', 'serviceArea', 'pinLine', 'hours']`)
- Modify: `messages/en.json`, `id.json`, `vi.json` (`brand.panel.fields.pinLine`, right after `serviceArea`)
- Test: `tests/unit/brand-edit.test.ts`, `brand-panel.test.tsx`, `brand-section-sheet.test.tsx`, `brand-missing.test.ts`

**Interfaces:**
- Consumes: `Profile['location']['pinLine']` (Task 2).
- Produces: `PlaceValues.pinLine: string`.

- [ ] **Step 1: Write the failing tests**

```ts
// brand-edit.test.ts
test("the owner's 📍 line is kept as typed, with no cut", () => {
  const typed =
    'Canggu, Pererenan, Seminyak, Kerobokan & Uluwatu on request. Free travel in Canggu and Pererenan only';
  expect(ok(place(svargaProfile(), { pinLine: typed })).location.pinLine).toEqual({
    value: typed,
    source: 'owner',
  });
  expect(ok(place(svargaProfile(), { pinLine: '   ' })).location.pinLine).toBeNull();
});

// brand-missing.test.ts
test('an empty 📍 line is never asked for', () => {
  expect(missingFields(svargaProfile()).map((m) => m.field)).not.toContain('pinLine');
});
```

  - `brand-panel.test.tsx`, with the file's own render helper: a profile whose `pinLine` is `Canggu & Seminyak. Free travel in Canggu`. The place section's labels read, in order: Town, Area, Address, Where you go, `📍 line on your posts`, Opening hours. The value shows under its label.
  - `brand-section-sheet.test.tsx`: the place form has a textbox labelled `📍 line on your posts` holding the profile's line. Typing `Canggu & Pererenan` and saving passes a profile whose `location.pinLine` is `{ value: 'Canggu & Pererenan', source: 'owner' }`.

- [ ] **Step 2: Run them to make sure they fail.** Run `pnpm vitest run tests/unit/brand-edit.test.ts tests/unit/brand-panel.test.tsx tests/unit/brand-section-sheet.test.tsx tests/unit/brand-missing.test.ts`. Expected: FAIL (no `pinLine` value, label or field). Copy the summary line under RED.

- [ ] **Step 3: Implement** as listed under Files. The labels:
  - en: `"pinLine": "📍 line on your posts"`
  - id: `"pinLine": "Baris 📍 di postingan Anda"`
  - vi: `"pinLine": "Dòng 📍 trên bài đăng của bạn"`

- [ ] **Step 4: Run the whole suite.** Run `pnpm test`. Expected: PASS, including `i18n-messages.test.ts`. Copy the summary line under GREEN.

- [ ] **Step 5: Commit.** Stage the files listed above. Commit as `feat(brand): the 📍 line in Your business (roadmap 2.26)`.

### Task 4: The lines under the caption

**Files:**
- Create: `lib/posts/guests.ts` (`comesToGuests`, moved from `reasons.ts`; `reasons.ts` re-exports it, so `run.ts` and the tests keep their import)
- Create: `lib/posts/lines.ts`
- Modify: `lib/posts/input.ts` (`ctaFor`)
- Modify: `messages/en.json`, `id.json`, `vi.json` (`guide.instagram.copy`)
- Modify: `tests/unit/helpers/brand.ts` (add `spaProfile()`)
- Test: `tests/unit/posts-lines.test.ts` (new)
- Test: `tests/unit/posts-input.test.ts`, `posts-store.test.ts`, `posts-client.test.ts`, `posts-section.test.tsx`, `posts-checks.test.ts`, `posts-fixtures-replay.test.ts`

**Interfaces:**
- Consumes: `hoursLine` (Task 1); `Profile['location']['pinLine']` (Task 2).
- Produces:
  - `comesToGuests(profile: Profile): boolean` in `lib/posts/guests.ts`.
  - `pinLine(profile: Profile): string | null` and `clockLine(profile: Profile): string | null` in `lib/posts/lines.ts`, each with its emoji and a space.
  - `ctaFor(profile, offer?)` keeps its signature.
  - `spaProfile(): Profile`: `svargaProfile()` with `location.serviceArea: null`, a spa that doesn't come to its guests.

`input.ts` must not import `reasons.ts`: `reasons.ts` imports `setup.ts`, which imports `input.ts`. `guests.ts` imports only `emoji.ts`, and `lines.ts` only `hours.ts`.

- [ ] **Step 1: Move today's tests of the 👉 line to `spaProfile()`.** Their subject is the rule every other business keeps:
  - in `posts-input.test.ts`, the `ctaFor`/`postCta` tests;
  - in `posts-store.test.ts`, the `applyCta` tests;
  - in `posts-client.test.ts`, "the saved batch carries the WhatsApp number as saved now";
  - in `posts-section.test.tsx`, the two tests that assert the 👉 line;
  - in `posts-checks.test.ts`, every `svargaProfile()`, `profileWithPrice` included: the whole file tests code's checks as every other business keeps them.

  Run `pnpm test`. Expected: PASS (nothing has changed yet).

- [ ] **Step 2: Write the failing tests**

```ts
// tests/unit/posts-lines.test.ts
const sen = (changes: Partial<Profile> = {}): Profile => {
  const p = svargaProfile();
  return {
    ...p,
    location: { ...p.location, town: { value: 'Da Nang', source: SITE } },
    highlights: [{ value: 'Free travel in our core areas', source: SITE }],
    hours: { value: '08:30-23:00 daily', source: SITE },
    ...changes,
  };
};
const withPin = (value: string) => sen({ location: { ...sen().location, pinLine: { value, source: SITE } } });
const BOOK = '👉 Book Your Wellness on WhatsApp today: +6281234567890';

describe('pinLine', () => {
  it("the read's line, after 📍", () => {
    expect(pinLine(withPin('Da Nang & Hoi An. Free travel to our core area'))).toBe(
      '📍 Da Nang & Hoi An. Free travel to our core area',
    );
  });
  it('a 📍 the owner typed is not written twice', () => {
    expect(pinLine(withPin('📍 Da Nang'))).toBe('📍 Da Nang');
  });
  it('with no line, the town and the first highlight that names free travel', () => {
    expect(pinLine(sen())).toBe('📍 Da Nang. Free travel in our core areas');
  });
  it('a stop that ends the highlight goes', () => {
    const highlights = [{ value: 'Free travel within Canggu, Pererenan, Seminyak, and Kerobokan.', source: SITE }];
    expect(pinLine({ ...svargaProfile(), highlights })).toBe(
      '📍 Canggu. Free travel within Canggu, Pererenan, Seminyak, and Kerobokan',
    );
  });
  it('"free travel" counts only as whole words; the town alone', () => {
    expect(pinLine(sen({ highlights: [{ value: 'Carefree travellers love us', source: SITE }] }))).toBe('📍 Da Nang');
  });
  it('no town, no line', () => {
    expect(pinLine(sen({ location: { ...sen().location, town: null } }))).toBeNull();
  });
});

describe('clockLine', () => {
  it('🕑 and the hours', () => expect(clockLine(sen())).toBe('🕑 08h30 - 23h00 every day'));
  it('hours that skip a day, or none: no line', () => {
    expect(clockLine(sen({ hours: { value: 'Mo-Fr 09:00-21:00', source: SITE } }))).toBeNull();
    expect(clockLine(sen({ hours: null }))).toBeNull();
  });
});

describe('ctaFor, for a business that comes to its guests', () => {
  it('the 📍, 🕑 and 👉 lines, each a paragraph', () => {
    expect(ctaFor(sen())).toBe(
      `📍 Da Nang. Free travel in our core areas\n\n🕑 08h30 - 23h00 every day\n\n${BOOK}`,
    );
  });
  it("the offer's end stays on the line right above 👉", () => {
    expect(ctaFor(sen(), offer)).toBe(
      `📍 Da Nang. Free travel in our core areas\n\n🕑 08h30 - 23h00 every day\n\nOffer ends Tuesday 27 October\n${BOOK}`,
    );
  });
  it('a line with nothing to say is left out, with its blank line', () => {
    expect(ctaFor(sen({ hours: { value: 'Mo-Fr 09:00-21:00', source: SITE } }))).toBe(
      `📍 Da Nang. Free travel in our core areas\n\n${BOOK}`,
    );
  });
  it('no WhatsApp, no lines', () => {
    expect(ctaFor(sen({ contact: { ...sen().contact, whatsapp: null } }))).toBeNull();
  });
  it('any other business keeps the one 👉 line', () => {
    expect(ctaFor(spaProfile())).toBe(BOOK);
    expect(ctaFor(sen({ category: 'bakery' }))).toBe(BOOK);
  });
});
```

  The offer is the one in `posts-input.test.ts`: 10% off, ending Tuesday 27 October.

  In the same file, "the copied text is the caption, the three lines and the hashtags":
  - `postText(post({ caption: 'Stiff back? 🌸\n\n🛵 A therapist comes to you 😊', hashtags: ['danang'] }), ctaFor(sen()) ?? '')`
  - equals `'Stiff back? 🌸\n\n🛵 A therapist comes to you 😊\n\n📍 Da Nang. Free travel in our core areas\n\n🕑 08h30 - 23h00 every day\n\n' + BOOK + '\n\n#danang'`.

  In `posts-section.test.tsx`, with `svargaProfile()` and the file's own render helpers:
  - **"a card shows the 📍, 🕑 and 👉 lines under the caption".** The open suggestion's sheet shows `📍 Canggu 🕑 09h00 - 22h00 every day 👉 Book Your Wellness on WhatsApp today: +6281234567890`, as the test library normalises whitespace.
  - **"a post saved before the lines shows them, and a copied one loses its tick once".** A batch is saved with the bare 👉 line and `copiedAt`. On screen the lines show, and the copied tick is gone.

```ts
// posts-store.test.ts: the spec's "The owner changes the 📍 line"
test('a new 📍 line reaches every post with no model call; a copied one loses "copied"', async () => {
  // Two posts saved with svargaProfile()'s line, post "a" copied (the file's own batch helper).
  const p = svargaProfile();
  const edited = { ...p, location: { ...p.location, pinLine: { value: 'Canggu & Seminyak', source: 'owner' } } };
  const [batch] = await applyCta('svarga', edited);
  expect(batch.posts.every((post) => post.cta.startsWith('📍 Canggu & Seminyak\n\n'))).toBe(true);
  expect(batch.posts.find((post) => post.id === 'a')?.copiedAt).toBeUndefined();
});
```

- [ ] **Step 3: Run them to make sure they fail.** Run `pnpm vitest run tests/unit/posts-lines.test.ts tests/unit/posts-store.test.ts tests/unit/posts-section.test.tsx`. Expected: FAIL (`lib/posts/lines` doesn't exist; the stored and shown lines are the bare 👉 line). Copy the summary line under RED.

- [ ] **Step 4: Implement.**
  - **`pinLine`:**
    - the profile's line, its leading 📍 and spaces removed, after `'📍 '`;
    - else the town, then `'. '` and the first highlight matching `/\bfree travel\b/i` with one ending `.` removed;
    - else the town alone; else `null`.
  - **`clockLine`:** `'🕑 '` + `hoursLine(profile.hours.value)`, or `null`.
  - **`ctaFor`:** today's `last` (`book`, or `Offer ends …\n` + `book`). For `comesToGuests(profile)`, return `[pinLine, clockLine, last].filter(Boolean).join('\n\n')`.
  - **Guide sentences:**
    - en: `Tap <b>{button}</b>. It copies the caption, the lines under it (where you go, your hours and your WhatsApp) and the hashtags, ready to paste.`
    - id: `Ketuk <b>{button}</b>. Ini menyalin keterangan, baris-baris di bawahnya (tempat Anda datang, jam buka, dan WhatsApp Anda), dan tagar, siap ditempel.`
    - vi: `Chạm <b>{button}</b>. Nút này sao chép chú thích, các dòng bên dưới (nơi bạn phục vụ, giờ mở cửa và WhatsApp của bạn) và hashtag, sẵn sàng để dán.`
  - **`posts-fixtures-replay.test.ts`** (Sen and Svarga come to their guests):
    - "recorded post plans" expects `/^📍 .+\n\n(🕑 .+\n\n)?👉 Book Your Wellness on WhatsApp today: /` when `comesToGuests(profile)`, else today's `/^👉 …/`;
    - the offer check expects the cta to contain `\n\nOffer ends ${result.offer.lastDay}\n👉 Book Your Wellness on WhatsApp today: `.

- [ ] **Step 5: Run the whole suite.** Run `pnpm test`, then `pnpm typecheck`. Expected: PASS and no error. Copy the summary line under GREEN.

- [ ] **Step 6: Commit.** Stage the files listed above. Commit as `feat(posts): the 📍 and 🕑 lines above the WhatsApp line (roadmap 2.26)`.

### Task 5: The question, 🛵 the answer 😊

**Files:**
- Create: `lib/posts/clear-structure.ts`
- Modify: `lib/posts/checks.ts` (`checkedWords` branches on `comesToGuests`; new private `clearCaption` next to `shortCaption`)
- Modify: `lib/posts/emoji.ts` (export `isFlower`; `stripEmojis` also returns `removed: string[]`, the graphemes it took out)
- Modify: `lib/posts/paragraphs.ts` (export `onlyQuestion`)
- Test: `tests/unit/posts-clear-structure.test.ts` (new); `tests/unit/posts-emoji.test.ts` (its three `toEqual` on `stripEmojis` gain `removed`); `tests/unit/posts-fixtures-replay.test.ts`

**Interfaces:**
- Consumes: `comesToGuests` (Task 4).
- Produces, in `lib/posts/clear-structure.ts`:
  - `SCOOTER = '🛵'` and `SMILE = '😊'`.
  - `questionAfterLine(caption: string): string`: on a post that carries the offer, the first sentence after the offer line, when it ends in "?", goes alone on its line.
  - `type Parts = { line?: string; question?: string; answer?: string; rest: string[] }`.
  - `partsOf(caption: string, lined: boolean): Parts`.
  - `placeEmojis(parts: Parts): { caption: string; added: string[]; removed: string[] }`.
  - `emojiFixes(removed: readonly string[], added: readonly string[]): string[]`: an emoji in both cancels out. The result is the `added …` entries in order, then the `removed …` ones.

`partsOf` and `placeEmojis` decide what the tests show only in part:

```ts
export function partsOf(caption: string, lined: boolean): Parts {
  const all = paragraphsOf(caption);
  if (!lined) return { question: all[0], answer: all[1], rest: all.slice(2) };
  const [line, ...after] = all;
  return after[0] !== undefined && onlyQuestion(after[0])
    ? { line, question: after[0], answer: after[1], rest: after.slice(2) }
    : { line, answer: after[0], rest: after.slice(1) };
}
// placeEmojis, part by part:
// - the line and the question end on one flower: their last grapheme when it is one
//   (the model's), else 🌸 (added). Every other flower in them goes (removed), and
//   `tidy` cleans up, with one space before the flower.
// - the answer loses every flower (removed), then reads `🛵 ${answer} 😊` (both added).
// The parts are joined with '\n\n'.
```

In `checkedWords`, for `comesToGuests(profile)` only, the steps are:

1. `stripEmojis(priced.text, Number.POSITIVE_INFINITY)`, with no record yet. `offerStory` reads the flower after the line in this text, as today.
2. `clearCaption(caption, id, offered.line !== null, stripped.removed)`:
   1. `questionAfterLine` on a post with its line, otherwise `hookOnItsLine`.
   2. `partsOf`: each paragraph in `rest` is recorded as dropped, in today's wording.
   3. `cutCaption` on the line, question and answer.
   4. `placeEmojis(partsOf(cut, lined))`.
   5. One record per caption: `${id}: caption ${emojiFixes([...stripped, ...removed], added).join(', ')}`, when that list isn't empty.
3. `dropStopsBeforeEmoji`, as today.

Every other business keeps `spaCaption` and `shortCaption`.

- [ ] **Step 1: Write the failing tests** in `tests/unit/posts-clear-structure.test.ts`.

  Setup, all through `checkPost` with `svargaProfile()`:
  - `raw(caption, extra)` builds a model post: type `moment`, scene `treatment`, story text `Just landed? We come to you 🌸`.
  - `emoji(dropped)` filters `field === 'emoji'`.

  The tests:

  | Test | Model caption | Expected |
  |---|---|---|
  | the five parts | `Stiff back from your flight to Da Nang? 🌸\n\nA therapist comes to your hotel room. Lie on your bed and just relax.` | caption `Stiff back from your flight to Da Nang? 🌸\n\n🛵 A therapist comes to your hotel room. Lie on your bed and just relax 😊`; `emoji(dropped)` is `[{ field: 'emoji', reason: 'post-1: caption added 🛵, added 😊' }]` |
  | code puts the emojis in place, in one record (spec scenario) | `Stiff back from your flight to Da Nang?\n\nA therapist comes to your hotel room. Lie on your bed and just relax. 🌺` | caption as above; `emoji(dropped)` is `[{ field: 'emoji', reason: 'post-1: caption added 🌸, added 🛵, added 😊, removed 🌺' }]` |
  | a fact paragraph written out of habit goes | `Stiff back after your flight? 🌸\n\nA therapist comes to your room. You sleep well.\n\nFree travel in our core areas 🌺` | two paragraphs; dropped holds `{ field: 'caption', reason: 'post-1: paragraph dropped "Free travel in our core areas 🌺"' }` |
  | the model's own 🛵 and 😊 are never doubled (Review Focus 1) | `Stiff back after your flight? 🌸 🛵\n\nA therapist comes to your room 😊 tonight. You sleep well.` | `Stiff back after your flight? 🌸\n\n🛵 A therapist comes to your room tonight. You sleep well 😊`; `emoji(dropped)` is `[]` |
  | one flower ends the question (Review Focus 2) | `Tired legs 🌼 after the Marble Mountains? 🌺\n\nA therapist comes to your villa. Your legs feel light.` | first line `Tired legs after the Marble Mountains? 🌺`; the caption holds one flower |
  | a mark that ends the answer stays | answer ends `You sleep well!` | caption ends `You sleep well! 😊` |
  | with no answer left, no 🛵 or 😊 | `Stiff back? 🌸\n\nOnly IDR 250k for 60 min.` | caption `Stiff back? 🌸` |
  | an offer post: its line, its question alone, the answer | type `offer`, context `{ offer, carries: true }` (10% off Balinese massage, until Tuesday 27 October), set-up `setupAt('day', { treatment: 'Balinese massage' })` (without it no treatment gives the offer line); caption `Tired legs after climbing the Marble Mountains today? A therapist comes to your Non Nuoc villa. Your legs feel light for the rest of the afternoon.` | `10% off our 90-minute Balinese massage, until Tuesday 27 October 🌸\n\nTired legs after climbing the Marble Mountains today? 🌸\n\n🛵 A therapist comes to your Non Nuoc villa. Your legs feel light for the rest of the afternoon 😊` |
  | an offer post with no question: the paragraph after its line is the answer | the same context and set-up, caption `A therapist comes to your villa. Your legs feel light.` | `10% off our 90-minute Balinese massage, until Tuesday 27 October 🌸\n\n🛵 A therapist comes to your villa. Your legs feel light 😊` |
  | a caption update of an old post gets the five parts (Review Focus 5) | `checkRewrite` on `post({ id: 'a', caption: 'Q? 🌸\n\nA. B.\n\nFact 🌺', setup: setupAt('night', { fact: 'Fact' }) })`, answer caption `Stiff back after your flight? 🌸\n\nA therapist comes to your room. You sleep well.\n\nOpen until 11 pm 🌺` | `Stiff back after your flight? 🌸\n\n🛵 A therapist comes to your room. You sleep well 😊` |
  | any other business keeps three paragraphs and two flowers | `checkPost(raw('Stiff back after your flight? 🌸\n\nA therapist comes to your room. You sleep well.\n\nFree travel in our core areas'), spaProfile(), 'post-1')` | caption ends `Free travel in our core areas 🌸` and holds no 🛵 |

  The table's offer object: `{ kind: 'discount', percent: 10, treatments: ['Balinese massage'], until: '2026-10-27', lastDay: 'Tuesday 27 October' }`.

  Also unit-test `emojiFixes`:
  - `emojiFixes(['🛵', '😊'], ['🛵', '😊'])` gives `[]`.
  - `emojiFixes(['🌺'], ['🌸', '🛵', '😊'])` gives `['added 🌸', 'added 🛵', 'added 😊', 'removed 🌺']`.

- [ ] **Step 2: Run them to make sure they fail.** Run `pnpm vitest run tests/unit/posts-clear-structure.test.ts`. Expected: FAIL (no module; today's three-paragraph captions). Copy the summary line under RED.

- [ ] **Step 3: Implement** as above.

- [ ] **Step 4: Update the replays.** In `posts-fixtures-replay.test.ts`, "recorded story texts and flowers" (all four cases come to their guests) now expects, for each post:
  - the last paragraph starts with `🛵 ` and ends with ` 😊`;
  - the caption's other emojis, sorted, are `['😊', '🛵']`;
  - `flowers(post.caption)` is 2 on a post that carries the offer, else 1;
  - `paragraphsOf(post.caption).length` is 3 on a post that carries the offer, else 2.

  Its other checks stay, and so does the "no question after the offer line" check.

- [ ] **Step 5: Run the whole suite.** Run `pnpm test`, then `pnpm typecheck`. Expected: PASS and no error. Copy the summary line under GREEN.

- [ ] **Step 6: Commit.** Stage the files listed above. Commit as `feat(posts): the question, 🛵 the answer 😊, for spas that come to their guests (roadmap 2.26)`.

### Task 6: No fact dealt

**Files:**
- Modify: `lib/posts/reasons.ts`
  - `dealReasonSetups` no longer calls `dealFacts`.
  - `withSetup(post, reason)` still strips a saved `fact`, `question` and `hook`.
  - `withReasons(posts, random)` and `newTextsPost(post, other, random)` lose their `profile` parameter.
- Modify: `lib/posts/run.ts` (the two calls)
- Modify: `lib/posts/facts.ts`
  - Keep `TURNS_AWAY`, `turnsAway` and `postsPromptInput`.
  - Remove `factsOf`, `onlySaysWhere`, `WHERE`, `hoursFact`, `factsFor`, `pickFact`, `dealFacts`, `newFact` and `keptFact`, after `grep` shows no other user.
  - Header comment: the highlights that turn a request away.
- Modify: `lib/posts/hours.ts` (`hoursInWords`' comment: the 🕑 line's words, no longer a fact)
- Test: `tests/unit/posts-reasons.test.ts`, `posts-facts.test.ts`, `posts-run.test.ts`

`Setup.fact` stays in `setupSchema`: saved posts hold one.

**Interfaces:**
- Produces: `withReasons(posts: Post[], random: () => number): Post[]`; `newTextsPost(post: Post, other: Post | undefined, random: () => number): Post`.

- [ ] **Step 1: Write the failing tests.**
  - `posts-reasons.test.ts`, "set-ups carry no fact": `dealReasonSetups(svargaProfile(), undefined, seededRandom('facts')).every((s) => s.fact === undefined)` is true. Same with an offer.
  - "a caption update sends no saved fact" (Review Focus 5): `withReasons([post({ setup: setupAt('night', { fact: 'Free travel in our core areas' }) })], seededRandom('x'))[0].setup?.fact` is undefined, and its `reason` stays `stayIn`.
  - "new texts take no fact": `newTextsPost(post({ setup: setupAt('day', { fact: 'x' }) }), undefined, seededRandom('x')).setup?.fact` is undefined.
  - `posts-run.test.ts`, with `svargaProfile()`: the plan's user text holds no `### Facts`; a caption update's and new texts' user texts hold no `"fact"`.
  - In `posts-facts.test.ts`, the tests of the removed functions go; the `turnsAway` and `postsPromptInput` tests stay.

- [ ] **Step 2: Run them to make sure they fail.** Run `pnpm vitest run tests/unit/posts-reasons.test.ts tests/unit/posts-run.test.ts`. Expected: FAIL (facts dealt and sent). Copy the summary line under RED.

- [ ] **Step 3: Implement** as listed under Files. `### Facts` and the `fact` fields leave the user texts by themselves: `planUserText`, `rewriteUserText` and `newTextsUserText` write them only from a set-up's `fact`.

- [ ] **Step 4: Run the whole suite.** Run `pnpm test`, then `pnpm typecheck`. Expected: PASS and no error; the posts-20 replays still pass. Copy the summary line under GREEN.

- [ ] **Step 5: Commit.** Stage the files listed above. Commit as `feat(posts): no fact dealt to spas that come to their guests (roadmap 2.26)`.

### Task 7: The `posts-21` prompt

**Files:**
- Modify: `lib/posts/reasons-prompt.ts`
- Modify: `lib/posts/prompt.ts` (`offerRules(spa, questionAlone = false)` and `rewriteOfferRules(spa, questionAlone = false)`; `posts-19` calls them without the flag, so its text stays byte for byte)
- Modify: `lib/posts/samples.ts`
- Test: `tests/unit/posts-reasons-prompt.test.ts`, `posts-samples.test.ts`, and `posts-reason-records.test.ts` if it uses a removed phrase

**Interfaces:**
- Produces: `REASONS_PROMPT_VERSION === 'posts-21'`; `captionRules(spa, withOffer, lightFrom, shows)` (its `factFrom` goes).

The changes, verbatim, in `captionRules`:
- `- Three paragraphs, with a blank line between them: never more.` becomes `- Two paragraphs, with a blank line between them: never more.${withOffer ? ' A post that carries the special offer has three: its offer line, its question, its answer.' : ''} The app puts 🛵 before the answer and 😊 after it, and adds its 📍, 🕑 and WhatsApp lines after the caption: write none of them.`
- The first line's offer clause `…; its question opens the second paragraph.` becomes `…; its question follows, alone on its line.`
- `- The second paragraph answers it:` becomes `- The paragraph after the question answers it:`. Its offer clause (`On a post that carries the special offer, the second paragraph opens on its question, then answers it.`) goes.
- The line `- The third paragraph is the post's fact, …` goes.
- `${emojiRule(spa)}` becomes `Emoji: one flower, from 🌸 🌺 🌼 🌷 🪷, right after the question${withOffer ? ' (on a post that carries the special offer, one right after its offer line too)' : ''}, and exactly 1 in the story text, at its end. No other emoji.`
- `… before the app's WhatsApp line.` becomes `… before the app's lines.`
- `- Facts only from the profile and the post's fact:` becomes `- Facts only from the profile:`.
- A new line after it: `- Never the opening hours or the free travel: the app's lines give them.`

Elsewhere:
- The plan prompt calls `offerRules(spa, true)`; the caption update and new texts call `rewriteOfferRules(spa, true)`.
- With the flag, the offer rules read `…alone on its first line; then its question, alone on its line; then the answer.` (plan) and `…alone on its first line, then its question, alone on its line, then the answer, and its story text is that line…` (rewrite), in place of the "opens the second paragraph" wording.
- In `reasonsNewTextsPrompt`:
  - `Its "fact" is new: use it. ` goes.
  - `Never the fact, the opening or the ending of the post under "### Other post"` becomes `Never the opening or the ending of the post under "### Other post"`.
- In `samples.ts`:
  - Each caption loses its third paragraph and the flower that ended it, keeping its question with its flower and its answer (text in the spec's samples, minus the fact).
  - `SAMPLE_FACTS` and the `Maré's facts: …` paragraph go.
  - `the three paragraphs` becomes `the two paragraphs`.
  - `SAMPLE_PHRASES` loses `within the hour`, `no payment until` and `until midnight`.
  - The story texts stay.

- [ ] **Step 1: Write the failing tests.**
  - `posts-reasons-prompt.test.ts`:
    - `REASONS_PROMPT_VERSION` is `'posts-21'`.
    - `reasonsPlanPrompt(true, true, [])` contains each new sentence above, verbatim, and `then its question, alone on its line; then the answer`.
    - It contains none of `Three paragraphs`, `The third paragraph`, `### Facts`, `the post's fact`, `exactly 2 in the caption`, `Maré's facts`, `opens the second paragraph`.
    - `reasonsNewTextsPrompt(false, true, [])` lacks `Its "fact" is new` and contains `Never the opening or the ending of the post under "### Other post"`.
    - `planPrompt(true, true)` (posts-19) still contains `its question opens the second paragraph`.
  - `posts-samples.test.ts`:
    - every `SAMPLES` caption has 2 paragraphs and 1 flower;
    - `samplesText()` contains `the two paragraphs` and not `Maré's facts`;
    - `SAMPLE_PHRASES` contains none of the three removed phrases.

- [ ] **Step 2: Run them to make sure they fail.** Run `pnpm vitest run tests/unit/posts-reasons-prompt.test.ts tests/unit/posts-samples.test.ts`. Expected: FAIL (`posts-20`'s text). Copy the summary line under RED.

- [ ] **Step 3: Implement** as listed above, and update the version comment (`posts-21`, docs/specs/posts/clear-structure).

- [ ] **Step 4: Run the whole suite.** Run `pnpm test`. Expected: PASS; the posts-19 prompt tests are unchanged. Copy the summary line under GREEN.

- [ ] **Step 5: Commit.** Stage the files listed above. Commit as `feat(posts): posts-21, two paragraphs and no fact (roadmap 2.26)`.

### Task 8: The recordings

**Files:**
- Modify: `tests/fixtures/sites/sen/recording.json`, `svarga/recording.json` (brand-11)
- Modify: `tests/fixtures/sites/{sen,svarga}/posts.json`, `posts-offer.json`, `new-texts.json` (posts-21)
- Test: `tests/unit/brand-fixtures-replay.test.ts`, `tests/unit/posts-fixtures-replay.test.ts`

**The cost:** 2 + 6 Flash-Lite requests from the app's daily pool.

- [ ] **Step 1: Ask the maintainer's go-ahead**, naming those 8 requests, and check it isn't a pilot day. The worktree has no `.env.local`: give them the command that copies only the key's line from their main checkout, `grep '^GOOGLE_GENERATIVE_AI_API_KEY=' <main checkout>/.env.local >> .env.local`, for them to run.

- [ ] **Step 2: Record the reads.** Run `pnpm eval:brand sen svarga --record`. Expected:
  - Sen's `pin=` names Da Nang and Hoi An.
  - Svarga's names Canggu, Pererenan, Seminyak and Kerobokan.
  - Both are at most 14 words.

  A 503 or a cut stream is Google under load: retry later and leave the prompt alone.

- [ ] **Step 3: Pin the reads with a test.** In `brand-fixtures-replay.test.ts`, add `'%s: the 📍 line names its places'`:
  - Sen's `profile.location.pinLine?.value` contains `Da Nang` and `Hoi An`.
  - Svarga's contains all four of its areas.
  - Each has at most 14 words and its source in `pagesRead`.

  Run `pnpm vitest run tests/unit/brand-fixtures-replay.test.ts`; expected: PASS.

- [ ] **Step 4: Record the posts.** Run `pnpm eval:posts sen svarga --record`, then `pnpm eval:posts sen svarga --offer --record`, then `pnpm eval:posts sen svarga --new-texts --record`.

- [ ] **Step 5: Update the posts replays.**
  - In `posts-fixtures-replay.test.ts`, "recorded reasons to book" expects `recording.promptVersion` to be `'posts-21'`.
  - Its `setup?.fact` check becomes `expect(post.setup?.fact).toBeUndefined()`.
  - "recorded new texts" gets the five-part checks of Task 5 for the new post.

  Run `pnpm test`; expected: PASS.

- [ ] **Step 6: Read the printouts with the maintainer**, all six posts and two new texts, as the owner copies them (caption, lines, hashtags). For each, record in the journal:
  - whether the five parts are in their order;
  - whether they would post it as it is;
  - whether the "Fix first" faults of `posts-20` remain (out of scope; noted only).

- [ ] **Step 7: Commit.** Stage the recordings and the two tests. Commit as `test(posts): brand-11 and posts-21 recordings for Sen and Svarga (roadmap 2.26)`.

### Task 9: Finish the branch

**Files:**
- Modify: `docs/roadmap.md` (2.26 → `done`)
- Modify: `docs/specs/posts/clear-structure/journal.md`

- [ ] **Step 1: Run every check.** Run `pnpm check`. Expected: every check passes.

- [ ] **Step 2: Run the phone tests.** Run `pnpm test:e2e` on a free port through a scratch Playwright config, since ports 3000 and 3101 are taken by other projects. Expected: every test passes.

- [ ] **Step 3: Finish the docs.** Set roadmap 2.26 to `done`, and complete the journal: every RED and GREEN line, every call made.

- [ ] **Step 4: Commit** as `docs(posts): clear structure journal, roadmap 2.26 done`.

- [ ] **Step 5: Push and hand over.** Push the branch to `origin` over SSH. Give the maintainer the PR to open on github.com, to `develop`: its title and its full body, ending with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`.
