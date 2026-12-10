# Christmas code Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans, inline (AGENTS.md: subagents only for independent tasks). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A Christmas offer gets a last day picked in its sheet, and each of its posts carries code's line "🎁 Code XMAS-1214, valid until Monday 14 December" under its offer line, the code in its one-line story text, and Christmas named only in the offer line.

**Architecture:** An offer with an occasion gets `until` and `lastDay` back; its code is built from them (`XMAS-` + month and day). Code writes the code line into the caption as its last step, as it does the 🎄, and `paragraphsOf` keeps a line that opens on 🎁 with the paragraph before it, so every reader of a caption (roadmap 2.28's question and body-part reading among them) still finds the question where it is today. The Christmas rules the model reads live in `lib/posts/occasions.ts` and change there. No new request.

**Tech Stack:** Next.js App Router, TypeScript, zod, next-intl, Vitest with Testing Library, Biome, pnpm.

**Spec:** `docs/specs/posts/christmas-code/spec.md`. It builds on `docs/specs/posts/christmas-offer/spec.md` (2.27) and on `docs/specs/posts/text-fits-image/spec.md` (2.28), both merged.

## Global Constraints

- Code: `XMAS-` then the last day's month and day, two digits each: `XMAS-1214`, `XMAS-0107`.
- Code line, exactly: `🎁 Code XMAS-1214, valid until Monday 14 December`, on the line right under the offer line, one line break, no blank line.
- Story text, exactly: `🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage 🌷` on one line; over 120 characters it drops the word `Code`; still over, it is left out and recorded.
- The last day is never after 7 January.
- The model never writes Christmas, a code or the last day. No new model request; no image is made.
- Prompt versions: reasons `posts-25`, other businesses `posts-26`. `images-15` stays.
- An offer with an occasion and no `until`, saved by 2.27, still parses (a saved batch keeps loading); the offer record itself is dropped on load.
- Every new visible string goes in `messages/en.json`, `id.json` and `vi.json` in the same commit; `id` says "Anda" and "ketuk", `vi` says "bạn" and "Chạm".
- Commits: Conventional Commits, scope `posts` or `docs`, subject starting with a lower-case word, files staged by path, ending with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- Real model runs only in Task 5, asked first: the two Christmas plans, 2 text requests or a few more.
- `journal.md` next to the spec gets each call made along the way and the RED and GREEN summary lines as Vitest prints them.

## Review Focus

1. The model copies the code line into new texts (it reads the owner's caption, code line included): the caption still holds exactly one code line, under the offer line (Task 2, "a copied code line is not doubled").
2. The owner removes the code line while editing: the caption gets the note for the missing last day, as a dated offer's does today (Task 2, "an edited caption without its code").
3. A caption with its code line is read by 2.28: `questionOf` gives the question, not the code line, and `partFault` reads the same texts as without it (Task 2, "the code line is no paragraph of its own").
4. A Christmas offer saved by 2.27, with no last day: the record is dropped on load, and a saved batch that carries it still parses and shows (Task 1, "an offer saved before the code").
5. The day picker hands a day before today or after 7 January: "Done" stays off, and a chip that would pass 7 January gives 7 January (Tasks 1 and 3).

---

### Task 1: A last day and its code

**Files:**
- Modify: `lib/posts/occasions.ts`, `lib/posts/offer.ts`, `lib/posts/offer-line.ts`, `lib/posts/offer-store.ts`
- Create: `docs/specs/posts/christmas-code/journal.md` from `docs/templates/journal.md`
- Test: `tests/unit/posts-occasions.test.ts`, `tests/unit/posts-offer.test.ts`, `tests/unit/posts-offer-store.test.ts`, `tests/unit/posts-offer-line.test.ts`, `tests/unit/posts-batch.test.ts`

**Interfaces (produces):**
- `occasions.ts`: `OCCASION_INFO.christmas.code = 'XMAS'`; `CODE_EMOJI = '🎁'`; `seasonEnd(occasion: Occasion, today: Date): string` (ISO date of the season's last day on or after today: 7 January of next year from December, of this year in January).
- `offer.ts`:
  - `OfferLength = 'today' | '3days' | '1week' | 'day'`; `OfferAnswers` gains `day?: string` (ISO, read when `length === 'day'`).
  - `offerSchema`: without an occasion `until` is required, as today; with one it is optional (2.27's saved offers), and `lastDay` matches `until` whenever `until` is there.
  - `toOffer(answers, today, occasion?)`: with an occasion, `until` is the chosen day (`offerUntil` for a chip, `answers.day` for `'day'`), capped at `seasonEnd`; null when `answers.day` is missing, before today or after `seasonEnd`. Without an occasion, `'day'` gives null.
- `offer-line.ts`: `offerCode(offer: Offer): string | null` (null without an occasion or without `until`); `codeLine(offer: Offer): string | null`.
- `offer-store.ts`: `answersSchema` takes `'day'` and `day`; `loadOffer` drops a record whose offer has an occasion and no `until`.

- [ ] **Step 1: Write the failing tests**

```ts
// posts-occasions.test.ts
expect(seasonEnd('christmas', new Date(2026, 11, 12))).toBe('2027-01-07');
expect(seasonEnd('christmas', new Date(2027, 0, 5))).toBe('2027-01-07');
// posts-offer.test.ts, describe 'a Christmas offer' (answers: 10%, ['Thai Massage'])
const on = (length, day?) => toOffer({ ...answers, length, ...(day ? { day } : {}) }, new Date(2026, 11, 12), 'christmas');
expect(on('3days')).toEqual({ kind: 'discount', percent: 10, treatments: ['Thai Massage'], occasion: 'christmas', until: '2026-12-14', lastDay: 'Monday 14 December' });
expect(on('day', '2026-12-24')?.until).toBe('2026-12-24');
expect(on('day')).toBeNull();
expect(on('day', '2026-12-11')).toBeNull();          // before today
expect(on('day', '2027-01-08')).toBeNull();          // after the season
expect(toOffer({ ...answers, length: '1week' }, new Date(2027, 0, 5), 'christmas')?.until).toBe('2027-01-07');
expect(toOffer({ ...answers, length: 'day', day: '2026-12-24' }, new Date(2026, 11, 12))).toBeNull(); // the special offer has no day picker
expect(isOver(on('3days')!, new Date(2026, 11, 15))).toBe(true);
// "an offer saved before the code": 2.27's shape still parses
expect(offerSchema.safeParse({ kind: 'discount', percent: 10, treatments: ['Thai Massage'], occasion: 'christmas' }).success).toBe(true);
// posts-offer-line.test.ts
expect(offerCode(on('3days')!)).toBe('XMAS-1214');
expect(offerCode({ ...on('3days')!, until: '2027-01-07', lastDay: 'Thursday 7 January' })).toBe('XMAS-0107');
expect(offerCode(dated)).toBeNull();                 // the special offer has no code
expect(codeLine(on('3days')!)).toBe('🎁 Code XMAS-1214, valid until Monday 14 December');
```

`posts-offer-store.test.ts`: a record with 2.27's end-less Christmas offer loads as null and is deleted; one until 2026-12-14 loads on 14 December and is gone on the 15th. `posts-batch.test.ts`: a batch whose `offer` is 2.27's end-less Christmas offer still parses.

- [ ] **Step 2: Run them and see them fail**: `pnpm vitest run tests/unit/posts-occasions.test.ts tests/unit/posts-offer.test.ts tests/unit/posts-offer-store.test.ts tests/unit/posts-offer-line.test.ts tests/unit/posts-batch.test.ts`. Expected: FAIL. RED line into the journal.
- [ ] **Step 3: Implement** as in Interfaces. The tests of 2.27 that say "has no end date" and "stays until the owner removes it" change to the new behaviour here.
- [ ] **Step 4: Run them and see them pass**, then `pnpm typecheck`. GREEN line into the journal.
- [ ] **Step 5: Commit**: `feat(posts): a Christmas offer has a last day and a code (roadmap 2.29)`.

### Task 2: The code in the posts' words

**Files:**
- Modify: `lib/posts/paragraphs.ts`, `lib/posts/offer-line.ts`, `lib/posts/checks.ts`, `lib/posts/input.ts`, `lib/posts/occasions.ts`, `lib/posts/prompt.ts`, `lib/posts/reasons-prompt.ts`
- Test: `tests/unit/posts-paragraphs.test.ts` (or the file that tests `paragraphsOf`), `tests/unit/posts-offer-line.test.ts`, `tests/unit/posts-clear-structure.test.ts`, `tests/unit/posts-checks.test.ts`, `tests/unit/posts-input.test.ts`, `tests/unit/posts-prompt.test.ts`, `tests/unit/posts-parts.test.ts`, `tests/unit/posts-edit.test.ts`, and each test that pins `posts-24` or `posts-23`

**Interfaces:**
- Consumes: `offerCode`, `codeLine`, `CODE_EMOJI` (Task 1).
- Produces:
  - `paragraphs.ts`: a line that opens on `CODE_EMOJI` joins the paragraph before it, as a letterless line does.
  - `offer-line.ts`: `storyLine(offer, treatment, short = false): string | null`, the story text without its 🎄 and flower: `Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage.` (`short` drops `Code `; free extra: `…: free Foot Massage with a 90-minute Thai Massage.`); `withCodeLine(caption, offer): string` (puts `codeLine` right after the caption's first line, once); `withoutCodeLine(text): string` (drops every line that opens on `CODE_EMOJI`).
  - `checks.ts` `checkedWords`, on a post that carries an offer with a code: `withoutCodeLine` on the raw caption and story text first; the story text is `storyLine`, then its short form when the first would pass 120 characters with the 🎄, else left out with today's record; `withCodeLine` on the shown caption after the 🎄 step, before the flags are read.
  - `checks.ts` `offerFlags`: an occasion offer's last day counts as said when the text holds its code; a text that names the occasion (`christmas` or `xmas`, any case) once the words `Christmas offer` and the code are taken out gets `{ kind: 'offer', text: 'Christmas' }`.
  - `input.ts` `ctaFor`: no "Offer ends" line for an offer with an occasion.
  - `occasions.ts` rules, in this order:
    1. `For: Christmas. The app writes its code and its last day: never write a code, a date or a day of the week.`
    2. `Never name Christmas: not in a question, an answer, a story text or a hashtag. Each question is its post's usual one.`
    3. `The image prompts never name Christmas or a Christmas thing: the app adds its own.`
  - `prompt.ts` `offerText`: no `- Until:` line for an offer with an occasion. Versions `posts-25` (reasons) and `posts-26`.

- [ ] **Step 1: Write the failing tests**

```ts
// the code line is no paragraph of its own
const caption = '🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December\n\nTired legs after the Marble Mountains today? 🌷\n\n🛵 A therapist comes to your room. You rest 😊';
expect(paragraphsOf(caption)).toHaveLength(3);
expect(paragraphsOf(caption)[1]).toBe('Tired legs after the Marble Mountains today? 🌷');
expect(questionOf(post({ offer: true, caption }))).toBe('Tired legs after the Marble Mountains today?');
expect(partFault(post({ offer: true, caption, setup: legsSetup }))).toEqual(partFault(post({ offer: true, caption: withoutCodeLine(caption), setup: legsSetup })));
// offer-line
expect(storyLine(christmas, 'Thai Massage')).toBe('Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage.');
expect(storyLine(christmas, 'Thai Massage', true)).toBe('Christmas offer 🎁 XMAS-1214: 10% off our 90-minute Thai Massage.');
expect(withCodeLine(withCodeLine(shown, christmas), christmas).match(/🎁/gu)).toHaveLength(1);
// clear-structure, through checkPost with the Christmas offer until 2026-12-14
expect(checked.caption).toBe('🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December\n\nTired legs after a day in Ubud? 🌸\n\n🛵 A therapist comes to your villa. Your legs feel light 😊');
expect(checked.storyText).toBe('🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Balinese massage 🌸');
expect(checked.cta).not.toContain('Offer ends');
expect(checked.unchecked).toEqual([]);
// a copied code line is not doubled: the raw caption and story text already hold code's lines
expect(again.caption.match(/🎁/gu)).toHaveLength(1);
// Christmas only at the top
expect(offerNotes('Tired legs this Christmas? 🌸')).toEqual(['Christmas']);
// an edited caption without its code: applyEdit with the code line removed
expect(edited.unchecked).toContainEqual({ kind: 'offer', text: 'Monday 14 December' });
// a long story text loses the word "Code" (free Surf & Sport Recovery Massage with Balinese Lulur Scrub & Massage)
expect(long.storyText).toBe('🎄 Christmas offer 🎁 XMAS-1214: free Surf & Sport Recovery Massage with a 90-minute Balinese Lulur Scrub & Massage 🌸');
// prompt: the block has the three rules and no "- Until:" line
```

- [ ] **Step 2: Run them and see them fail.** RED line into the journal.
- [ ] **Step 3: Implement** as in Interfaces; update the tests that pin the old versions and 2.27's "question names Christmas" rule.
- [ ] **Step 4: Run them and see them pass**, then `pnpm vitest run`. The replay of the recorded Christmas plans may fail here on its old expectations: Task 5 owns that test; note it in the journal and leave only that one red until Task 5 Step 1. GREEN line into the journal.
- [ ] **Step 5: Commit**: `feat(posts): the code line and the one-line story text of a Christmas post (roadmap 2.29)`.

### Task 3: Picking the last day

**Files:**
- Modify: `components/posts/offer-sheet.tsx`, `components/posts/offer-line.tsx`, `components/posts/offer-badge.tsx`, `components/posts/posts-section.tsx` (only if `keepOffer` needs it), `messages/en.json`, `id.json`, `vi.json`
- Test: `tests/unit/posts-offer-sheet.test.tsx`, `tests/unit/posts-offer-view.test.tsx`, `tests/unit/posts-section.test.tsx`

**Behaviour:**
- The Christmas sheet shows "Until when?" with the three chips and a fourth, "Pick a day": a date input (`type="date"`, `min` today, `max` `seasonEnd`), shown when the chip is pressed. The special offer's sheet keeps its three chips.
- Under the choices: `until Mon 14 Dec · code XMAS-1214`.
- The Christmas offer's line: `🎄 10% off · 2 treatments · until Mon 14 Dec`. Its badge says "Offer ended" after its last day, as the special offer's.
- Messages (`posts.offer`): `pickDay` "Pick a day" / "Pilih tanggal" / "Chọn ngày"; `christmas.untilCode` "until {date} · code {code}" / "sampai {date} · kode {code}" / "đến {date} · mã {code}"; `christmas.lineUntil` "🎄 {what} · {count} · until {date}" / "🎄 {what} · {count} · sampai {date}" / "🎄 {what} · {count} · đến {date}".

- [ ] **Step 1: Write the failing tests** (clock at Saturday 12 December 2026, 16:00): the sheet shows "Until when?"; "3 days" shows `until Mon 14 Dec · code XMAS-1214`; "Pick a day" shows a date input with `min="2026-12-12"` and `max="2027-01-07"`, and "Done" is off until a day is picked; picking 2026-12-24 hands back `length: 'day', day: '2026-12-24'`; the special sheet has no "Pick a day". The section: "Done" shows `🎄 10% off · 1 treatment · until Sat 12 Dec`, the plan carries `until: '2026-12-12'` and `occasion: 'christmas'`; opened again on 13 December, the line is gone and the 🎄 button is back. The badge of a Christmas offer until 14 December says "Offer ended" on the 15th.
- [ ] **Step 2: Run them and see them fail.** RED into the journal.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run them and see them pass**, then `pnpm vitest run` (the messages test included). GREEN into the journal.
- [ ] **Step 5: Commit**: `feat(posts): pick a Christmas offer's last day in its sheet (roadmap 2.29)`.

### Task 4: The owner guide, and the note on 2.27's spec

**Files:** the guide's `posts.offerChristmas` message in the three files; `tests/unit/guide.test.tsx`; `docs/specs/posts/christmas-offer/spec.md` (one "Changed by" line under "## Behaviour", as `posts/special-offer` has for `posts/two-suggestions`).

- en: `From 1 December to 7 January, <b>{button}</b> sets a Christmas offer the same way. Pick its last day: each post then shows a code, like XMAS-1214, that guests give you when they book. After that day, the code is no longer good.`
- id: `Dari 1 Desember sampai 7 Januari, <b>{button}</b> membuat promo Natal dengan cara yang sama. Pilih hari terakhirnya: setiap postingan lalu menampilkan kode, seperti XMAS-1214, yang disebutkan tamu saat memesan. Setelah hari itu, kode tidak berlaku lagi.`
- vi: `Từ 1/12 đến 7/1, <b>{button}</b> tạo ưu đãi Giáng sinh theo cách tương tự. Chọn ngày cuối cùng: mỗi bài đăng sẽ hiện một mã, ví dụ XMAS-1214, để khách đọc cho bạn khi đặt lịch. Sau ngày đó, mã không còn dùng được.`

- [ ] Test first (the English line word for word), RED, implement, GREEN, commit: `feat(posts): the owner guide explains the Christmas code (roadmap 2.29)`.

### Task 5: The recorded Christmas plans

**Files:** `lib/brand/fixtures.ts` (`fixtureChristmasOffer` gets `until: '2026-12-14'`, `lastDay: 'Monday 14 December'`), `tests/unit/posts-christmas-fixture.test.ts`, `tests/unit/posts-fixtures-replay.test.ts`, `tests/fixtures/sites/{sen,svarga}/posts-christmas.json`, `AGENTS.md` (the `--christmas` words of the `eval:posts` row).

- [ ] **Step 1:** the fixture test and the replay test say what holds for any recording: the offer with its last day; each caption's second line is `🎁 Code XMAS-1214, valid until Monday 14 December`; the story text opens on `🎄 Christmas offer 🎁 Code XMAS-1214:` (or its short form); one 🎄 and one 🎁 in each; no "Offer ends". RED, implement, GREEN (on the old recordings). Commit.
- [ ] **Step 2 (ask the maintainer first: 2 text requests, a few more if 2.28's second request runs or Google cuts a call):** check `.env.local` holds `GOOGLE_GENERATIVE_AI_API_KEY=`, then `pnpm eval:posts sen svarga --christmas --record`. Expected: 2 plans, 4 posts, no text under the first line names Christmas, no note. A 503 or "finish other" is Google: rerun that slug later.
- [ ] **Step 3:** the replay test also pins `posts-25`, that no question, answer or hashtag names Christmas, and that no post carries an `offer` note; 2.28's own replay tests still pass on the new recordings. Show the maintainer the 4 posts as the owner would copy them; their verdict goes in the journal. Commit the recordings.

### Task 6: Finish the branch

- [ ] `pnpm check`; `pnpm test:e2e` (check `ss -ltnp | grep -E ':3000|:3101'` first).
- [ ] A fresh whole-branch review, one fix pass.
- [ ] Roadmap 2.29 becomes `done`; the journal gets the last GREEN lines and what is left for later.
- [ ] `git push -u origin claude/christmas-offer-code`, then the PR's title and whole body, paste-ready, for a PR to `develop`, ending with `🤖 Generated with [Claude Code](https://claude.com/claude-code)`. Say that nothing is live until it is merged to `develop` and `develop` to `main`.
