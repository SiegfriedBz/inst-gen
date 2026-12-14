import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Post } from '@/lib/posts/batch';
import { FIX_MIN_MS, FIX_MS, fixParts, type SecondAsk } from '@/lib/posts/part-fix';
import { post, setupAt } from './helpers/posts';

// The second request (docs/specs/posts/text-fits-image): a post whose text
// names another part of the body than its image is asked for once more.

const back = setupAt('day', { reason: 'dayOut', bodyPart: 'back' });
const LEGS = {
  caption: 'Sore legs after the surf at Echo Beach? 🌸\n\n🛵 She works your legs loose 😊',
  storyText: 'Surf in your legs? We come to you 🌸',
};
const BACK = {
  caption: 'Sore back after the surf at Echo Beach? 🌸\n\n🛵 She works your back loose 😊',
  storyText: 'Surf in your back? We come to you 🌸',
};
const onLegs = (id = 'post-1') => post({ id, ...LEGS, setup: back, hashtags: ['canggu'] });
const fitting = (id = 'post-2') => post({ id, ...BACK, setup: back });

const NOTE = { kind: 'part', text: 'legs' };
const ASKED = { field: 'part', reason: 'post-1: asked again ("legs" on an image of the back)' };
const KEPT = { field: 'part', reason: 'post-1: "legs" on an image of the back' };

const answers =
  (texts: Pick<Post, 'caption' | 'storyText'>): SecondAsk =>
  async (asked) => ({ ...asked, ...texts });

function opts(ask: SecondAsk, extra: Partial<Parameters<typeof fixParts>[1]> = {}) {
  return {
    treatments: [],
    ask,
    msLeft: () => 40_000,
    signal: new AbortController().signal,
    ...extra,
  };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('fixParts', () => {
  it('leaves a post whose texts fit: no request, no record, no note', async () => {
    const ask = vi.fn(answers(BACK));
    const kept = fitting('post-1');
    const out = await fixParts([kept], opts(ask));
    expect(ask).not.toHaveBeenCalled();
    expect(out).toEqual({
      posts: [kept],
      dropped: [],
      fixes: 0,
      misses: 0,
      photoFixes: 0,
      photoMisses: 0,
      winkFixes: 0,
      winkMisses: 0,
      wordsFixes: 0,
      wordsMisses: 0,
      replaced: [],
    });
  });

  it('takes the second text when it fits, and keeps the rest of the post', async () => {
    const ask = vi.fn(answers(BACK));
    const first = onLegs();
    const out = await fixParts([first], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0]).toEqual({ ...first, ...BACK });
    expect(out.posts[0].unchecked).toEqual([]);
    expect(out.dropped).toEqual([ASKED]);
    expect({ fixes: out.fixes, misses: out.misses }).toEqual({ fixes: 1, misses: 0 });
  });

  const failures: [string, SecondAsk][] = [
    ['has no usable answer', async () => null],
    [
      'fails',
      async () => {
        throw new Error('model failed');
      },
    ],
    ['names another part again', answers(LEGS)],
    [
      'names yet another part',
      answers({
        caption: 'Stiff neck after the surf at Echo Beach? 🌸\n\n🛵 She comes to your villa 😊',
        storyText: BACK.storyText,
      }),
    ],
  ];
  it.each(failures)(
    'keeps the first text, with its note, when the second request %s',
    async (_name, failing) => {
      const ask = vi.fn(failing);
      const first = onLegs();
      const out = await fixParts([first], opts(ask));
      expect(ask).toHaveBeenCalledTimes(1);
      expect(out.posts[0].caption).toBe(LEGS.caption);
      expect(out.posts[0].storyText).toBe(LEGS.storyText);
      expect(out.posts[0].unchecked).toEqual([NOTE]);
      expect(out.posts[0].storyUnchecked).toEqual([NOTE]);
      expect(out.dropped).toEqual([KEPT]);
      expect(out.replaced).toEqual([]);
      expect({ fixes: out.fixes, misses: out.misses }).toEqual({ fixes: 0, misses: 1 });
    },
  );

  it('asks when only the story text names another part', async () => {
    const ask = vi.fn(answers(BACK));
    const storyOnly = post({
      id: 'post-1',
      caption: BACK.caption,
      storyText: LEGS.storyText,
      setup: back,
    });
    const out = await fixParts([storyOnly], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].storyText).toBe(BACK.storyText);
    expect(out.dropped).toEqual([ASKED]);
  });

  it('asks for two posts one after the other, the second beside the first as fixed', async () => {
    const seen: [string, string | undefined][] = [];
    let running = 0;
    const ask: SecondAsk = async (asked, other) => {
      running += 1;
      expect(running).toBe(1);
      seen.push([asked.id, other?.caption]);
      await Promise.resolve();
      running -= 1;
      return { ...asked, ...BACK };
    };
    const out = await fixParts([onLegs('post-1'), onLegs('post-2')], opts(ask));
    expect(seen).toEqual([
      ['post-1', LEGS.caption],
      ['post-2', BACK.caption],
    ]);
    expect(out.fixes).toBe(2);
    expect(out.replaced).toEqual(['post-1', 'post-2']);
    expect(out.dropped.map((d) => d.reason)).toEqual([
      'post-1: asked again ("legs" on an image of the back)',
      'post-2: asked again ("legs" on an image of the back)',
    ]);
  });

  it('gives the other post, and none when the post stands alone', async () => {
    const others: (Post | undefined)[] = [];
    const ask: SecondAsk = async (asked, other) => {
      others.push(other);
      return { ...asked, ...BACK };
    };
    const beside = fitting('post-2');
    await fixParts([onLegs('post-1'), beside], opts(ask));
    await fixParts([onLegs('post-1')], opts(ask));
    expect(others).toEqual([beside, undefined]);
  });

  it(`makes no request with under ${FIX_MIN_MS} ms left`, async () => {
    const ask = vi.fn(answers(BACK));
    const out = await fixParts([onLegs()], opts(ask, { msLeft: () => FIX_MIN_MS - 1 }));
    expect(ask).not.toHaveBeenCalled();
    expect(out.posts[0].unchecked).toEqual([NOTE]);
    expect(out.dropped).toEqual([KEPT]);
    expect(out.misses).toBe(1);
  });

  it('gives a request the time that is left, when that is less than its own', async () => {
    vi.useFakeTimers();
    let aborted = false;
    const never: SecondAsk = (_post, _other, signal) =>
      new Promise(() => {
        signal.addEventListener('abort', () => {
          aborted = true;
        });
      });
    const pending = fixParts([onLegs()], opts(never, { msLeft: () => 9_000 }));
    await vi.advanceTimersByTimeAsync(8_999);
    expect(aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    const out = await pending;
    expect(aborted).toBe(true);
    expect(out.posts[0].unchecked).toEqual([NOTE]);
    expect(out.misses).toBe(1);
  });

  it(`never gives a request more than ${FIX_MS} ms`, async () => {
    vi.useFakeTimers();
    const never: SecondAsk = () => new Promise(() => {});
    let done = false;
    const pending = fixParts([onLegs()], opts(never, { msLeft: () => 50_000 })).then((out) => {
      done = true;
      return out;
    });
    await vi.advanceTimersByTimeAsync(FIX_MS - 1);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect((await pending).misses).toBe(1);
  });

  // From the final review: the second post's request gets what is left then,
  // not what was left when the first one started.
  it('gives the second post the time that is left when its turn comes', async () => {
    vi.useFakeTimers();
    // Ten seconds are left of the step; the first request takes three.
    const started = Date.now();
    const msLeft = () => 10_000 - (Date.now() - started);
    let cuts = 0;
    const ask: SecondAsk = (asked, _other, signal) =>
      asked.id === 'post-1'
        ? new Promise((resolve) => setTimeout(() => resolve({ ...asked, ...BACK }), 3_000))
        : new Promise(() => {
            signal.addEventListener('abort', () => {
              cuts += 1;
            });
          });
    const pending = fixParts([onLegs('post-1'), onLegs('post-2')], opts(ask, { msLeft }));
    await vi.advanceTimersByTimeAsync(9_999);
    expect(cuts).toBe(0);
    await vi.advanceTimersByTimeAsync(1);
    const out = await pending;
    expect(cuts).toBe(1);
    expect({ fixes: out.fixes, misses: out.misses }).toEqual({ fixes: 1, misses: 1 });
  });

  // From the final review: a slow take from the pool never pushes the request
  // past the step's time (decision 0005).
  it('counts the time the pool took against the request', async () => {
    vi.useFakeTimers();
    const started = Date.now();
    const msLeft = () => 6_500 - (Date.now() - started);
    const take = () => new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 1_500));
    const never: SecondAsk = () => new Promise(() => {});
    let done = false;
    const pending = fixParts([onLegs()], opts(never, { msLeft, take })).then((out) => {
      done = true;
      return out;
    });
    await vi.advanceTimersByTimeAsync(6_499);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(done).toBe(true);
    expect((await pending).misses).toBe(1);
  });

  it('makes no request when the owner leaves while the pool answers', async () => {
    const gone = new AbortController();
    const take = async () => {
      gone.abort();
      return true;
    };
    const ask = vi.fn(answers(BACK));
    const out = await fixParts([onLegs()], opts(ask, { take, signal: gone.signal }));
    expect(ask).not.toHaveBeenCalled();
    expect(out.misses).toBe(1);
  });

  it("takes from the app's pool only for a post that needs a request, and makes none when it is empty", async () => {
    const full = vi.fn(async () => true);
    await fixParts([fitting('post-1')], opts(answers(BACK), { take: full }));
    expect(full).not.toHaveBeenCalled();
    await fixParts([onLegs()], opts(answers(BACK), { take: full }));
    expect(full).toHaveBeenCalledTimes(1);

    const ask = vi.fn(answers(BACK));
    const out = await fixParts([onLegs()], opts(ask, { take: async () => false }));
    expect(ask).not.toHaveBeenCalled();
    expect(out.posts[0].unchecked).toEqual([NOTE]);
    expect(out.dropped).toEqual([KEPT]);
  });

  it('takes nothing from the pool when there is no time for a request', async () => {
    const take = vi.fn(async () => true);
    await fixParts([onLegs()], opts(answers(BACK), { take, msLeft: () => 1_000 }));
    expect(take).not.toHaveBeenCalled();
  });

  it('makes no request once the owner is gone', async () => {
    const gone = new AbortController();
    gone.abort();
    const ask = vi.fn(answers(BACK));
    const out = await fixParts([onLegs()], opts(ask, { signal: gone.signal }));
    expect(ask).not.toHaveBeenCalled();
    expect(out.misses).toBe(1);
  });

  it("takes the business's treatment names out before reading", async () => {
    const ask = vi.fn(answers(BACK));
    const footPost = post({
      id: 'post-1',
      caption: 'Raining tonight? 🌸\n\n🛵 A therapist comes for a Leg Recovery Massage 😊',
      setup: setupAt('night', { reason: 'stayIn', bodyPart: 'back' }),
    });
    const out = await fixParts([footPost], opts(ask, { treatments: ['Leg Recovery Massage'] }));
    expect(ask).not.toHaveBeenCalled();
    expect(out.posts[0].unchecked).toEqual([]);
  });

  it('leaves a post with no reason alone', async () => {
    const ask = vi.fn(answers(BACK));
    const plain = post({ id: 'post-1', ...LEGS });
    const out = await fixParts([plain], opts(ask));
    expect(ask).not.toHaveBeenCalled();
    expect(out.posts).toEqual([plain]);
  });
});

// docs/specs/posts/answer-wink, "The second request": an answer that
// describes its photo is asked for once more, as a text that names another
// part, and keeps no note.
describe('fixParts, for an answer that describes its photo', () => {
  const FLAT = {
    caption:
      'Sore back after the surf at Echo Beach? 🌸\n\n🛵 She kneels beside your hip on a floor mattress 😊',
    storyText: BACK.storyText,
  };
  const WINK = {
    caption:
      "Sore back after the surf at Echo Beach? 🌸\n\n🛵 Tomorrow's waves will need that back 😊",
    storyText: BACK.storyText,
  };
  const flat = (id = 'post-1') => post({ id, ...FLAT, setup: back });
  const PHOTO_ASKED = { field: 'photo', reason: 'post-1: asked again ("kneels", "mattress")' };
  const PHOTO_KEPT = { field: 'photo', reason: 'post-1: "kneels", "mattress"' };
  const counts = (out: Awaited<ReturnType<typeof fixParts>>) => ({
    fixes: out.fixes,
    misses: out.misses,
    photoFixes: out.photoFixes,
    photoMisses: out.photoMisses,
  });

  it('asks again for an answer that describes its photo, and takes a wink', async () => {
    const ask = vi.fn(answers(WINK));
    const first = flat();
    const out = await fixParts([first], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0]).toEqual({ ...first, ...WINK });
    expect(out.posts[0].unchecked).toEqual([]);
    expect(out.dropped).toEqual([PHOTO_ASKED]);
    expect(out.replaced).toEqual(['post-1']);
    expect(counts(out)).toEqual({ fixes: 0, misses: 0, photoFixes: 1, photoMisses: 0 });
  });

  it('keeps the first answer, with no note, when the second describes its photo too', async () => {
    const ask = vi.fn(answers(FLAT));
    const first = flat();
    const out = await fixParts([first], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0]).toEqual(first);
    expect(out.posts[0].unchecked).toEqual([]);
    expect(out.dropped).toEqual([PHOTO_KEPT]);
    expect(out.replaced).toEqual([]);
    expect(counts(out)).toEqual({ fixes: 0, misses: 0, photoFixes: 0, photoMisses: 1 });
  });

  it('keeps the first answer when the second names another part', async () => {
    const ask = vi.fn(answers(LEGS));
    const first = flat();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(out.dropped).toEqual([PHOTO_KEPT]);
    expect(counts(out)).toEqual({ fixes: 0, misses: 0, photoFixes: 0, photoMisses: 1 });
  });

  it('asks once for both faults', async () => {
    const ask = vi.fn(answers(BACK));
    const both = post({
      id: 'post-1',
      caption:
        'Sore legs after the surf at Echo Beach? 🌸\n\n🛵 She kneels and works your legs loose 😊',
      storyText: LEGS.storyText,
      setup: back,
    });
    const out = await fixParts([both], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(BACK.caption);
    expect(out.dropped).toEqual([
      ASKED,
      { field: 'photo', reason: 'post-1: asked again ("kneels")' },
    ]);
    expect(counts(out)).toEqual({ fixes: 1, misses: 0, photoFixes: 1, photoMisses: 0 });
  });

  it('a wrong part is worse than a flat line', async () => {
    const ask = vi.fn(answers(FLAT));
    const out = await fixParts([onLegs()], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(FLAT.caption);
    expect(out.posts[0].unchecked).toEqual([]);
    expect(out.dropped).toEqual([ASKED, PHOTO_KEPT]);
    expect(out.replaced).toEqual(['post-1']);
    expect(counts(out)).toEqual({ fixes: 1, misses: 0, photoFixes: 0, photoMisses: 1 });
  });

  it('records a flat answer that gets no request', async () => {
    const ask = vi.fn(answers(WINK));
    const out = await fixParts([flat()], opts(ask, { msLeft: () => 0 }));
    expect(ask).not.toHaveBeenCalled();
    expect(out.dropped).toEqual([PHOTO_KEPT]);
    expect(counts(out)).toEqual({ fixes: 0, misses: 0, photoFixes: 0, photoMisses: 1 });
  });

  it("takes from the app's pool once for a flat answer", async () => {
    const take = vi.fn(async () => true);
    await fixParts([flat()], opts(answers(WINK), { take }));
    expect(take).toHaveBeenCalledTimes(1);
  });
});

// docs/specs/posts/answer-wink, amended for couple posts: an answer whose
// second sentence is a plain result is asked for once more; a photo word
// counts more than a plain result.
describe('fixParts, for a plain result', () => {
  const PLAIN = {
    caption:
      'Sore back after the surf at Echo Beach? 🌸\n\n🛵 A therapist comes to your villa. Your back loosens up 😊',
    storyText: BACK.storyText,
  };
  const PHOTO = {
    caption:
      'Sore back after the surf at Echo Beach? 🌸\n\n🛵 She kneels beside your hip on a floor mattress 😊',
    storyText: BACK.storyText,
  };
  const WINK = {
    caption:
      "Sore back after the surf at Echo Beach? 🌸\n\n🛵 A therapist comes to your villa. Tomorrow's waves will need that back 😊",
    storyText: BACK.storyText,
  };
  const plain = (id = 'post-1') => post({ id, ...PLAIN, setup: back });
  const WINK_ASKED = { field: 'wink', reason: 'post-1: asked again ("Your back loosens up")' };
  const WINK_KEPT = { field: 'wink', reason: 'post-1: "Your back loosens up"' };
  const counts = (out: Awaited<ReturnType<typeof fixParts>>) => ({
    photoFixes: out.photoFixes,
    photoMisses: out.photoMisses,
    winkFixes: out.winkFixes,
    winkMisses: out.winkMisses,
  });

  it('asks again for a plain result, and takes a wink', async () => {
    const ask = vi.fn(answers(WINK));
    const out = await fixParts([plain()], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(WINK.caption);
    expect(out.dropped).toEqual([WINK_ASKED]);
    expect(counts(out)).toEqual({ photoFixes: 0, photoMisses: 0, winkFixes: 1, winkMisses: 0 });
  });

  it('keeps the first answer, with no note, when the second is plain too', async () => {
    const ask = vi.fn(answers(PLAIN));
    const first = plain();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(out.dropped).toEqual([WINK_KEPT]);
    expect(counts(out)).toEqual({ photoFixes: 0, photoMisses: 0, winkFixes: 0, winkMisses: 1 });
  });

  it('a photo word is worse than a plain result', async () => {
    const ask = vi.fn(answers(PLAIN));
    const out = await fixParts([post({ id: 'post-1', ...PHOTO, setup: back })], opts(ask));
    expect(out.posts[0].caption).toBe(PLAIN.caption);
    expect(out.dropped).toEqual([
      { field: 'photo', reason: 'post-1: asked again ("kneels", "mattress")' },
      WINK_KEPT,
    ]);
  });

  it('a plain result is kept over a photo word', async () => {
    const ask = vi.fn(answers(PHOTO));
    const first = plain();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(out.dropped).toEqual([WINK_KEPT]);
  });
});

// docs/specs/posts/answer-wink, amended after the posts-29 recordings: a
// couple post whose wink is about one part of the body is asked for once
// more, as a plain result is.
describe('fixParts, for a couple wink about one part of the body', () => {
  const couple = setupAt('day', {
    reason: 'twoOfYou',
    bodyPart: 'shoulders and neck',
    guests: 'couple',
    therapists: 2,
  });
  const QUESTION = 'Tight shoulders after the Marble Mountains, the two of you? 🌸';
  const STORY = 'Marble Mountains in your shoulders? We come to you 🌸';
  const ONE_PART = {
    caption: `${QUESTION}\n\n🛵 Two therapists come to your Da Nang hotel room. Your shoulders finally drop away from your ears 😊`,
    storyText: STORY,
  };
  const ANOTHER = {
    caption: `${QUESTION}\n\n🛵 Two therapists come to your Da Nang hotel room. Your shoulders forget the climb 😊`,
    storyText: STORY,
  };
  const TOGETHER = {
    caption: `${QUESTION}\n\n🛵 Two therapists come to your Da Nang hotel room. Date night, and nobody climbs another step 😊`,
    storyText: STORY,
  };
  const onePart = () => post({ id: 'post-1', ...ONE_PART, setup: couple });
  const counts = (out: Awaited<ReturnType<typeof fixParts>>) => ({
    winkFixes: out.winkFixes,
    winkMisses: out.winkMisses,
  });

  it('asks again, and takes a wink about the two of them', async () => {
    const ask = vi.fn(answers(TOGETHER));
    const out = await fixParts([onePart()], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(TOGETHER.caption);
    expect(out.dropped).toEqual([
      {
        field: 'wink',
        reason: 'post-1: asked again ("Your shoulders finally drop away from your ears")',
      },
    ]);
    expect(counts(out)).toEqual({ winkFixes: 1, winkMisses: 0 });
  });

  it('keeps the first text, with no note, when the second is about one part too', async () => {
    const ask = vi.fn(answers(ANOTHER));
    const first = onePart();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(out.dropped).toEqual([
      { field: 'wink', reason: 'post-1: "Your shoulders finally drop away from your ears"' },
    ]);
    expect(counts(out)).toEqual({ winkFixes: 0, winkMisses: 1 });
  });

  it("never asks again for a part's wink in a post for one guest", async () => {
    const ask = vi.fn(answers(TOGETHER));
    const solo = setupAt('day', { reason: 'dayOut', bodyPart: 'shoulders and neck' });
    await fixParts([post({ id: 'post-1', ...ANOTHER, setup: solo })], opts(ask));
    expect(ask).not.toHaveBeenCalled();
  });
});

// docs/specs/posts/answer-wink, amended after the second posts-29 recordings:
// an answer with a sentence past 12 words is asked for once more.
describe('fixParts, for a sentence past 12 words', () => {
  const couple = setupAt('day', {
    reason: 'twoOfYou',
    bodyPart: 'shoulders and neck',
    guests: 'couple',
    therapists: 2,
  });
  const QUESTION = 'Did both of you climb the Marble Mountains this afternoon? 🌺';
  const FIRST = 'Two therapists arrive at your Da Nang hotel room right now.';
  const STORY = 'Marble Mountains today? Two therapists come to you 🌺';
  const answer = (wink: string) => ({
    caption: `${QUESTION}\n\n🛵 ${FIRST} ${wink} 😊`,
    storyText: STORY,
  });
  // 15 words.
  const LONG = answer(
    'You and your partner can see who holds more tension in the shoulders and neck',
  );
  // 9 words.
  const SHORT = answer('You two can compare notes on who needed it most');
  // 15 words again.
  const STILL_LONG = answer(
    'You and your partner can finally find out who holds more tension after the climb',
  );
  // No wink: as flat as a long sentence.
  const ONE_PART = answer('Your shoulders finally drop');
  const long = () => post({ id: 'post-1', ...LONG, setup: couple });
  const counts = (out: Awaited<ReturnType<typeof fixParts>>) => ({
    wordsFixes: out.wordsFixes,
    wordsMisses: out.wordsMisses,
  });

  it('asks again, and takes an answer whose sentences hold 12 words at most', async () => {
    const ask = vi.fn(answers(SHORT));
    const out = await fixParts([long()], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(SHORT.caption);
    expect(out.replaced).toEqual(['post-1']);
    expect(out.dropped).toEqual([
      { field: 'words', reason: 'post-1: asked again (a sentence of 15 words)' },
    ]);
    expect(counts(out)).toEqual({ wordsFixes: 1, wordsMisses: 0 });
  });

  it('keeps the first text, with no note, when the second holds a long sentence too', async () => {
    const ask = vi.fn(answers(STILL_LONG));
    const first = long();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(out.dropped).toEqual([{ field: 'words', reason: 'post-1: a sentence of 15 words' }]);
    expect(counts(out)).toEqual({ wordsFixes: 0, wordsMisses: 1 });
  });

  it('keeps the first text when the second is as flat: it ends on no wink', async () => {
    const ask = vi.fn(answers(ONE_PART));
    const first = long();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(out.dropped).toEqual([{ field: 'words', reason: 'post-1: a sentence of 15 words' }]);
    expect(out.winkMisses).toBe(0);
    expect(counts(out)).toEqual({ wordsFixes: 0, wordsMisses: 1 });
  });

  it('keeps the first text when the request fails', async () => {
    const ask = vi.fn(async () => {
      throw new Error('cut');
    });
    const first = long();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(counts(out)).toEqual({ wordsFixes: 0, wordsMisses: 1 });
  });

  it('records the long sentence a fresh text brings in', async () => {
    const laptop = setupAt('night', { reason: 'laptop', bodyPart: 'back', look: 'thai' });
    const ASKING = 'Tired back after days of work on a laptop in An Thuong? 🌷';
    const first = post({
      id: 'post-1',
      setup: laptop,
      caption: `${ASKING}\n\n🛵 A therapist comes to your villa tonight. She kneels beside your hip on a floor mattress 😊`,
      storyText: 'Laptop in your back? We come to you 🌷',
    });
    // No word of the photo, and a sentence of 16 words: less flat.
    const fresh = {
      caption: `${ASKING}\n\n🛵 A therapist comes to your villa tonight. The laptop finally gets the whole night off, and so does your tired back after it 😊`,
      storyText: first.storyText,
    };
    const out = await fixParts([first], opts(vi.fn(answers(fresh))));
    expect(out.posts[0].caption).toBe(fresh.caption);
    expect(out.dropped).toEqual([
      { field: 'photo', reason: 'post-1: asked again ("kneels", "mattress")' },
      { field: 'words', reason: 'post-1: a sentence of 16 words' },
    ]);
    expect(counts(out)).toEqual({ wordsFixes: 0, wordsMisses: 1 });
  });

  it('never asks for an answer whose sentences hold 12 words at most', async () => {
    const ask = vi.fn(answers(SHORT));
    const out = await fixParts([post({ id: 'post-1', ...SHORT, setup: couple })], opts(ask));
    expect(ask).not.toHaveBeenCalled();
    expect(out.dropped).toEqual([]);
  });
});

// docs/specs/posts/answer-wink, amended for questions past 12 words.
describe('fixParts, for a question past 12 words', () => {
  const laptop = setupAt('day', { reason: 'laptop', bodyPart: 'arms and hands' });
  const ANSWER =
    '🛵 A therapist comes to your hotel room. Your tired fingers finally get a break from the keyboard 😊';
  const STORY = 'Laptop days in Da Nang? We come to you 🌸';
  const asking = (question: string) => ({ caption: `${question}\n\n${ANSWER}`, storyText: STORY });
  // 14 words, as Sen's recorded offer post.
  const LONG = asking('Stiff arms and hands after days of work on your laptop in Da Nang? 🌸');
  // 10 words.
  const SHORT = asking('Stiff arms and hands after laptop days in Da Nang? 🌸');
  const long = () => post({ id: 'post-1', ...LONG, setup: laptop });
  const counts = (out: Awaited<ReturnType<typeof fixParts>>) => ({
    wordsFixes: out.wordsFixes,
    wordsMisses: out.wordsMisses,
  });

  it('asks again, and takes a question of 12 words at most', async () => {
    const ask = vi.fn(answers(SHORT));
    const out = await fixParts([long()], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(SHORT.caption);
    expect(out.replaced).toEqual(['post-1']);
    expect(out.dropped).toEqual([
      { field: 'words', reason: 'post-1: asked again (a question of 14 words)' },
    ]);
    expect(counts(out)).toEqual({ wordsFixes: 1, wordsMisses: 0 });
  });

  it('fixes a long question and a photo word in one request, each recorded', async () => {
    const PHOTO_ANSWER =
      '🛵 A therapist comes to your hotel room. She kneels beside you on a floor mattress 😊';
    const first = post({
      id: 'post-1',
      caption: `Stiff arms and hands after days of work on your laptop in Da Nang? 🌸\n\n${PHOTO_ANSWER}`,
      storyText: STORY,
      setup: laptop,
    });
    const ask = vi.fn(answers(SHORT));
    const out = await fixParts([first], opts(ask));
    expect(ask).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(SHORT.caption);
    expect(out.dropped).toEqual([
      { field: 'photo', reason: 'post-1: asked again ("kneels", "mattress")' },
      { field: 'words', reason: 'post-1: asked again (a question of 14 words)' },
    ]);
    expect({ photoFixes: out.photoFixes, ...counts(out) }).toEqual({
      photoFixes: 1,
      wordsFixes: 1,
      wordsMisses: 0,
    });
  });

  // Amended after the second final review: asked again for its question
  // alone, a post whose fresh answer doesn't fit keeps its first answer under
  // the fresh question.
  const PHOTO_ANSWER =
    '🛵 A therapist comes to your hotel room. She kneels beside you on a floor mattress 😊';
  const firstQuestionOf = (fresh: Post) => fresh.caption.split('\n\n')[0];
  const splicing = () =>
    vi.fn((first: Post, fresh: Post) => ({
      ...first,
      caption: `${firstQuestionOf(fresh)}\n\n${ANSWER}`,
    }));

  it('takes the fresh question with the first answer when the fresh answer names the photo', async () => {
    const ask = vi.fn(
      answers({
        caption: `Tired arms and hands after laptop days in Da Nang? 🌸\n\n${PHOTO_ANSWER}`,
        storyText: STORY,
      }),
    );
    const withQuestionOf = splicing();
    const out = await fixParts([long()], opts(ask, { withQuestionOf }));
    expect(withQuestionOf).toHaveBeenCalledTimes(1);
    expect(out.posts[0].caption).toBe(
      `Tired arms and hands after laptop days in Da Nang? 🌸\n\n${ANSWER}`,
    );
    expect(out.replaced).toEqual(['post-1']);
    expect(out.dropped).toEqual([
      { field: 'words', reason: 'post-1: asked again (a question of 14 words)' },
    ]);
    expect(out.photoMisses).toBe(0);
  });

  it('keeps a fresh text that fits whole, and splices nothing', async () => {
    const withQuestionOf = splicing();
    const out = await fixParts([long()], opts(vi.fn(answers(SHORT)), { withQuestionOf }));
    expect(withQuestionOf).not.toHaveBeenCalled();
    expect(out.posts[0].caption).toBe(SHORT.caption);
  });

  it('never splices a post asked again for more than its question', async () => {
    const first = post({
      id: 'post-1',
      caption: `Stiff arms and hands after days of work on your laptop in Da Nang? 🌸\n\n${PHOTO_ANSWER}`,
      storyText: STORY,
      setup: laptop,
    });
    const withQuestionOf = splicing();
    const out = await fixParts(
      [first],
      opts(vi.fn(answers({ caption: first.caption, storyText: STORY })), { withQuestionOf }),
    );
    expect(withQuestionOf).not.toHaveBeenCalled();
    expect(out.posts[0]).toEqual(first);
  });

  it('keeps the first text when the second question is as long', async () => {
    const ask = vi.fn(
      answers(
        asking('Stiff arms and tired hands after long days of work on a laptop in Da Nang? 🌸'),
      ),
    );
    const first = long();
    const out = await fixParts([first], opts(ask));
    expect(out.posts[0]).toEqual(first);
    expect(out.dropped).toEqual([{ field: 'words', reason: 'post-1: a question of 14 words' }]);
    expect(counts(out)).toEqual({ wordsFixes: 0, wordsMisses: 1 });
  });
});
