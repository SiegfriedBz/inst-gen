import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { replayTextModel } from '@/lib/ai/replay';
import {
  FIXTURES_DIR,
  fixtureChristmasOffer,
  fixtureOffer,
  fixtureProfile,
  fixtureRecent,
  loadFixture,
  type PostsFixture,
  postsFixture,
  replayOf,
} from '@/lib/brand/fixtures';
import type { PlanResult } from '@/lib/posts/batch';
import { emojisIn, FLOWERS } from '@/lib/posts/emoji';
import { dropForeignTags } from '@/lib/posts/foreign-tags';
import { longQuestion, longSentence } from '@/lib/posts/long-sentence';
import { CODE_EMOJI, OCCASION_INFO } from '@/lib/posts/occasions';
import { offerLine, offerTreatment } from '@/lib/posts/offer-line';
import { paragraphsOf } from '@/lib/posts/paragraphs';
import { captionTexts, PART_WORDS, partFault, treatmentNames } from '@/lib/posts/parts';
import { photoFault } from '@/lib/posts/photo';
import { onePart, plainResult } from '@/lib/posts/plain';
import { comesToGuests } from '@/lib/posts/reasons';
import { streamNewTexts, streamPlan } from '@/lib/posts/run';
import { seededRandom } from '@/lib/posts/setup';
import { repeatRecords, sentenceWords } from '@/lib/posts/variety';

// The post plans recorded by `pnpm eval:posts --record`, replayed through the
// real checks: no network, no quota.

const SLUGS = ['sen', 'svarga', 'karsa-spa', 'serenity-bali', 'orient-spa'];
const noBrandRead = { modelId: 'm', promptVersion: 'p', partials: [], final: {} };

describe('fixture profiles', () => {
  test("sen's profile carries its recorded search terms", async () => {
    const profile = await fixtureProfile(join(FIXTURES_DIR, 'sen'));
    expect(profile.name.value).toMatch(/Sen/);
    expect(profile.essence.searchTerms.length).toBeGreaterThan(0);
  });
});

describe('recorded post plans', () => {
  test('every slug has a recording', () => {
    expect(SLUGS.filter((slug) => !existsSync(join(FIXTURES_DIR, slug, 'posts.json')))).toEqual([]);
  });

  // About 3 s each alone (karsa-spa); the default 5 s is too tight when the
  // whole suite runs at once.
  test.each(SLUGS)('%s replays to a checked batch', { timeout: 20_000 }, async (slug) => {
    const dir = join(FIXTURES_DIR, slug);
    const fixture = loadFixture(dir);
    if (!fixture.posts) throw new Error(`no posts.json for ${slug}`);
    const profile = await fixtureProfile(dir);
    const model = replayTextModel(noBrandRead, replayOf(fixture.posts));
    let final = null;
    for await (const line of streamPlan(
      { profile, recent: fixtureRecent(slug, false) },
      { model, random: seededRandom(slug) },
      new AbortController().signal,
    )) {
      if (line.type === 'error') throw new Error(line.code);
      if (line.type === 'final') final = line.result;
    }
    if (!final) throw new Error('no final line');
    expect(final.posts.length).toBeGreaterThanOrEqual(1);
    // Recorded as six (posts-11); an attempt keeps two (docs/specs/posts/two-suggestions).
    expect(final.posts.length).toBeLessThanOrEqual(2);
    for (const post of final.posts) {
      // A business that comes to its guests gets its 📍 and 🕑 lines first
      // (docs/specs/posts/clear-structure).
      if (profile.contact.whatsapp)
        expect(post.cta).toMatch(
          comesToGuests(profile)
            ? /^📍 .+\n\n(🕑 .+\n\n)?👉 Book Your Wellness on WhatsApp today: /
            : /^👉 Book Your Wellness on WhatsApp today: /,
        );
      expect(post.hashtags.length).toBeGreaterThanOrEqual(1);
      expect(post.hashtags.length).toBeLessThanOrEqual(5);
      for (const tag of post.hashtags) expect(tag).toMatch(/^[a-z0-9]+$/);
      // No town of another country (docs/specs/posts/marketing-copy).
      expect(dropForeignTags(post.hashtags, profile).dropped).toEqual([]);
    }
    if (profile.highlights.length === 0 && !profile.essence.promise) {
      expect(final.posts.some((p) => p.type === 'proof')).toBe(false);
    }
  });
});

// The offer plans recorded by `pnpm eval:posts sen svarga --offer --record`
// (docs/specs/posts/special-offer, "Checked with the real model").
describe('recorded offer plans', () => {
  test.each(['sen', 'svarga'])('%s replays with its offer', { timeout: 20_000 }, async (slug) => {
    const dir = join(FIXTURES_DIR, slug);
    const fixture = loadFixture(dir);
    if (!fixture.postsOffer) throw new Error(`no posts-offer.json for ${slug}`);
    const profile = await fixtureProfile(dir);
    const offer = fixtureOffer(profile);
    const model = replayTextModel(noBrandRead, replayOf(fixture.postsOffer));
    let final = null;
    for await (const line of streamPlan(
      { profile, recent: fixtureRecent(slug, true), offer },
      { model, random: seededRandom(`${slug}:offer`) },
      new AbortController().signal,
    )) {
      if (line.type === 'error') throw new Error(line.code);
      if (line.type === 'final') final = line.result;
    }
    if (!final) throw new Error('no final line');
    expect(final.offer).toEqual(offer);
    const carrying = final.posts.filter((p) => p.offer);
    expect(carrying.length).toBeGreaterThanOrEqual(1);
    expect(carrying.length).toBeLessThanOrEqual(2);
  });
});

// The Christmas plans recorded by `pnpm eval:posts sen svarga --christmas
// --record` (docs/specs/posts/christmas-offer, "Testing it"), recorded again
// with posts-24 (docs/specs/posts/text-fits-image), with posts-25
// (docs/specs/posts/christmas-code, where only the offer line names
// Christmas) and then with posts-28 and posts-29 (docs/specs/posts/answer-wink): both
// posts open on code's 🎄 line, once; no "Offer ends"; the two wider scenes,
// each set-up with its occasion; and no Christmas thing from the plan's own
// image prompt (the final review of 2026-12-09). With the offer's last day
// (docs/specs/posts/christmas-code): its code line right under the offer
// line, the question still the next paragraph, and the story text on one
// line with the code early.
describe('recorded Christmas plans', () => {
  test.each(['sen', 'svarga'])(
    '%s replays with its Christmas offer',
    { timeout: 20_000 },
    async (slug) => {
      const dir = join(FIXTURES_DIR, slug);
      const fixture = loadFixture(dir);
      if (!fixture.postsChristmas) throw new Error(`no posts-christmas.json for ${slug}`);
      expect(fixture.postsChristmas.promptVersion).toBe('posts-29');
      const profile = await fixtureProfile(dir);
      const offer = fixtureChristmasOffer(profile);
      const model = replayTextModel(noBrandRead, replayOf(fixture.postsChristmas));
      let final: PlanResult | null = null;
      for await (const line of streamPlan(
        { profile, recent: fixtureRecent(slug, true), offer },
        { model, random: seededRandom(`${slug}:christmas`) },
        new AbortController().signal,
      )) {
        if (line.type === 'error') throw new Error(line.code);
        if (line.type === 'final') final = line.result;
      }
      if (!final) throw new Error('no final line');
      expect(final.offer).toEqual(offer);
      expect(final.posts).toHaveLength(2);
      expect(final.posts.map((p) => p.scene).sort()).toEqual(['place', 'treatment']);
      const { emoji, things } = OCCASION_INFO.christmas;
      const count = (text: string, one: string) => emojisIn(text).filter((e) => e === one).length;
      for (const post of final.posts) {
        expect(post.offer).toBe(true);
        expect(post.setup?.occasion).toBe('christmas');
        const treatment = offerTreatment(offer, post.setup?.treatment, post.caption);
        if (!treatment) throw new Error(`no treatment on offer in ${post.id}`);
        // As the owner sees it: the 🎄, then code's line without its stop.
        const shown = `${emoji} ${offerLine(offer, treatment).replace(/\.$/, '')}`;
        const [first, question] = paragraphsOf(post.caption);
        const [line, code, ...more] = first.split('\n');
        expect(line.startsWith(shown)).toBe(true);
        expect(code).toBe('🎁 Code XMAS-1214, valid until Monday 14 December');
        expect(more).toEqual([]);
        expect(question).toMatch(/\?/);
        expect(post.storyText).toMatch(/^🎄 Christmas offer 🎁 (?:Code )?XMAS-1214: /);
        expect(post.storyText).not.toContain('\n');
        for (const text of [post.caption, post.storyText ?? '']) {
          expect(count(text, emoji)).toBe(1);
          expect(count(text, CODE_EMOJI)).toBe(1);
        }
        expect(post.caption).not.toMatch(
          /Christmas (?:Eve|Day)|\b2[45](?:st|th)? (?:of )?Dec|Dec\w* 2[45]\b/i,
        );
        expect(post.cta).not.toContain('Offer ends');
        expect(post.imagePrompt).not.toMatch(things);
        // Christmas only at the top: not under code's lines, not in a
        // hashtag, and no note left for the owner.
        expect(paragraphsOf(post.caption).slice(1).join('\n')).not.toMatch(/christmas|xmas/i);
        expect(post.hashtags.join(' ')).not.toMatch(/christmas|xmas/i);
        expect(post.unchecked.filter((f) => f.kind === 'offer')).toEqual([]);
        expect((post.storyUnchecked ?? []).filter((f) => f.kind === 'offer')).toEqual([]);
      }
    },
  );
});

// A currency next to a number, or a number with k: "IDR 250k", "VND 500k".
const STOP_BEFORE_EMOJI = /(?<!\.)\.\s*\p{Extended_Pictographic}/u;
const PRICE = /(?:IDR|VND|USD|Rp|đ|\$)\s?\d|\d[\d.,]*\s?(?:k|VND|IDR|USD|đ)\b/i;

// Sen's and Svarga's plans (docs/specs/posts/story-text, "Tests and
// evaluation"), all four on posts-11 (docs/specs/posts/day-and-night-copy).
// Every post has a story text that fits, and every text holds flowers and no
// other emoji; no two captions end on the same sentence.
describe('recorded story texts and flowers', () => {
  const flowers = (text: string) =>
    emojisIn(text).filter((e) => (FLOWERS as readonly string[]).includes(e)).length;
  const others = (text: string) =>
    emojisIn(text).filter((e) => !(FLOWERS as readonly string[]).includes(e));

  async function replay(slug: string, withOffer: boolean): Promise<PlanResult> {
    const dir = join(FIXTURES_DIR, slug);
    const fixture = loadFixture(dir);
    const recording = withOffer ? fixture.postsOffer : fixture.posts;
    if (!recording) throw new Error(`no recording for ${slug}`);
    const profile = await fixtureProfile(dir);
    const offer = withOffer ? fixtureOffer(profile) : undefined;
    const model = replayTextModel(noBrandRead, replayOf(recording));
    for await (const line of streamPlan(
      { profile, recent: fixtureRecent(slug, withOffer), ...(offer ? { offer } : {}) },
      { model, random: seededRandom(withOffer ? `${slug}:offer` : slug) },
      new AbortController().signal,
    )) {
      if (line.type === 'error') throw new Error(line.code);
      if (line.type === 'final') return line.result;
    }
    throw new Error('no final line');
  }

  test.each([
    ['sen', false],
    ['svarga', false],
    ['sen', true],
    ['svarga', true],
  ] as const)('%s (offer: %s)', { timeout: 20_000 }, async (slug, withOffer) => {
    const result = await replay(slug, withOffer);
    expect(repeatRecords(result.posts).filter((d) => d.reason.startsWith('last sentence'))).toEqual(
      [],
    );
    // Every hook is a question, an offer post's too, right after its line
    // (docs/specs/posts/short-captions, amended 2026-11-10 and 2026-11-12).
    expect(
      result.dropped.filter(
        (d) =>
          d.reason.endsWith('hook is no question') ||
          d.reason.endsWith('no question after the offer line'),
      ),
    ).toEqual([]);
    for (const post of result.posts) {
      // A story text that only asked to book went whole, and code says so
      // (docs/specs/posts/story-text): Svarga's posts-15 plan has one
      // (docs/specs/posts/short-captions, journal).
      if (!post.storyText) {
        expect(result.dropped).toContainEqual({
          field: 'story',
          reason: `${post.id}: no story text`,
        });
      }
      const story = post.storyText ?? '';
      expect(story.length).toBeLessThanOrEqual(120);
      // One flower in a story text (docs/specs/posts/short-captions, amended
      // 2026-11-10).
      if (story) expect(flowers(story)).toBe(1);
      expect(others(story)).toEqual([]);
      // No call to action is left (amended 2026-10-27).
      expect(story).not.toMatch(/\b(book|whatsapp|dm|link in bio)\b/i);
      // The five parts (docs/specs/posts/clear-structure): the question with
      // its flower (an offer post's line with its own), then 🛵, the answer
      // and 😊; no other emoji.
      const answer = paragraphsOf(post.caption).at(-1) ?? '';
      expect(answer.startsWith('🛵 ')).toBe(true);
      expect(answer.endsWith(' 😊')).toBe(true);
      expect(others(post.caption).sort()).toEqual(['😊', '🛵']);
      expect(flowers(post.caption)).toBe(post.offer ? 2 : 1);
      expect(paragraphsOf(post.caption)).toHaveLength(post.offer ? 3 : 2);
      // No stop right before an emoji (docs/specs/posts/day-and-night-copy).
      expect(post.caption).not.toMatch(STOP_BEFORE_EMOJI);
      // The hook alone on its first line; one over 125 characters is flagged
      // (docs/specs/posts/marketing-copy, amended 2026-11-08).
      const hook = post.caption.split('\n')[0];
      if (hook.length > 125) expect(post.unchecked.map((f) => f.kind)).toContain('firstLine');
      expect(hook.match(/[.!?](?=\s|$)/g)?.length ?? 0).toBeLessThanOrEqual(1);
      expect(story).not.toMatch(STOP_BEFORE_EMOJI);
      // An offer post's first paragraph is its line, and its story text is
      // that line and a flower (docs/specs/posts/offer-line-first; first again
      // since docs/specs/posts/short-captions was amended 2026-11-12).
      if (post.offer && result.offer) {
        const treatment = offerTreatment(result.offer, post.setup?.treatment, post.caption);
        const line = offerLine(result.offer, treatment ?? '').replace(/\.$/, '');
        expect(paragraphsOf(post.caption)[0]?.startsWith(line)).toBe(true);
        expect(story.startsWith(line)).toBe(true);
        expect(flowers(story.slice(line.length))).toBe(1);
        expect(story.slice(line.length).trim()).toMatch(/^\p{Extended_Pictographic}$/u);
        // The offer's end before WhatsApp (docs/specs/posts/marketing-copy),
        // after the 📍 and 🕑 lines (docs/specs/posts/clear-structure).
        expect(post.cta).toContain(
          `\n\nOffer ends ${result.offer.lastDay}\n👉 Book Your Wellness on WhatsApp today: `,
        );
      }
      // At most three paragraphs, the hook counted
      // (docs/specs/posts/short-captions).
      expect(paragraphsOf(post.caption).length).toBeLessThanOrEqual(3);
      // Never a price, in any caption or story text
      // (docs/specs/posts/two-suggestions).
      expect(post.caption).not.toMatch(PRICE);
      expect(story).not.toMatch(PRICE);
    }
  });
});

// The recordings of Sen and Svarga, with and without an offer
// (docs/specs/posts/reasons-to-book, "Tests and evaluation"), made again with
// posts-29 (docs/specs/posts/answer-wink): every set-up has a reason, and no
// post speaks in the first person, holds a highlight that turns a request
// away, speaks to two guests or names two therapists on an image of one, or
// holds the raw hours line (amended 2026-11-23).
describe('recorded reasons to book', () => {
  test.each([
    ['sen', false],
    ['svarga', false],
    ['sen', true],
    ['svarga', true],
  ] as const)('%s (offer: %s)', { timeout: 20_000 }, async (slug, withOffer) => {
    const dir = join(FIXTURES_DIR, slug);
    const fixture = loadFixture(dir);
    const recording = withOffer ? fixture.postsOffer : fixture.posts;
    if (!recording) throw new Error(`no recording for ${slug}`);
    expect(recording.promptVersion).toBe('posts-29');
    const profile = await fixtureProfile(dir);
    const offer = withOffer ? fixtureOffer(profile) : undefined;
    let result: PlanResult | null = null;
    for await (const line of streamPlan(
      { profile, recent: fixtureRecent(slug, withOffer), ...(offer ? { offer } : {}) },
      {
        model: replayTextModel(noBrandRead, replayOf(recording)),
        random: seededRandom(withOffer ? `${slug}:offer` : slug),
      },
      new AbortController().signal,
    )) {
      if (line.type === 'final') result = line.result;
    }
    if (!result) throw new Error('no final line');
    for (const post of result.posts) expect(post.setup?.reason).toBeDefined();
    const reasons = result.dropped.map((d) => d.reason);
    for (const reason of reasons) {
      expect(reason).not.toMatch(
        /question in the first person|caption for two guests|caption for two therapists/,
      );
    }
    const turnedAway = /therapeutic massage only|strictly|sexual/i;
    for (const post of result.posts) {
      expect(post.caption).not.toMatch(turnedAway);
      expect(post.storyText ?? '').not.toMatch(turnedAway);
      expect(post.caption).not.toMatch(/Hours:/);
      // No fact is dealt (docs/specs/posts/clear-structure).
      expect(post.setup?.fact).toBeUndefined();
    }
  });
});

// The new texts recorded by `pnpm eval:posts sen svarga --new-texts --record`
// (docs/specs/platform/easier-to-use, "Tests"): the plan replayed to its two
// posts, then the first one's new words, through today's checks.
describe('recorded new texts', () => {
  test.each(['sen', 'svarga'])(
    '%s gets new words for the same post',
    { timeout: 20_000 },
    async (slug) => {
      const dir = join(FIXTURES_DIR, slug);
      const fixture = loadFixture(dir);
      if (!fixture.posts) throw new Error(`no posts.json for ${slug}`);
      if (!fixture.newTexts) throw new Error(`no new-texts.json for ${slug}`);
      const profile = await fixtureProfile(dir);
      const signal = new AbortController().signal;
      let plan: PlanResult | null = null;
      for await (const line of streamPlan(
        { profile, recent: fixtureRecent(slug, false) },
        {
          model: replayTextModel(noBrandRead, replayOf(fixture.posts)),
          random: seededRandom(slug),
        },
        signal,
      )) {
        if (line.type === 'final') plan = line.result;
      }
      if (!plan) throw new Error('no plan');
      const [post, other] = plan.posts;
      let result: PlanResult | null = null;
      for await (const line of streamNewTexts(
        { profile, post, other },
        {
          model: replayTextModel(noBrandRead, replayOf(fixture.newTexts)),
          random: seededRandom(`${slug}:texts`),
        },
        signal,
      )) {
        if (line.type === 'error') throw new Error(line.code);
        if (line.type === 'final') result = line.result;
      }
      if (!result) throw new Error('no final line');
      const fresh = result.posts[0];
      expect(fresh.id).toBe(post.id);
      expect(fresh.caption).not.toBe(post.caption);
      expect(fresh.storyText).toBeTruthy();
      expect(fresh.storyText).not.toBe(post.storyText);
      // The image, its set-up and the hashtags stay; new texts take a new
      // fact, and keep their reason (docs/specs/posts/reasons-to-book).
      expect(fresh.imagePrompt).toBe(post.imagePrompt);
      expect({ ...fresh.setup, fact: undefined }).toEqual({ ...post.setup, fact: undefined });
      expect(fresh.setup?.reason).toBe(post.setup?.reason);
      expect(fresh.hashtags).toEqual(post.hashtags);
      expect(paragraphsOf(fresh.caption).length).toBeLessThanOrEqual(3);
      expect(fresh.caption).not.toMatch(PRICE);
      // The five parts (docs/specs/posts/clear-structure).
      const answer = paragraphsOf(fresh.caption).at(-1) ?? '';
      expect(answer.startsWith('🛵 ')).toBe(true);
      expect(answer.endsWith(' 😊')).toBe(true);
      expect(paragraphsOf(fresh.caption)).toHaveLength(fresh.offer ? 3 : 2);
      expect(fresh.cta).toMatch(/^📍 .+\n\n🕑 .+\n\n👉 Book Your Wellness on WhatsApp today: /);
      // A sore question names the part of the body the image shows
      // (Svarga's first real answer moved it to the shoulders, 2026-11-13).
      const part = fresh.setup?.bodyPart;
      if (fresh.setup?.question === 'sore' && part && part !== 'whole body') {
        const question = (fresh.offer ? paragraphsOf(fresh.caption)[1] : fresh.caption)
          ?.split('?')[0]
          .toLowerCase();
        expect(PART_WORDS[part].some((word) => question?.includes(word))).toBe(true);
      }
      // Not the other post's opening.
      const opening = repeatRecords([fresh, other]).filter((d) =>
        d.reason.startsWith('first sentence'),
      );
      expect(opening).toEqual([]);
    },
  );
});

// A fixture keeps the second requests its step made beside its recording, so
// a replay makes no request (docs/specs/posts/text-fits-image, "Testing it").
describe('a fixture with its second requests', () => {
  const call = (caption: string) => {
    const answer = { posts: [{ id: 'post-1', caption, hashtags: [], altText: '' }] };
    return { modelId: 'm', promptVersion: 'posts-24', partials: [answer], final: answer };
  };

  test('the first posts call is the recording, the rest its second requests, in order', () => {
    const [a, b, c] = [call('a'), call('b'), call('c')];
    expect(postsFixture('m', 'posts-24', [a, b, c])).toEqual({
      modelId: 'm',
      promptVersion: 'posts-24',
      recording: a,
      fixes: [b, c],
    });
  });

  test('a step with one call keeps no second request', () => {
    const fixture = postsFixture('m', 'posts-24', [call('a')]);
    expect('fixes' in fixture).toBe(false);
    expect(replayOf(fixture)).toEqual({ posts: fixture.recording });
  });

  test('a step with no call is no fixture', () => {
    expect(() => postsFixture('m', 'posts-24', [])).toThrow('no posts call to keep');
  });

  test('replayed, a plan gets the second text it was recorded with, and makes no other call', async () => {
    const dir = join(FIXTURES_DIR, 'svarga');
    const profile = await fixtureProfile(dir);
    const first = {
      type: 'offer',
      topic: 'Feet',
      scene: 'treatment',
      caption:
        'Tired feet after walking around Canggu? 🌸\n\nA therapist comes to your Canggu villa. You rest your feet for the evening.',
      storyText: 'Tired feet? We come to your villa 🌸',
      hashtags: ['canggu'],
      altText: 'A massage in a villa',
      imagePrompt: 'A massage in a villa room.',
    };
    const fits = {
      ...first,
      caption:
        'Rain over Canggu and no wish to go out? 🌸\n\nA therapist comes to your villa tonight. You stay in and rest.',
      storyText: 'Rain in Canggu? We come to you 🌸',
    };
    const plan = { posts: [first, fits] };
    const second = {
      posts: [
        {
          id: 'post-1',
          caption: fits.caption,
          storyText: fits.storyText,
          hashtags: [],
          altText: '',
        },
      ],
    };
    const fixture: PostsFixture = postsFixture('m', 'posts-24', [
      { modelId: 'm', promptVersion: 'posts-24', partials: [plan], final: plan },
      { modelId: 'm', promptVersion: 'posts-24', partials: [second], final: second },
    ]);
    let final: PlanResult | null = null;
    for await (const line of streamPlan(
      { profile, recent: [] },
      { model: replayTextModel(noBrandRead, replayOf(fixture)), random: seededRandom('fix') },
      new AbortController().signal,
    )) {
      if (line.type === 'final') final = line.result;
    }
    if (!final) throw new Error('no final line');
    expect(final.posts[0].caption.startsWith('Rain over Canggu and no wish to go out?')).toBe(true);
    expect(
      final.dropped.map((d) => d.reason).filter((r) => r.includes('asked again')),
    ).toHaveLength(1);
    for (const post of final.posts) {
      expect(post.unchecked.filter((f) => f.kind === 'part')).toEqual([]);
    }
  });
});

// Every recorded post of Sen and Svarga, replayed with its second requests
// (docs/specs/posts/text-fits-image, "The recordings"; recorded again with
// posts-28 and posts-29 for docs/specs/posts/answer-wink).
async function replayed(
  slug: string,
  variant: 'plan' | 'offer' | 'christmas',
): Promise<{ result: PlanResult; treatments: string[] }> {
  const dir = join(FIXTURES_DIR, slug);
  const fixture = loadFixture(dir);
  const recorded =
    variant === 'offer'
      ? fixture.postsOffer
      : variant === 'christmas'
        ? fixture.postsChristmas
        : fixture.posts;
  if (!recorded) throw new Error(`no ${variant} recording for ${slug}`);
  const profile = await fixtureProfile(dir);
  const offer =
    variant === 'offer'
      ? fixtureOffer(profile)
      : variant === 'christmas'
        ? fixtureChristmasOffer(profile)
        : undefined;
  for await (const line of streamPlan(
    { profile, recent: fixtureRecent(slug, variant !== 'plan'), ...(offer ? { offer } : {}) },
    {
      model: replayTextModel(noBrandRead, replayOf(recorded)),
      random: seededRandom(variant === 'plan' ? slug : `${slug}:${variant}`),
    },
    new AbortController().signal,
  )) {
    if (line.type === 'error') throw new Error(line.code);
    if (line.type === 'final') return { result: line.result, treatments: treatmentNames(profile) };
  }
  throw new Error('no final line');
}

const plans = ['sen', 'svarga'].flatMap((slug) =>
  (['plan', 'offer', 'christmas'] as const).map((variant) => [slug, variant] as const),
);

// The first post of a plan, given new texts as recorded.
async function replayedTexts(slug: string): Promise<{ result: PlanResult; treatments: string[] }> {
  const dir = join(FIXTURES_DIR, slug);
  const fixture = loadFixture(dir);
  if (!fixture.newTexts) throw new Error(`no new-texts.json for ${slug}`);
  const profile = await fixtureProfile(dir);
  const { result: plan, treatments } = await replayed(slug, 'plan');
  const [post, other] = plan.posts;
  for await (const line of streamNewTexts(
    { profile, post, other },
    {
      model: replayTextModel(noBrandRead, replayOf(fixture.newTexts)),
      random: seededRandom(`${slug}:texts`),
    },
    new AbortController().signal,
  )) {
    if (line.type === 'error') throw new Error(line.code);
    if (line.type === 'final') return { result: line.result, treatments };
  }
  throw new Error('no final line');
}

// The 12 posts and 2 new texts name no other part of the body than their
// image shows, carry no note, and were never asked again, as the posts-24 and
// posts-25 ones the maintainer read on 2026-12-09 ("Yes, they're right"). So
// they also hold the reader: a word list that grows must still read them
// clean (the final review, 2026-12-09).
describe('recorded parts of the body', () => {
  const noted = (post: PlanResult['posts'][number]) =>
    [...post.unchecked, ...(post.storyUnchecked ?? [])].some((flag) => flag.kind === 'part');

  test.each(plans)('%s, %s', { timeout: 20_000 }, async (slug, variant) => {
    const { result, treatments } = await replayed(slug, variant);
    expect(result.posts).toHaveLength(2);
    for (const post of result.posts) {
      expect(partFault(post, treatments)).toBeNull();
      expect(noted(post)).toBe(false);
    }
    expect(result.dropped.filter((d) => d.field === 'part')).toEqual([]);
  });

  test.each(['sen', 'svarga'])('%s, new texts', { timeout: 20_000 }, async (slug) => {
    const { result, treatments } = await replayedTexts(slug);
    const [fresh] = result.posts;
    expect(partFault(fresh, treatments)).toBeNull();
    expect(noted(fresh)).toBe(false);
    expect(result.dropped.filter((d) => d.field === 'part')).toEqual([]);
  });
});

// docs/specs/posts/answer-wink, "The recordings": no recorded answer
// describes its photo, unless its post's records hold a "photo:" miss, and
// every answer keeps its two sentences, the wink included (in the posts-28
// recordings, a wink on a line of its own had gone). A photo phrase code took
// out of a first sentence is no miss (amended after the posts-29 recordings).
// Since the posts-29 recordings, no couple wink is about one part of the body
// and no answer ends on a plain result, unless its records hold a "wink:"
// miss; no answer holds a sentence past 12 words, unless they hold a "words:"
// miss (amended after the second posts-29 recordings), and no question passes
// 12 words unless they hold one for it (amended for questions past 12 words).
// A word list that grows must still read them so.
describe('recorded answers', () => {
  type Shown = PlanResult['posts'][number];
  const missed = (result: PlanResult, field: string, id: string) =>
    result.dropped.some(
      (d) =>
        d.field === field &&
        d.reason.startsWith(`${id}: `) &&
        !d.reason.startsWith(`${id}: asked again`) &&
        !d.reason.endsWith(' taken out') &&
        !d.reason.includes('taken out of a first sentence'),
    );
  // A "words:" miss for a sentence, or for the question.
  const missedWords = (result: PlanResult, id: string, kind: 'sentence' | 'question') =>
    result.dropped.some((d) => d.field === 'words' && d.reason.startsWith(`${id}: a ${kind} of `));
  const sentencesOf = (post: Shown) => sentenceWords(captionTexts(post).rest).length;
  const read = (result: PlanResult, post: Shown, treatments: string[]) => {
    if (!missed(result, 'photo', post.id)) expect(photoFault(post, treatments)).toBeNull();
    if (!missed(result, 'wink', post.id)) {
      expect(onePart(post)).toBeNull();
      expect(plainResult(post)).toBeNull();
    }
    if (!missedWords(result, post.id, 'sentence')) expect(longSentence(post)).toBeNull();
    if (!missedWords(result, post.id, 'question')) expect(longQuestion(post)).toBeNull();
    expect(sentencesOf(post)).toBe(2);
  };
  const photoMisses = (result: PlanResult) =>
    result.dropped.filter((d) => d.field === 'photo' && !d.reason.endsWith(' taken out'));

  test.each(plans)('%s, %s', { timeout: 20_000 }, async (slug, variant) => {
    const { result, treatments } = await replayed(slug, variant);
    for (const post of result.posts) read(result, post, treatments);
    expect(photoMisses(result)).toEqual([]);
  });

  test.each(['sen', 'svarga'])('%s, new texts', { timeout: 20_000 }, async (slug) => {
    const { result, treatments } = await replayedTexts(slug);
    const [fresh] = result.posts;
    read(result, fresh, treatments);
    expect(photoMisses(result)).toEqual([]);
  });
});

// docs/specs/posts/answer-wink, amended after the first of the four requests
// and after the last two: what the last requests left, replayed. Svarga's
// laptop answer is shortened by code with no request; Sen's couple post
// keeps its second answer, which kept its question; Svarga's surf post keeps
// its first text, its sentence of 15 words recorded.
describe('the four requests, replayed', () => {
  test('svarga, plan: "brings a" treatment "to" becomes "comes to"', {
    timeout: 20_000,
  }, async () => {
    const { result } = await replayed('svarga', 'plan');
    expect(result.posts[1].caption).toContain(
      '🛵 A therapist comes to your hotel room tonight. The screen stays closed as your arms and hands finally slow down 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-2: treatment taken out of a first sentence of 13 words',
    });
  });

  test('sen, new texts: the second answer, its question kept', { timeout: 20_000 }, async () => {
    const { result } = await replayedTexts('sen');
    expect(result.posts[0].caption).toBe(
      'Did both of you climb the Marble Mountains this afternoon? 🌺\n\n🛵 Two therapists arrive at your An Thuong hotel room. Both of you finally put the mountains down 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: asked again (a sentence of 15 words)',
    });
  });

  test('svarga, new texts: the first text, its long sentence recorded', {
    timeout: 20_000,
  }, async () => {
    const { result } = await replayedTexts('svarga');
    expect(result.posts[0].caption).toContain(
      'Your board takes a well-earned break on the rack while your muscles do the same 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: a sentence of 15 words',
    });
  });
});

// docs/specs/posts/answer-wink, amended for questions past 12 words and after
// the question requests: Sen's offer question loses "of work", with no second
// request; its Christmas question, still long after it, takes the model's.
describe('the question requests, replayed', () => {
  test('sen, offer: "of work" out of the question, with no second request', {
    timeout: 20_000,
  }, async () => {
    const { result } = await replayed('sen', 'offer');
    expect(result.posts[0].caption).toContain(
      'Stiff arms and hands after days on your laptop in Da Nang? 🌸\n\n🛵 A therapist comes to your hotel room. Your tired fingers finally get a break from the keyboard 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: "of work" taken out of a question of 14 words',
    });
    expect(result.dropped.filter((d) => d.reason.includes('a question of'))).toHaveLength(1);
  });

  test("sen, christmas: the model's question", { timeout: 20_000 }, async () => {
    const { result } = await replayed('sen', 'christmas');
    expect(result.posts[0].caption).toContain(
      'Tired hands and stiff arms after days on your laptop? 🌸\n\n🛵 A therapist comes to your Da Nang hotel room today. Your keyboard rests while your muscles loosen 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: asked again (a question of 13 words)',
    });
  });
});
