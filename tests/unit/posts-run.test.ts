import { describe, expect, test } from 'vitest';
import { replayTextModel } from '@/lib/ai/replay';
import { type TextModel, toModelStream } from '@/lib/ai/text-model';
import { profileHash } from '@/lib/posts/input';
import type { PostsLog } from '@/lib/posts/log';
import type { Offer } from '@/lib/posts/offer';
import { planPrompt } from '@/lib/posts/prompt';
import { LOOK_REASONS } from '@/lib/posts/reasons';
import { reasonsNewTextsPrompt, reasonsPlanPrompt } from '@/lib/posts/reasons-prompt';
import { streamNewTexts, streamPlan, streamRewrite } from '@/lib/posts/run';
import { SAMPLES } from '@/lib/posts/samples';
import { dealSetups, seededRandom, setupLine } from '@/lib/posts/setup';
import type { PostsLine } from '@/lib/posts/stream';
import { SITE, svargaProfile } from './helpers/brand';
import { modelPost, planRecording, post, setupAt } from './helpers/posts';

const brand = { modelId: 'm', promptVersion: 'p', partials: [], final: {} };

async function drain(lines: AsyncIterable<PostsLine>): Promise<PostsLine[]> {
  const seen: PostsLine[] = [];
  for await (const line of lines) seen.push(line);
  return seen;
}

function deps(model: TextModel, extra: { timeoutMs?: number; log?: (e: PostsLog) => void } = {}) {
  return { model, random: seededRandom('t'), ...extra };
}

const body = () => ({ profile: svargaProfile(), recent: [] });

// A spa guests go to: no service area, so posts-18 and its set-ups
// (docs/specs/posts/reasons-to-book, "Who it's for").
const atTheSpa = () => ({
  ...svargaProfile(),
  location: { ...svargaProfile().location, serviceArea: null },
});
const spaBody = () => ({ profile: atTheSpa(), recent: [] });

describe('streamPlan', () => {
  // Two suggestions an attempt (docs/specs/posts/two-suggestions).
  test('yields two post lines then a final', async () => {
    const model = replayTextModel(brand, { posts: planRecording(2) });
    const lines = await drain(streamPlan(body(), deps(model), new AbortController().signal));
    expect(lines.map((l) => l.type)).toEqual(['post', 'post', 'final']);
    expect(lines.slice(0, 2).map((l) => (l.type === 'post' ? l.index : -1))).toEqual([0, 1]);
  });

  test('a model that writes six streams two, and the rest is recorded once', async () => {
    const model = replayTextModel(brand, { posts: planRecording(6) });
    const lines = await drain(streamPlan(body(), deps(model), new AbortController().signal));
    expect(lines.filter((l) => l.type === 'post')).toHaveLength(2);
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts.map((p) => p.id)).toEqual(['post-1', 'post-2']);
    expect(final.result.dropped.filter((d) => d.reason === 'more than 2 posts')).toHaveLength(1);
  });

  test('counts price_fixes', async () => {
    const entries: PostsLog[] = [];
    const posts = [0, 1].map((i) => modelPost(i));
    posts[1] = { ...posts[1], type: 'moment', caption: 'Warm oil. Only 350k tonight. Rest well.' };
    const recording = {
      modelId: 'm',
      promptVersion: 'posts-12',
      partials: posts.map((_, i) => ({ posts: posts.slice(0, i + 1) })),
      final: { posts },
    };
    const model = replayTextModel(brand, { posts: recording });
    const lines = await drain(
      streamPlan(
        body(),
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts[1].caption).not.toContain('350k');
    expect(entries[0].priceFixes).toBe(1);
  });

  test('a post line comes as soon as the next post starts', async () => {
    const recording = planRecording();
    let consumed = 0;
    const inner = replayTextModel(brand, { posts: recording });
    const model: TextModel = {
      ...inner,
      streamPostPlan(input, signal) {
        const stream = inner.streamPostPlan(input, signal);
        async function* counted() {
          for await (const partial of stream) {
            consumed += 1;
            yield partial;
          }
          return await stream.final;
        }
        return toModelStream(counted());
      },
    };
    const lines = streamPlan(body(), deps(model), new AbortController().signal);
    const first = await lines.next();
    expect(first.value).toMatchObject({ type: 'post', index: 0 });
    expect(consumed).toBeLessThanOrEqual(2);
    await lines.return(undefined);
  });

  test('final carries the prompt version, the model and the profile hash', async () => {
    const model = replayTextModel(brand, { posts: planRecording() });
    // A spa guests go to keeps the other businesses' prompt: posts-26 since
    // docs/specs/posts/christmas-code, posts-23 before it, since
    // docs/specs/posts/christmas-offer, posts-19 before it, since
    // docs/specs/posts/normal-bodies (docs/specs/posts/reasons-to-book).
    const lines = await drain(streamPlan(spaBody(), deps(model), new AbortController().signal));
    const final = lines.at(-1);
    expect(final).toMatchObject({
      type: 'final',
      result: {
        promptVersion: 'posts-26',
        model: 'gemini-3.5-flash-lite',
        profileHash: profileHash(atTheSpa()),
      },
    });
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts).toHaveLength(2);
    expect(final.result.posts[0].cta).toBe(
      '👉 Book Your Wellness on WhatsApp today: +6281234567890',
    );
    expect(final.result.posts[0].hashtags).toEqual(['canggu', 'balimassage', 'aftersurf']);
  });

  test('a busy model ends with model_busy', async () => {
    const model = replayTextModel(brand, { error: 'busy' });
    const lines = await drain(streamPlan(body(), deps(model), new AbortController().signal));
    expect(lines).toEqual([{ type: 'error', code: 'model_busy' }]);
  });

  test('a model past the cut-off ends with model_timeout', async () => {
    const model = replayTextModel(brand, { posts: planRecording(), hang: true });
    const lines = await drain(
      streamPlan(body(), deps(model, { timeoutMs: 50 }), new AbortController().signal),
    );
    expect(lines).toEqual([{ type: 'error', code: 'model_timeout' }]);
  });

  test('any other model error ends with model_failed', async () => {
    const model = replayTextModel(brand, { error: 'failed' });
    const lines = await drain(streamPlan(body(), deps(model), new AbortController().signal));
    expect(lines).toEqual([{ type: 'error', code: 'model_failed' }]);
  });

  // The spec's scenario "A call to action in the story text" (amended 2026-10-27).
  test('a call to action goes from the story text, counted story_ctas=1', async () => {
    const entries: PostsLog[] = [];
    const one = {
      ...modelPost(0),
      caption: 'Warm oil and slow hands after a day in Canggu. 🌸',
      storyText: 'Professional massage in your room. 🌸 Book on WhatsApp.',
    };
    const recording = {
      modelId: 'm',
      promptVersion: 'posts-5',
      partials: [{ posts: [one] }],
      final: { posts: [one] },
    };
    const model = replayTextModel(brand, { posts: recording });
    const lines = await drain(
      streamPlan(
        body(),
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts[0].storyText).toBe('Professional massage in your room 🌸');
    expect(final.result.dropped).toContainEqual({
      field: 'story',
      reason: 'post-1: story text removed "Book on WhatsApp."',
    });
    expect(entries[0].storyCtas).toBe(1);
  });

  // The spec's scenario "Code fixes a spa's emojis".
  test('one fixed story text counts emoji_fixes=1', async () => {
    const entries: PostsLog[] = [];
    const one = {
      ...modelPost(0),
      caption: 'Warm oil and slow hands after a day in Canggu. 🌸',
      storyText: 'Relax tonight 💆 in your room!',
    };
    const recording = {
      modelId: 'm',
      promptVersion: 'posts-5',
      partials: [{ posts: [one] }],
      final: { posts: [one] },
    };
    const model = replayTextModel(brand, { posts: recording });
    const lines = await drain(
      streamPlan(
        body(),
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts[0].storyText).toBe('Relax tonight in your room! 🌸');
    expect(final.result.dropped.filter((d) => d.field === 'emoji')).toEqual([
      { field: 'emoji', reason: 'post-1: story text removed 💆, added 🌸' },
    ]);
    expect(entries[0].emojiFixes).toBe(1);
  });

  test("a spa's plan and rewrite ask for flowers, another business's don't", async () => {
    const systems: string[] = [];
    const inner = replayTextModel(brand, { posts: planRecording() });
    const model: TextModel = {
      ...inner,
      streamPostPlan(input, signal) {
        systems.push(input.system);
        return inner.streamPostPlan(input, signal);
      },
      streamPostRewrite(input, signal) {
        systems.push(input.system);
        return inner.streamPostRewrite(input, signal);
      },
    };
    const bakery = { ...svargaProfile(), category: 'bakery' };
    await drain(streamPlan(body(), deps(model), new AbortController().signal));
    await drain(
      streamPlan({ profile: bakery, recent: [] }, deps(model), new AbortController().signal),
    );
    await drain(
      streamRewrite(
        { profile: svargaProfile(), posts: [post({ id: 'a' })] },
        deps(model),
        new AbortController().signal,
      ),
    );
    // The spa's prompts name the flowers: posts-21 asks for one after the
    // question (docs/specs/posts/clear-structure); the bakery's never.
    expect(systems.map((system) => system.includes('🌸 🌺 🌼 🌷 🪷'))).toEqual([true, false, true]);
  });

  test("the model's input holds no WhatsApp number", async () => {
    const inner = replayTextModel(brand, { posts: planRecording() });
    let seen = '';
    const model: TextModel = {
      ...inner,
      streamPostPlan(input, signal) {
        seen = input.system + input.text;
        return inner.streamPostPlan(input, signal);
      },
    };
    await drain(streamPlan(body(), deps(model), new AbortController().signal));
    expect(seen).not.toContain('+6281234567890');
    expect(seen).toContain('Svarga');
  });

  test('logs one entry without captions', async () => {
    const entries: PostsLog[] = [];
    const model = replayTextModel(brand, { posts: planRecording() });
    await drain(
      streamPlan(
        body(),
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      host: 'svargabalimassage.com',
      kind: 'plan',
      kept: 2,
      outcome: 'final',
    });
    expect(JSON.stringify(entries[0])).not.toContain('Caption');
  });
  test('counts story cuts and emoji fixes in its log entry', async () => {
    const entries: PostsLog[] = [];
    const recording = planRecording();
    const second = recording.final.posts[1] as ReturnType<typeof modelPost> & {
      storyText?: string;
    };
    second.storyText = `${'Calm tonight. '.repeat(10)}Wake up light! 🌺`;
    const model = replayTextModel(brand, { posts: recording });
    await drain(
      streamPlan(
        body(),
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    // Svarga is a spa: the two captions gain a flower, and the cut story text too.
    expect(entries[0]).toMatchObject({ storyCuts: 1, emojiFixes: 3 });
  });
});

describe('streamRewrite', () => {
  test('keeps image prompts and rewrites captions', async () => {
    const originals = [
      post({ id: 'a', imagePrompt: 'Deck at dusk' }),
      post({ id: 'b', type: 'tip', scene: 'detail', imagePrompt: 'A glass' }),
    ];
    const answer = {
      posts: [
        { id: 'a', caption: 'New caption a.', hashtags: ['canggu'], altText: 'Alt a' },
        { id: 'b', caption: 'New caption b.', hashtags: ['tip'], altText: 'Alt b' },
      ],
    };
    const recording = { modelId: 'm', promptVersion: 'posts-1', partials: [answer], final: answer };
    const model = replayTextModel(brand, { posts: recording });
    const lines = await drain(
      streamRewrite(
        { profile: svargaProfile(), posts: originals },
        deps(model),
        new AbortController().signal,
      ),
    );
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts.map((p) => [p.imagePrompt, p.caption])).toEqual([
      // Svarga is a spa: code adds its flower (docs/specs/posts/story-text).
      ['Deck at dusk', 'New caption a 🌸'],
      ['A glass', 'New caption b 🌸'],
    ]);
  });
});

// docs/specs/platform/easier-to-use, "New texts for a suggestion".
describe('streamNewTexts', () => {
  const texts = (posts: unknown[]) => {
    const answer = { posts };
    const recording = { modelId: 'm', promptVersion: 'posts-1', partials: [answer], final: answer };
    return replayTextModel(brand, { posts: recording });
  };
  const newBody = () => ({
    profile: svargaProfile(),
    post: post({ id: 'a', imagePrompt: 'Deck at dusk' }),
    other: post({ id: 'b', caption: 'The other caption.' }),
  });

  test('ends on one post with new words', async () => {
    const model = texts([
      { id: 'a', caption: 'New caption.', hashtags: ['x'], altText: 'x', storyText: 'New story.' },
    ]);
    const lines = await drain(streamNewTexts(newBody(), deps(model), new AbortController().signal));
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts).toHaveLength(1);
    expect(final.result.posts[0]).toMatchObject({
      id: 'a',
      imagePrompt: 'Deck at dusk',
      caption: 'New caption 🌸',
      storyText: 'New story 🌸',
    });
  });

  test('an answer with no caption ends in model_failed', async () => {
    const lines = await drain(
      streamNewTexts(newBody(), deps(texts([])), new AbortController().signal),
    );
    expect(lines).toEqual([{ type: 'error', code: 'model_failed' }]);
  });

  test('its log line says kind=texts', async () => {
    const entries: PostsLog[] = [];
    const model = texts([{ id: 'a', caption: 'New.', hashtags: [], altText: 'x' }]);
    await drain(
      streamNewTexts(
        newBody(),
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    expect(entries.map((e) => [e.kind, e.outcome])).toEqual([['texts', 'final']]);
  });
});

describe('an old post', () => {
  test('a rewrite keeps a post saved without a set-up', async () => {
    const answer = {
      posts: [{ id: 'a', caption: 'New caption a.', hashtags: ['canggu'], altText: 'Alt a' }],
    };
    const recording = { modelId: 'm', promptVersion: 'posts-1', partials: [answer], final: answer };
    const model = replayTextModel(brand, { posts: recording });
    const lines = await drain(
      streamRewrite(
        { profile: svargaProfile(), posts: [post({ id: 'a' })] },
        deps(model),
        new AbortController().signal,
      ),
    );
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts[0].caption).toBe('New caption a 🌸');
    expect('setup' in final.result.posts[0]).toBe(false);
  });
});

describe('the special offer', () => {
  const offer: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    until: '2026-10-27',
    lastDay: 'Tuesday 27 October',
  };

  function threeOffers() {
    const posts = Array.from({ length: 6 }, (_, i) => modelPost(i));
    posts[2] = { ...posts[2], type: 'offer', caption: 'Now 10% off, until 27 Oct!' };
    return {
      modelId: 'm',
      promptVersion: 'posts-3',
      partials: posts.map((_, i) => ({ posts: posts.slice(0, i + 1) })),
      final: { posts },
    };
  }

  test('both offer posts carry it; a third post is cut', async () => {
    const model = replayTextModel(brand, { posts: threeOffers() });
    const lines = await drain(
      streamPlan({ ...body(), offer }, deps(model), new AbortController().signal),
    );
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts.map((p) => p.offer === true)).toEqual([true, true]);
    expect(final.result.dropped).toContainEqual({ field: 'posts', reason: 'more than 2 posts' });
    expect(final.result.offer).toEqual(offer);
  });

  test('counts offer_fixes, but not a post without a treatment', async () => {
    const entries: PostsLog[] = [];
    const model = replayTextModel(brand, { posts: threeOffers() });
    await drain(
      streamPlan(
        { ...body(), offer },
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    // Posts 1 and 2 lack the offer line and a story text: 2 added, 2 stories set.
    expect(entries[0].offerFixes).toBe(4);
  });

  // docs/specs/posts/day-and-night-copy: the six recorded captions share
  // their last sentence, and hold no word of the other time of day.
  test('counts repeats and light misses', async () => {
    const entries: PostsLog[] = [];
    const model = replayTextModel(brand, { posts: planRecording() });
    await drain(
      streamPlan(
        body(),
        deps(model, { log: (e) => entries.push(e) }),
        new AbortController().signal,
      ),
    );
    expect(entries[0].repeats).toBe(1);
    expect(entries[0].lightMisses).toBe(0);
  });

  test('without an offer, no post carries one', async () => {
    const model = replayTextModel(brand, { posts: planRecording() });
    const lines = await drain(streamPlan(body(), deps(model), new AbortController().signal));
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts.some((p) => p.offer)).toBe(false);
    expect(final.result.offer).toBeUndefined();
  });

  test("a rewrite checks the posts with the batch's offer", async () => {
    const recording = {
      modelId: 'm',
      promptVersion: 'posts-3',
      partials: [],
      final: {
        posts: [{ id: 'a', caption: '15% off, until 27 Oct.', hashtags: ['bali'], altText: 'x' }],
      },
    };
    const model = replayTextModel(brand, { posts: recording });
    const lines = await drain(
      streamRewrite(
        { profile: svargaProfile(), posts: [post({ id: 'a', offer: true })], offer },
        deps(model),
        new AbortController().signal,
      ),
    );
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    expect(final.result.posts[0].offer).toBe(true);
    expect(final.result.posts[0].unchecked).toContainEqual({ kind: 'offer', text: '15%' });
  });
});

describe('the image set-ups', () => {
  const dealt = () => dealSetups(atTheSpa(), undefined, seededRandom('t'));

  function recordingOf(posts: ReturnType<typeof modelPost>[]) {
    return {
      modelId: 'm',
      promptVersion: 'posts-4',
      partials: posts.map((_, i) => ({ posts: posts.slice(0, i + 1) })),
      final: { posts },
    };
  }

  async function finalOf(recording: ReturnType<typeof planRecording>) {
    const model = replayTextModel(brand, { posts: recording });
    const lines = await drain(streamPlan(spaBody(), deps(model), new AbortController().signal));
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    return { lines, result: final.result };
  }

  test('set-up n goes to the n-th streamed post', async () => {
    const { result } = await finalOf(planRecording());
    expect(result.posts.map((p) => p.setup)).toEqual(dealt());
  });

  test("the post's scene is its set-up's, whatever the model wrote", async () => {
    const { result } = await finalOf(planRecording());
    expect(result.posts.map((p) => p.scene)).toEqual(dealt().map((s) => s.scene));
  });

  test('a dropped post takes its set-up with it; the post after it has none', async () => {
    const posts = Array.from({ length: 3 }, (_, i) => modelPost(i));
    posts[1] = { ...posts[1], type: 'banana' };
    const { result } = await finalOf(recordingOf(posts));
    expect(result.posts).toHaveLength(2);
    expect(result.posts[0].setup).toEqual(dealt()[0]);
    expect(result.posts[1].setup).toBeUndefined();
  });

  test('a third post is never streamed and is cut', async () => {
    const { lines, result } = await finalOf(planRecording(3));
    expect(lines.filter((l) => l.type === 'post')).toHaveLength(2);
    expect(result.posts).toHaveLength(2);
    expect(result.dropped).toContainEqual({ field: 'posts', reason: 'more than 2 posts' });
  });

  test('a plan of one post uses set-up 1', async () => {
    const { result } = await finalOf(planRecording(1));
    expect(result.posts.map((p) => p.setup)).toEqual(dealt().slice(0, 1));
  });

  test("the model's text holds the set-ups", async () => {
    let text = '';
    const inner = replayTextModel(brand, { posts: planRecording() });
    const model: TextModel = {
      ...inner,
      streamPostPlan(input, signal) {
        text = input.text;
        return inner.streamPostPlan(input, signal);
      },
    };
    await drain(streamPlan(spaBody(), deps(model), new AbortController().signal));
    expect(text).toContain('### Image set-ups');
    expect(text).toContain(`1. ${setupLine(dealt()[0])}`);
  });

  test('the image prompts are checked against their set-ups', async () => {
    const { result } = await finalOf(planRecording());
    expect(result.dropped.some((d) => d.field === 'image')).toBe(true);
  });
});

// docs/specs/posts/reasons-to-book: a spa that comes to its guests.
describe('reasons to book in the runs', () => {
  const signal = () => new AbortController().signal;
  const answerOf = (posts: unknown[]) => {
    const answer = { posts };
    return { modelId: 'm', promptVersion: 'posts-20', partials: [answer], final: answer };
  };
  const planOf = (posts: ReturnType<typeof modelPost>[]) => ({
    modelId: 'm',
    promptVersion: 'posts-20',
    partials: posts.map((_, i) => ({ posts: posts.slice(0, i + 1) })),
    final: { posts },
  });
  function spying(recording: object) {
    const seen: { system: string; text: string }[] = [];
    const inner = replayTextModel(brand, { posts: recording as ReturnType<typeof planRecording> });
    const model: TextModel = {
      ...inner,
      streamPostPlan(input, s) {
        seen.push(input);
        return inner.streamPostPlan(input, s);
      },
      streamPostRewrite(input, s) {
        seen.push(input);
        return inner.streamPostRewrite(input, s);
      },
    };
    return { model, seen };
  }
  async function finalOf(lines: AsyncIterable<PostsLine>) {
    const all = await drain(lines);
    const final = all.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    return final.result;
  }
  const tipped = () => [modelPost(0), { ...modelPost(1), type: 'tip' }];
  const OFFER: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    until: '2026-12-01',
    lastDay: 'Tuesday 1 December',
  };
  const withHighlights = (values: string[], hours = svargaProfile().hours) => ({
    ...svargaProfile(),
    highlights: values.map((value) => ({ value, source: SITE })),
    hours,
  });

  test('a plan with posts-29, its reasons and no facts, and the types code gives', async () => {
    const { model, seen } = spying(planOf(tipped()));
    const entries: PostsLog[] = [];
    const result = await finalOf(
      streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal()),
    );
    // Without the samples of its two reasons (amended 2026-11-23).
    const reasons = result.posts.flatMap((p) => (p.setup?.reason ? [p.setup.reason] : []));
    expect(seen[0].system).toBe(reasonsPlanPrompt(false, true, reasons));
    expect(seen[0].text).toContain('### Reasons');
    // No fact is dealt (docs/specs/posts/clear-structure).
    expect(seen[0].text).not.toContain('### Facts');
    expect(result.promptVersion).toBe('posts-29');
    expect(entries[0].promptVersion).toBe('posts-29');
    expect(result.posts.map((p) => p.type)).toEqual(['offer', 'moment']);
    for (const p of result.posts) expect(p.setup?.reason).toBeDefined();
  });

  test('with an offer, both are offer posts', async () => {
    const { model } = spying(planOf(tipped()));
    const result = await finalOf(streamPlan({ ...body(), offer: OFFER }, deps(model), signal()));
    expect(result.posts.map((p) => p.type)).toEqual(['offer', 'offer']);
  });

  test('a spa guests go to keeps the prompt of other businesses', async () => {
    const { model, seen } = spying(planRecording(2));
    const result = await finalOf(streamPlan(spaBody(), deps(model), signal()));
    expect(seen[0].system).toBe(planPrompt(false, true));
    expect(seen[0].text).toContain('### Questions');
    expect(result.promptVersion).toBe('posts-26');
  });

  test("the recent posts' reasons stay out of the next attempt", async () => {
    const { model } = spying(planRecording(2));
    const recent = [
      { type: 'offer' as const, topic: 'a', reason: 'dayOut' as const },
      { type: 'moment' as const, topic: 'b', reason: 'stayIn' as const },
    ];
    const result = await finalOf(
      streamPlan({ profile: svargaProfile(), recent }, deps(model), signal()),
    );
    const reasons = result.posts.map((p) => p.setup?.reason);
    for (const reason of reasons) expect(reason).toBeDefined();
    expect(reasons).not.toContain('dayOut');
    expect(reasons).not.toContain('stayIn');
  });

  test('the model never sees a highlight that turns a request away', async () => {
    const { model, seen } = spying(planRecording(2));
    const profile = withHighlights([
      'Professional therapeutic massage only',
      'No upfront deposit required',
    ]);
    await drain(streamPlan({ profile, recent: [] }, deps(model), signal()));
    expect(seen[0].text).not.toContain('Professional therapeutic massage only');
  });

  test('no highlight and no hours: a checked batch, and no facts', async () => {
    const { model, seen } = spying(planRecording(2));
    const result = await finalOf(
      streamPlan({ profile: withHighlights([], null), recent: [] }, deps(model), signal()),
    );
    expect(result.posts.length).toBeGreaterThan(0);
    expect(seen[0].text).toContain('### Reasons');
    expect(seen[0].text).not.toContain('### Facts');
    for (const p of result.posts) expect(p.setup?.fact).toBeUndefined();
  });

  test('a caption update gives a post saved with a kind of question a reason its look takes', async () => {
    const [asked, second] = dealSetups(atTheSpa(), undefined, seededRandom('t'));
    const other = { ...second, reason: 'laptop' as const, fact: 'Therapists come to you' };
    delete other.question;
    const posts = [post({ id: 'a', setup: asked }), post({ id: 'b', setup: other })];
    const { model, seen } = spying(
      answerOf([
        { id: 'a', caption: 'New a.', hashtags: [], altText: 'x' },
        { id: 'b', caption: 'New b.', hashtags: [], altText: 'x' },
      ]),
    );
    const result = await finalOf(
      streamRewrite({ profile: svargaProfile(), posts }, deps(model), signal()),
    );
    const reason = result.posts[0].setup?.reason;
    expect(reason).toBeDefined();
    expect(LOOK_REASONS[asked.look]).toContain(reason);
    expect(reason).not.toBe('laptop');
    expect(seen[0].text).toContain(`"reason": "${reason}"`);
    // A saved fact is never sent again (docs/specs/posts/clear-structure).
    expect(seen[0].text).not.toContain('"fact"');
    expect(result.posts[1].setup?.fact).toBeUndefined();
  });

  test('a saved fact is never sent again, and none is dealt', async () => {
    const gone = 'Free travel in our core areas';
    const posts = [post({ id: 'a', setup: setupAt('day', { fact: gone }) })];
    const { model, seen } = spying(
      answerOf([{ id: 'a', caption: 'New a.', hashtags: [], altText: 'x' }]),
    );
    const result = await finalOf(
      streamRewrite({ profile: svargaProfile(), posts }, deps(model), signal()),
    );
    expect(seen[0].text).not.toContain(gone);
    expect(seen[0].text).not.toContain('"fact"');
    expect(result.posts[0].setup?.fact).toBeUndefined();
  });

  test('a post with no set-up goes as it is', async () => {
    const { model, seen } = spying(
      answerOf([{ id: 'a', caption: 'New a.', hashtags: [], altText: 'x' }]),
    );
    const result = await finalOf(
      streamRewrite(
        { profile: svargaProfile(), posts: [post({ id: 'a' })] },
        deps(model),
        signal(),
      ),
    );
    expect(seen[0].system.startsWith('The owner changed')).toBe(true);
    expect(seen[0].system).toContain('Who reads these posts');
    expect(seen[0].text).not.toContain('"reason"');
    expect(result.posts[0].setup).toBeUndefined();
  });

  // The review of 2026-11-23: a post saved before reasons reaches posts-20
  // without posts-18's type, topic or kind of question.
  const sentPosts = (text: string, heading: string) => {
    const start = text.indexOf(`${heading}\n`) + heading.length + 1;
    const end = text.indexOf('\n\n###', start);
    return JSON.parse(text.slice(start, end === -1 ? undefined : end));
  };

  test('an old tip post goes to a caption update with its reason, not its type, topic or kind', async () => {
    const [asked] = dealSetups(atTheSpa(), undefined, seededRandom('t'));
    const old = post({
      id: 'a',
      type: 'tip',
      topic: 'Drink water after your massage',
      setup: { ...asked, question: 'sore' },
    });
    const { model, seen } = spying(
      answerOf([{ id: 'a', caption: 'New a.', hashtags: [], altText: 'x' }]),
    );
    const result = await finalOf(
      streamRewrite({ profile: svargaProfile(), posts: [old] }, deps(model), signal()),
    );
    const [sent] = sentPosts(seen[0].text, '### Posts');
    expect(sent.reason).toBeDefined();
    for (const key of ['type', 'topic', 'question']) expect(key in sent).toBe(false);
    expect(seen[0].text).not.toContain('Drink water');
    expect(result.posts[0].setup?.question).toBeUndefined();
  });

  test("new texts for a post saved with a kind of question: a reason its look takes, never the other's", async () => {
    const [asked, second] = dealSetups(atTheSpa(), undefined, seededRandom('t'));
    const mine = post({ id: 'a', type: 'local', topic: 'Old topic', setup: asked });
    const other = post({
      id: 'b',
      caption: 'The other caption.',
      setup: { ...second, question: undefined, reason: 'laptop' },
    });
    const { model, seen } = spying(
      answerOf([
        { id: 'a', caption: 'New caption.', hashtags: [], altText: '', storyText: 'New story.' },
      ]),
    );
    const result = await finalOf(
      streamNewTexts({ profile: svargaProfile(), post: mine, other }, deps(model), signal()),
    );
    const sent = sentPosts(seen[0].text, '### Post');
    expect(LOOK_REASONS[asked.look]).toContain(sent.reason);
    expect(sent.reason).not.toBe('laptop');
    for (const key of ['type', 'topic', 'question']) expect(key in sent).toBe(false);
    expect(result.posts[0].setup?.reason).toBe(sent.reason);
    expect(result.posts[0].setup?.question).toBeUndefined();
  });

  // The amendment of 2026-11-23: never a post's own reason's sample.
  const sampleOf = (reason: string) => SAMPLES.find((s) => s.reason === reason)?.caption ?? '';

  test("a plan's prompt lacks the samples of both its reasons", async () => {
    const { model, seen } = spying(planOf(tipped()));
    const result = await finalOf(streamPlan(body(), deps(model), signal()));
    const reasons = result.posts.map((p) => p.setup?.reason ?? '');
    expect(reasons).toHaveLength(2);
    for (const reason of reasons) expect(seen[0].system).not.toContain(sampleOf(reason));
    const others = SAMPLES.filter((s) => !reasons.includes(s.reason));
    for (const other of others) expect(seen[0].system).toContain(other.caption);
  });

  test("a caption update lacks the sent posts' reasons' samples; new texts only the post's own", async () => {
    const mine = post({ id: 'a', setup: setupAt('day', { reason: 'laptop' }) });
    const other = post({
      id: 'b',
      caption: 'The other.',
      setup: setupAt('night', { reason: 'stayIn' }),
    });
    const rewrite = spying(
      answerOf([
        { id: 'a', caption: 'New a.', hashtags: [], altText: 'x' },
        { id: 'b', caption: 'New b.', hashtags: [], altText: 'x' },
      ]),
    );
    await finalOf(
      streamRewrite(
        { profile: svargaProfile(), posts: [mine, other] },
        deps(rewrite.model),
        signal(),
      ),
    );
    expect(rewrite.seen[0].system).not.toContain(sampleOf('laptop'));
    expect(rewrite.seen[0].system).not.toContain(sampleOf('stayIn'));
    const texts = spying(answerOf([{ id: 'a', caption: 'New.', hashtags: [], altText: '' }]));
    await finalOf(
      streamNewTexts({ profile: svargaProfile(), post: mine, other }, deps(texts.model), signal()),
    );
    expect(texts.seen[0].system).not.toContain(sampleOf('laptop'));
    expect(texts.seen[0].system).toContain(sampleOf('stayIn'));
  });

  test('new texts keep the reason, and take no fact', async () => {
    const profile = withHighlights([
      'Free travel in Canggu',
      'No upfront deposit for villas and hotels',
      'WhatsApp replies in ~5 mins',
    ]);
    const mine = post({
      id: 'a',
      setup: setupAt('day', { reason: 'laptop', fact: 'Free travel in Canggu' }),
    });
    const other = post({
      id: 'b',
      caption: 'The other caption.',
      setup: setupAt('night', {
        reason: 'stayIn',
        fact: 'No upfront deposit for villas and hotels',
      }),
    });
    const { model, seen } = spying(
      answerOf([
        { id: 'a', caption: 'New caption.', hashtags: [], altText: '', storyText: 'New story.' },
      ]),
    );
    const result = await finalOf(
      streamNewTexts({ profile, post: mine, other }, deps(model), signal()),
    );
    expect(result.posts[0].setup?.reason).toBe('laptop');
    expect(result.posts[0].setup?.fact).toBeUndefined();
    expect(seen[0].text).not.toContain('"fact"');
  });
});

// docs/specs/posts/text-fits-image: a text that names another part of the
// body than its image is asked for once more, and keeps a note otherwise.
describe('a text that names another part of the body than its image', () => {
  const signal = () => new AbortController().signal;
  const answerOf = (posts: unknown[]) => {
    const answer = { posts };
    return { modelId: 'm', promptVersion: 'posts-24', partials: [answer], final: answer };
  };
  const planOf = (posts: ReturnType<typeof modelPost>[]) => ({
    modelId: 'm',
    promptVersion: 'posts-24',
    partials: posts.map((_, i) => ({ posts: posts.slice(0, i + 1) })),
    final: { posts },
  });
  // Svarga's one offering is a plain massage: its images show the back, the
  // shoulders and neck, the legs or the arms and hands, never the feet. So a
  // text about the feet names another part whatever the deal.
  const FEET = {
    caption:
      'Tired feet after walking around Canggu? 🌸\n\nA therapist comes to your Canggu villa. You rest your feet for the evening.',
    storyText: 'Tired feet? We come to your villa 🌸',
  };
  // A text that names no part fits any image.
  const NO_PART = {
    caption:
      'Rain over Canggu and no wish to go out? 🌸\n\nA therapist comes to your villa tonight. You stay in and rest.',
    storyText: 'Rain in Canggu? We come to you 🌸',
  };
  const NOTE = { kind: 'part', text: 'feet' };
  const footPlan = () => planOf([{ ...modelPost(0), ...FEET }, modelPost(1)]);
  const second = (id: string, texts = NO_PART) =>
    answerOf([{ id, ...texts, hashtags: [], altText: '' }]);

  // The model's calls, as the run makes them.
  function counting(recording: object, fixes?: object[], delayMs?: number) {
    const calls: { kind: 'plan' | 'rewrite'; system: string; text: string }[] = [];
    const inner = replayTextModel(brand, {
      posts: recording as ReturnType<typeof planRecording>,
      ...(fixes ? { fixes: fixes as ReturnType<typeof planRecording>[] } : {}),
      ...(delayMs ? { delayMs } : {}),
    });
    const model: TextModel = {
      ...inner,
      streamPostPlan(input, s) {
        calls.push({ kind: 'plan', ...input });
        return inner.streamPostPlan(input, s);
      },
      streamPostRewrite(input, s) {
        calls.push({ kind: 'rewrite', ...input });
        return inner.streamPostRewrite(input, s);
      },
    };
    return { model, calls };
  }
  const finalOf = (lines: PostsLine[]) => {
    const final = lines.at(-1);
    if (final?.type !== 'final') throw new Error('no final');
    return final.result;
  };

  test('a new attempt asks once more for that post, and never shows its first text', async () => {
    const { model, calls } = counting(footPlan(), [second('post-1')]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal()),
    );
    expect(lines.map((l) => l.type)).toEqual(['post', 'final']);
    expect(lines[0]).toMatchObject({ type: 'post', index: 1, post: { id: 'post-2' } });
    const result = finalOf(lines);
    const [fixed, other] = result.posts;
    expect(fixed.caption.startsWith('Rain over Canggu and no wish to go out? 🌸')).toBe(true);
    expect(fixed.storyText).toBe(NO_PART.storyText);
    expect(fixed.unchecked).toEqual([]);
    // The image, its set-up, the hashtags and the alt text stay.
    expect(fixed.setup?.reason).toBeDefined();
    expect(fixed.imagePrompt).toBe(modelPost(0).imagePrompt);
    expect(fixed.hashtags).toEqual(['canggu', 'balimassage', 'aftersurf']);
    expect(fixed.altText).toBe(modelPost(0).altText);
    expect(other.id).toBe('post-2');
    expect(result.dropped).toContainEqual({
      field: 'part',
      reason: `post-1: asked again ("feet" on an image of the ${fixed.setup?.bodyPart})`,
    });
    // One second request: the one "Write new texts" makes, for that post.
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite']);
    expect(calls[1].system).toBe(
      reasonsNewTextsPrompt(false, true, fixed.setup?.reason ? [fixed.setup.reason] : []),
    );
    expect(calls[1].text).toContain('"captionNow": "Tired feet after walking around Canggu? 🌸');
    expect(calls[1].text).toContain(`"bodyPart": "${fixed.setup?.bodyPart}"`);
    expect(calls[1].text).toContain('### Other post');
    // Asked again for another part only: no photo words to leave out.
    expect(calls[1].text).not.toContain('### Asked again');
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({
      kind: 'plan',
      partFixes: 1,
      partMisses: 0,
      outcome: 'final',
    });
  });

  test('a second text that names another part too leaves the first, with its note', async () => {
    const again = {
      caption:
        'Sore feet after the markets of Canggu? 🌸\n\nA therapist comes to your villa and you rest.',
      storyText: 'Sore feet? We come to you 🌸',
    };
    const { model, calls } = counting(footPlan(), [second('post-1', again)]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal()),
    );
    const result = finalOf(lines);
    const [kept] = result.posts;
    expect(kept.caption.startsWith('Tired feet after walking around Canggu? 🌸')).toBe(true);
    expect(kept.storyText).toBe(FEET.storyText);
    expect(kept.unchecked).toContainEqual(NOTE);
    expect(kept.storyUnchecked).toContainEqual(NOTE);
    expect(result.dropped).toContainEqual({
      field: 'part',
      reason: `post-1: "feet" on an image of the ${kept.setup?.bodyPart}`,
    });
    // Never a third.
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite']);
    // The log counts the captions' notes, as before: this one is one of them.
    expect(entries[0]).toMatchObject({ partFixes: 0, partMisses: 1, flags: 1 });
  });

  test('a second request that fails never fails the attempt', async () => {
    // No recorded second request: the replayed model fails it.
    const { model, calls } = counting(footPlan());
    const lines = await drain(streamPlan(body(), deps(model), signal()));
    expect(lines.map((l) => l.type)).toEqual(['post', 'final']);
    const [kept, other] = finalOf(lines).posts;
    expect(kept.unchecked).toContainEqual(NOTE);
    expect(other.unchecked).toEqual([]);
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite']);
  });

  // Its question still names the feet: a wrong part is worse than a flat line.
  // A question kept is no reason by itself (docs/specs/posts/answer-wink,
  // amended after the last two requests).
  test('a second answer whose question still names another part is not taken', async () => {
    const same = {
      caption: FEET.caption.replace('You rest your feet', 'You rest'),
      storyText: 'x 🌸',
    };
    const { model } = counting(footPlan(), [second('post-1', same)]);
    const [kept] = finalOf(await drain(streamPlan(body(), deps(model), signal()))).posts;
    expect(kept.caption.startsWith('Tired feet after walking around Canggu? 🌸')).toBe(true);
    expect(kept.unchecked).toContainEqual(NOTE);
  });

  test('texts that fit are shown as they come, with no second request', async () => {
    const { model, calls } = counting(planRecording(2));
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal()),
    );
    expect(lines.map((l) => l.type)).toEqual(['post', 'post', 'final']);
    expect(calls.map((c) => c.kind)).toEqual(['plan']);
    expect(entries[0]).toMatchObject({ partFixes: 0, partMisses: 0 });
  });

  test('both posts of an attempt are asked for, one after the other', async () => {
    const both = planOf([
      { ...modelPost(0), ...FEET },
      {
        ...modelPost(1),
        caption:
          'Aching feet after a day in Seminyak? 🌺\n\nA therapist comes to your villa. Your feet rest tonight.',
        storyText: 'Aching feet? We come to you 🌺',
      },
    ]);
    const later = {
      caption:
        'Kids asleep and nobody to mind them? 🌺\n\nA therapist comes to your villa. You never leave the room.',
      storyText: 'Kids asleep? We come to you 🌺',
    };
    const { model, calls } = counting(both, [second('post-1'), second('post-2', later)]);
    const lines = await drain(streamPlan(body(), deps(model), signal()));
    expect(lines.map((l) => l.type)).toEqual(['final']);
    const result = finalOf(lines);
    expect(result.posts.map((p) => p.caption.split('?')[0])).toEqual([
      'Rain over Canggu and no wish to go out',
      'Kids asleep and nobody to mind them',
    ]);
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite', 'rewrite']);
    // The second is asked beside the first as fixed.
    expect(calls[2].text).toContain('### Other post\nCaption: Rain over Canggu');
  });

  test('an offer post keeps its line first after a second request', async () => {
    const offer: Offer = {
      kind: 'discount',
      percent: 10,
      treatments: ['Balinese massage'],
      until: '2026-12-01',
      lastDay: 'Tuesday 1 December',
    };
    const { model, calls } = counting(footPlan(), [second('post-1')]);
    const result = finalOf(await drain(streamPlan({ ...body(), offer }, deps(model), signal())));
    const [fixed] = result.posts;
    expect(fixed.offer).toBe(true);
    const [line, question] = fixed.caption.split('\n\n');
    expect(
      line.startsWith('10% off our 90-minute Balinese massage, until Tuesday 1 December'),
    ).toBe(true);
    expect(question.startsWith('Rain over Canggu and no wish to go out?')).toBe(true);
    expect(fixed.unchecked.filter((f) => f.kind === 'part')).toEqual([]);
    expect(calls[1].text).toContain('### Special offer');
  });

  test("the app's pool is empty: no second request, the note", async () => {
    const { model, calls } = counting(footPlan(), [second('post-1')]);
    const takeFix = async () => false;
    const result = finalOf(await drain(streamPlan(body(), { ...deps(model), takeFix }, signal())));
    expect(calls.map((c) => c.kind)).toEqual(['plan']);
    expect(result.posts[0].unchecked).toContainEqual(NOTE);
  });

  test("a second request counts in the app's pool once", async () => {
    let taken = 0;
    const takeFix = async () => {
      taken += 1;
      return true;
    };
    const { model } = counting(footPlan(), [second('post-1')]);
    await drain(streamPlan(body(), { ...deps(model), takeFix }, signal()));
    expect(taken).toBe(1);
  });

  test("no second request with under 5 seconds left of the step's time", async () => {
    // Two partials, 300 ms each: about 4.8 of the step's 5.4 seconds are left.
    const { model, calls } = counting(footPlan(), [second('post-1')], 300);
    const lines = await drain(streamPlan(body(), deps(model, { timeoutMs: 5_400 }), signal()));
    expect(lines.at(-1)?.type).toBe('final');
    expect(calls.map((c) => c.kind)).toEqual(['plan']);
    expect(finalOf(lines).posts[0].unchecked).toContainEqual(NOTE);
  });

  test('the owner leaves during the second request: no final, and no error', async () => {
    const gone = new AbortController();
    const inner = replayTextModel(brand, {
      posts: footPlan() as ReturnType<typeof planRecording>,
      fixes: [second('post-1') as ReturnType<typeof planRecording>],
    });
    const model: TextModel = {
      ...inner,
      streamPostRewrite(input, s) {
        gone.abort();
        return inner.streamPostRewrite(input, s);
      },
    };
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), gone.signal),
    );
    expect(lines.map((l) => l.type)).toEqual(['post']);
    expect(entries[0].outcome).toBe('aborted');
  });

  const backPost = (id: string, caption = 'Old words about your back.') =>
    post({
      id,
      caption,
      setup: setupAt('day', { reason: 'dayOut', bodyPart: 'back', locals: 'Balinese' }),
    });
  const LEGS = {
    caption:
      'Sore legs after the surf at Echo Beach? 🌸\n\nA therapist comes to your Canggu villa. She works your legs loose.',
    storyText: 'Surf in your legs? We come to you 🌸',
  };
  const BACK = {
    caption:
      'Sore back after the surf at Echo Beach? 🌸\n\nA therapist comes to your Canggu villa. She works your back loose.',
    storyText: 'Surf in your back? We come to you 🌸',
  };

  test('"Write new texts" asks once more by itself, in one step', async () => {
    const { model, calls } = counting(second('a', LEGS), [second('a', BACK)]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamNewTexts(
        { profile: svargaProfile(), post: backPost('a'), other: backPost('b') },
        deps(model, { log: (e) => entries.push(e) }),
        signal(),
      ),
    );
    const [fresh] = finalOf(lines).posts;
    expect(fresh.caption.startsWith('Sore back after the surf at Echo Beach? 🌸')).toBe(true);
    expect(fresh.storyText).toBe(BACK.storyText);
    expect(fresh.unchecked).toEqual([]);
    expect(calls.map((c) => c.kind)).toEqual(['rewrite', 'rewrite']);
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ kind: 'texts', partFixes: 1, partMisses: 0 });
  });

  // docs/specs/posts/answer-wink: an answer that describes its photo is asked
  // for once more, as a text that names another part.
  const FLAT_ANSWER =
    'A therapist comes to your Canggu villa. She kneels beside your hip on a floor mattress.';

  test('an answer that describes its photo is asked again, and never shown', async () => {
    const GREY = {
      caption: `Grey skies over Canggu, and no plans to go out? 🌸\n\n${FLAT_ANSWER}`,
      storyText: 'Grey skies? We come to you 🌸',
    };
    const flatPlan = planOf([{ ...modelPost(0), ...GREY }, modelPost(1)]);
    const { model, calls } = counting(flatPlan, [second('post-1')]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal()),
    );
    expect(lines.map((l) => l.type)).toEqual(['post', 'final']);
    expect(lines[0]).toMatchObject({ type: 'post', post: { id: 'post-2' } });
    const result = finalOf(lines);
    expect(result.posts[0].caption.startsWith('Rain over Canggu and no wish to go out? 🌸')).toBe(
      true,
    );
    expect(result.posts[0].unchecked).toEqual([]);
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite']);
    expect(result.dropped).toContainEqual({
      field: 'photo',
      reason: 'post-1: asked again ("kneels", "mattress")',
    });
    // The second request says what to leave out (the first posts-27
    // recordings: asked again without it, the model kept "warm oil").
    expect(calls[1].text).toContain(
      '### Asked again\nIts answer says what the photo shows: "kneels", "mattress". Its new answer names none of it, and its second sentence is a wink.',
    );
    expect(entries[0]).toMatchObject({
      photoFixes: 1,
      photoMisses: 0,
      partFixes: 0,
      partMisses: 0,
    });
  });

  // docs/specs/posts/answer-wink, amended after the posts-29 recordings.
  test("a photo at the end of the answer's first sentence goes, with no second request", async () => {
    const GREY = {
      caption:
        'Grey skies over Canggu, and no plans to go out? 🌸\n\nA therapist comes to your Canggu villa with warm oil. The storm stays outside.',
      storyText: 'Grey skies? We come to you 🌸',
    };
    const { model, calls } = counting(planOf([{ ...modelPost(0), ...GREY }, modelPost(1)]));
    const result = finalOf(await drain(streamPlan(body(), deps(model), signal())));
    expect(calls.map((c) => c.kind)).toEqual(['plan']);
    expect(result.posts[0].caption).toContain(
      '🛵 A therapist comes to your Canggu villa. The storm stays outside 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'photo',
      reason: 'post-1: "with warm oil" taken out',
    });
  });

  // docs/specs/posts/answer-wink, amended for couple posts.
  test('a plain result is asked again, its line under "### Asked again"', async () => {
    const GREY = {
      caption:
        'Grey skies over Canggu, and no plans to go out? 🌸\n\nA therapist comes to your Canggu villa. Your body finally lets go.',
      storyText: 'Grey skies? We come to you 🌸',
    };
    const { model, calls } = counting(planOf([{ ...modelPost(0), ...GREY }, modelPost(1)]), [
      second('post-1'),
    ]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal()),
    );
    expect(lines.map((l) => l.type)).toEqual(['post', 'final']);
    const result = finalOf(lines);
    expect(result.posts[0].caption.startsWith('Rain over Canggu and no wish to go out? 🌸')).toBe(
      true,
    );
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite']);
    expect(calls[1].text).toContain(
      '### Asked again\nIts second sentence is a plain result, no wink: "Your body finally lets go". Its new answer ends on a wink.',
    );
    expect(calls[1].text).not.toContain('what the photo shows');
    expect(result.dropped).toContainEqual({
      field: 'wink',
      reason: 'post-1: asked again ("Your body finally lets go")',
    });
    expect(entries[0]).toMatchObject({ winkFixes: 1, winkMisses: 0, photoFixes: 0 });
  });

  test('"Write new texts" asks once more for an answer that describes its photo', async () => {
    const FLAT = {
      caption: `Stiff back after a long surf at Echo Beach? 🌸\n\n${FLAT_ANSWER}`,
      storyText: BACK.storyText,
    };
    const { model, calls } = counting(second('a', FLAT), [second('a', BACK)]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamNewTexts(
        { profile: svargaProfile(), post: backPost('a'), other: backPost('b') },
        deps(model, { log: (e) => entries.push(e) }),
        signal(),
      ),
    );
    const [fresh] = finalOf(lines).posts;
    expect(fresh.caption.startsWith('Sore back after the surf at Echo Beach? 🌸')).toBe(true);
    expect(calls.map((c) => c.kind)).toEqual(['rewrite', 'rewrite']);
    expect(calls[0].text).not.toContain('### Asked again');
    expect(calls[1].text).toContain('Its answer says what the photo shows: "kneels", "mattress".');
    expect(entries[0]).toMatchObject({ kind: 'texts', photoFixes: 1, photoMisses: 0 });
  });

  // docs/specs/posts/answer-wink, amended after the posts-29 recordings.
  test('"Write new texts" asks a couple post again for a wink about the two of them', async () => {
    const couplePost = post({
      id: 'a',
      caption: 'Old words about your backs.',
      setup: setupAt('day', {
        reason: 'twoOfYou',
        bodyPart: 'back',
        locals: 'Balinese',
        guests: 'couple',
        therapists: 2,
      }),
    });
    const QUESTION = 'Sore backs after the surf at Echo Beach, the two of you? 🌸';
    const ONE_PART = {
      caption: `${QUESTION}\n\nTwo therapists come to your Canggu villa. Your backs forget the waves.`,
      storyText: 'Surf in your backs? We come to you 🌸',
    };
    // A new question too, as the model may write one.
    const TOGETHER = {
      caption: `Surf in both your backs after Echo Beach? 🌸\n\nTwo therapists come to your Canggu villa. Tomorrow's waves can wait for both of you.`,
      storyText: ONE_PART.storyText,
    };
    const { model, calls } = counting(second('a', ONE_PART), [second('a', TOGETHER)]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamNewTexts(
        { profile: svargaProfile(), post: couplePost },
        deps(model, { log: (e) => entries.push(e) }),
        signal(),
      ),
    );
    const [fresh] = finalOf(lines).posts;
    expect(fresh.caption).toContain('both of you');
    expect(calls.map((c) => c.kind)).toEqual(['rewrite', 'rewrite']);
    expect(calls[1].text).toContain(
      'Its second sentence is about one part of the body: "Your backs forget the waves". Its new answer ends on a wink about the two of them together.',
    );
    expect(entries[0]).toMatchObject({ kind: 'texts', winkFixes: 1, winkMisses: 0 });
  });

  // docs/specs/posts/answer-wink, amended after the second posts-29 recordings.
  test('"Write new texts" asks again for an answer with a sentence past 12 words', async () => {
    const LONG = {
      caption:
        'Stiff back after a long surf at Echo Beach? 🌸\n\nA therapist comes to your Canggu villa. Your board takes a well-earned break on the rack while your muscles do the same.',
      storyText: BACK.storyText,
    };
    const SHORT = {
      caption:
        'Sore back after the surf at Echo Beach? 🌸\n\nA therapist comes to your Canggu villa. Your board gets the afternoon off too.',
      storyText: BACK.storyText,
    };
    const { model, calls } = counting(second('a', LONG), [second('a', SHORT)]);
    const entries: PostsLog[] = [];
    const lines = await drain(
      streamNewTexts(
        { profile: svargaProfile(), post: backPost('a'), other: backPost('b') },
        deps(model, { log: (e) => entries.push(e) }),
        signal(),
      ),
    );
    const result = finalOf(lines);
    expect(result.posts[0].caption).toContain('Your board gets the afternoon off too');
    expect(calls.map((c) => c.kind)).toEqual(['rewrite', 'rewrite']);
    expect(calls[0].text).not.toContain('### Asked again');
    expect(calls[1].text).toContain(
      '### Asked again\nIts answer has a sentence of 15 words: "Your board takes a well-earned break on the rack while your muscles do the same". Its new answer says the same in sentences of at most 12 words, and still ends on a wink.',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'a: asked again (a sentence of 15 words)',
    });
    expect(entries[0]).toMatchObject({ kind: 'texts', wordsFixes: 1, wordsMisses: 0 });
  });

  // docs/specs/posts/answer-wink, amended after the last two requests: a
  // second request asks again for the answer, not the question.
  const STIFF = 'Stiff back after a long surf at Echo Beach? 🌸';
  const LONG_WINK =
    'A therapist comes to your Canggu villa. Your board takes a well-earned break on the rack while your muscles do the same.';

  test('a post asked again for a sentence past 12 words may keep its question', async () => {
    // A question that names no part: a plan deals its own part of the body.
    const GREY = 'Grey skies over Canggu, and no plans to go out? 🌸';
    const LONG = { caption: `${GREY}\n\n${LONG_WINK}`, storyText: 'Grey skies? We come to you 🌸' };
    const SAME_QUESTION = {
      caption: `${GREY}\n\nA therapist comes to your Canggu villa. The storm stays outside.`,
      storyText: LONG.storyText,
    };
    const { model, calls } = counting(planOf([{ ...modelPost(0), ...LONG }, modelPost(1)]), [
      second('post-1', SAME_QUESTION),
    ]);
    const entries: PostsLog[] = [];
    const result = finalOf(
      await drain(streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal())),
    );
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite']);
    expect(result.posts[0].caption.startsWith(GREY)).toBe(true);
    expect(result.posts[0].caption).toContain(
      '🛵 A therapist comes to your Canggu villa. The storm stays outside 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: asked again (a sentence of 15 words)',
    });
    expect(entries[0]).toMatchObject({ wordsFixes: 1, wordsMisses: 0 });
  });

  test(`"Write new texts": the second answer may keep the first answer's question`, async () => {
    const LONG = { caption: `${STIFF}\n\n${LONG_WINK}`, storyText: BACK.storyText };
    const SAME_QUESTION = {
      caption: `${STIFF}\n\nA therapist comes to your Canggu villa. Your board gets the afternoon off too.`,
      storyText: BACK.storyText,
    };
    const { model, calls } = counting(second('a', LONG), [second('a', SAME_QUESTION)]);
    const result = finalOf(
      await drain(
        streamNewTexts(
          { profile: svargaProfile(), post: backPost('a'), other: backPost('b') },
          deps(model),
          signal(),
        ),
      ),
    );
    expect(calls.map((c) => c.kind)).toEqual(['rewrite', 'rewrite']);
    expect(result.posts[0].caption.startsWith(STIFF)).toBe(true);
    expect(result.posts[0].caption).toContain('Your board gets the afternoon off too');
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'a: asked again (a sentence of 15 words)',
    });
  });

  // docs/specs/posts/answer-wink, amended for questions past 12 words.
  test('a question past 12 words is asked again, its answer kept', async () => {
    const LONG_QUESTION =
      'Grey skies over Canggu tonight, and no plans at all to go out in the rain?';
    const ANSWER = 'A therapist comes to your Canggu villa. The storm stays outside.';
    const LONG = {
      caption: `${LONG_QUESTION} 🌸\n\n${ANSWER}`,
      storyText: 'Grey skies? We come to you 🌸',
    };
    const SHORT = {
      caption: `Grey skies over Canggu, and no plans to go out? 🌸\n\n${ANSWER}`,
      storyText: LONG.storyText,
    };
    const { model, calls } = counting(planOf([{ ...modelPost(0), ...LONG }, modelPost(1)]), [
      second('post-1', SHORT),
    ]);
    const entries: PostsLog[] = [];
    const result = finalOf(
      await drain(streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal())),
    );
    expect(calls.map((c) => c.kind)).toEqual(['plan', 'rewrite']);
    expect(calls[1].text).toContain(
      `### Asked again\nIts question has 16 words: "${LONG_QUESTION}". Its new question asks the same in at most 12 words, and its answer stays as it is.`,
    );
    expect(
      result.posts[0].caption.startsWith('Grey skies over Canggu, and no plans to go out? 🌸'),
    ).toBe(true);
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: asked again (a question of 16 words)',
    });
    expect(entries[0]).toMatchObject({ wordsFixes: 1, wordsMisses: 0 });
  });

  test('"Write new texts" asks again for a question past 12 words', async () => {
    const BOARD = 'A therapist comes to your Canggu villa. Your board gets the afternoon off too.';
    const LONG = {
      caption: `Stiff back after a long day of surfing the big waves at Echo Beach in Canggu? 🌸\n\n${BOARD}`,
      storyText: BACK.storyText,
    };
    const SHORT = {
      caption: `Sore back after the surf at Echo Beach? 🌸\n\n${BOARD}`,
      storyText: BACK.storyText,
    };
    const { model, calls } = counting(second('a', LONG), [second('a', SHORT)]);
    const result = finalOf(
      await drain(
        streamNewTexts(
          { profile: svargaProfile(), post: backPost('a'), other: backPost('b') },
          deps(model),
          signal(),
        ),
      ),
    );
    expect(calls.map((c) => c.kind)).toEqual(['rewrite', 'rewrite']);
    expect(calls[1].text).toContain(
      'Its question has 16 words: "Stiff back after a long day of surfing the big waves at Echo Beach in Canggu?". Its new question asks the same in at most 12 words, and its answer stays as it is.',
    );
    expect(result.posts[0].caption.startsWith('Sore back after the surf at Echo Beach? 🌸')).toBe(
      true,
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'a: asked again (a question of 16 words)',
    });
  });

  // Amended after the second final review.
  test('a fresh answer naming the photo leaves the fresh question over the first answer', async () => {
    const ANSWER = 'A therapist comes to your Canggu villa. The storm stays outside.';
    const LONG = {
      caption: `Grey skies over Canggu tonight, and no plans at all to go out in the rain? 🌸\n\n${ANSWER}`,
      storyText: 'Grey skies? We come to you 🌸',
    };
    const PHOTO = {
      caption:
        'Grey skies over Canggu, and no plans to go out? 🌸\n\nA therapist comes to your Canggu villa. She kneels beside you on a floor mattress.',
      storyText: LONG.storyText,
    };
    const { model } = counting(planOf([{ ...modelPost(0), ...LONG }, modelPost(1)]), [
      second('post-1', PHOTO),
    ]);
    const result = finalOf(await drain(streamPlan(body(), deps(model), signal())));
    expect(result.posts[0].caption).toBe(
      'Grey skies over Canggu, and no plans to go out? 🌸\n\n🛵 A therapist comes to your Canggu villa. The storm stays outside 😊',
    );
    expect(result.dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: asked again (a question of 16 words)',
    });
    expect(result.dropped.filter((d) => d.field === 'photo')).toEqual([]);
  });

  test('"Write new texts" keeps a text that still names another part, with its note', async () => {
    const { model, calls } = counting(second('a', LEGS), [second('a', LEGS)]);
    const [fresh] = finalOf(
      await drain(
        streamNewTexts({ profile: svargaProfile(), post: backPost('a') }, deps(model), signal()),
      ),
    ).posts;
    expect(fresh.caption.startsWith('Sore legs after the surf at Echo Beach? 🌸')).toBe(true);
    expect(fresh.unchecked).toContainEqual({ kind: 'part', text: 'legs' });
    expect(fresh.storyUnchecked).toContainEqual({ kind: 'part', text: 'legs' });
    expect(calls).toHaveLength(2);
  });

  // From the final review: the second answer is checked against the words the
  // owner asked to replace, not only against the first answer.
  test('"Write new texts" never gives back the words the owner asked to replace', async () => {
    // The same question as the post has now, with another answer.
    const now = backPost('a', 'Sore back after the surf at Echo Beach? 🌸\n\n🛵 Other words 😊');
    const { model, calls } = counting(second('a', LEGS), [second('a', BACK)]);
    const [fresh] = finalOf(
      await drain(streamNewTexts({ profile: svargaProfile(), post: now }, deps(model), signal())),
    ).posts;
    expect(calls).toHaveLength(2);
    expect(fresh.caption.startsWith('Sore legs after the surf at Echo Beach? 🌸')).toBe(true);
    expect(fresh.unchecked).toContainEqual({ kind: 'part', text: 'legs' });
  });

  test('"Write new texts" never gives back the same caption, word for word', async () => {
    // The caption as the checks leave it, taken from a first run.
    const first = counting(second('a', BACK));
    const [written] = finalOf(
      await drain(
        streamNewTexts(
          { profile: svargaProfile(), post: backPost('a') },
          deps(first.model),
          signal(),
        ),
      ),
    ).posts;
    const now = backPost('a', written.caption);
    const { model } = counting(second('a', LEGS), [second('a', BACK)]);
    const [fresh] = finalOf(
      await drain(streamNewTexts({ profile: svargaProfile(), post: now }, deps(model), signal())),
    ).posts;
    expect(fresh.caption).not.toBe(now.caption);
    expect(fresh.caption.startsWith('Sore legs after the surf at Echo Beach? 🌸')).toBe(true);
    expect(fresh.unchecked).toContainEqual({ kind: 'part', text: 'legs' });
  });

  test('"Update captions" asks once more for the post that names another part only', async () => {
    const answer = answerOf([
      { id: 'a', ...BACK, hashtags: [], altText: 'x' },
      { id: 'b', ...LEGS, hashtags: [], altText: 'x' },
    ]);
    const { model, calls } = counting(answer, [second('b', NO_PART)]);
    const entries: PostsLog[] = [];
    const result = finalOf(
      await drain(
        streamRewrite(
          { profile: svargaProfile(), posts: [backPost('a'), backPost('b')] },
          deps(model, { log: (e) => entries.push(e) }),
          signal(),
        ),
      ),
    );
    expect(calls.map((c) => c.kind)).toEqual(['rewrite', 'rewrite']);
    expect(calls[1].text).toContain('"id": "b"');
    expect(result.posts[0].caption.startsWith('Sore back after the surf')).toBe(true);
    expect(result.posts[1].caption.startsWith('Rain over Canggu and no wish to go out?')).toBe(
      true,
    );
    expect(entries[0]).toMatchObject({ kind: 'rewrite', partFixes: 1, partMisses: 0 });
  });

  // From the final review: after a second request, the records and the log
  // describe the text the owner gets, not the one that went.
  test('the records follow the text that replaced the first', async () => {
    const first = {
      caption:
        'Tired feet after a long walk? 🌸\n\nA therapist comes to you. It is IDR 990k tonight.',
      storyText: 'Tired feet? We come to you 🌸',
    };
    const priced = {
      caption:
        'Rain over Canggu and no wish to go out? 🌸\n\nA therapist comes to your villa tonight. It is IDR 450k for 90 minutes.',
      storyText: 'Rain in Canggu? We come to you 🌸',
    };
    const { model } = counting(planOf([{ ...modelPost(0), ...first }, modelPost(1)]), [
      second('post-1', priced),
    ]);
    const entries: PostsLog[] = [];
    const result = finalOf(
      await drain(streamPlan(body(), deps(model, { log: (e) => entries.push(e) }), signal())),
    );
    const reasons = result.dropped.map((d) => d.reason);
    // Nothing about the text that went: its price, and no place named.
    expect(reasons.filter((r) => r.includes('990k'))).toEqual([]);
    expect(reasons).not.toContain('post-1 names no place');
    // The second text's own record.
    expect(
      reasons.filter((r) => r.startsWith('post-1: price removed') && r.includes('450k')),
    ).toHaveLength(1);
    expect(entries[0].priceFixes).toBe(1);
    // What was said of the image prompt and of the other post stays, once.
    expect(reasons.filter((r) => r.endsWith('in the image prompt')).length).toBeGreaterThan(0);
    expect(new Set(reasons).size).toBe(reasons.length);
    expect(reasons).toContain(
      `post-1: asked again ("feet" on an image of the ${result.posts[0].setup?.bodyPart})`,
    );
  });

  test('a record about the two posts together is read again on the final texts', async () => {
    // Both first texts end on a sentence that starts with "You"; the second
    // text of post 1 doesn't.
    const one = {
      caption:
        'Tired feet after walking around Canggu? 🌸\n\nA therapist comes to your Canggu villa. You rest your feet for the evening.',
      storyText: 'Tired feet? We come to your villa 🌸',
    };
    const two = {
      ...modelPost(1),
      caption:
        'Kids asleep in your Canggu villa? 🌺\n\nA therapist comes to your room. You never leave the villa.',
      storyText: 'Kids asleep? We come to you 🌺',
    };
    const after = {
      caption:
        'Rain over Canggu and no wish to go out? 🌸\n\nA therapist comes to your villa tonight. Then the evening is yours.',
      storyText: 'Rain in Canggu? We come to you 🌸',
    };
    const plan = planOf([{ ...modelPost(0), ...one }, two]);
    const unfixed = finalOf(
      await drain(streamPlan(body(), deps(counting(plan).model), signal())),
    ).dropped.map((d) => d.reason);
    expect(unfixed).toContain('endings start with "You" in post-1, post-2');
    const fixed = finalOf(
      await drain(
        streamPlan(body(), deps(counting(plan, [second('post-1', after)]).model), signal()),
      ),
    ).dropped.map((d) => d.reason);
    expect(fixed.filter((r) => r.startsWith('endings start with'))).toEqual([]);
  });

  test('"Write new texts": the records follow the second text too', async () => {
    const priced = { ...LEGS, caption: `${LEGS.caption} It is IDR 990k tonight.` };
    const { model } = counting(second('a', priced), [second('a', BACK)]);
    const result = finalOf(
      await drain(
        streamNewTexts(
          { profile: svargaProfile(), post: backPost('a'), other: backPost('b') },
          deps(model),
          signal(),
        ),
      ),
    );
    const reasons = result.dropped.map((d) => d.reason);
    expect(reasons.filter((r) => r.includes('990k'))).toEqual([]);
    expect(new Set(reasons).size).toBe(reasons.length);
  });

  test('a spa its guests come to: no text is read, no second request, no note', async () => {
    const { model, calls } = counting(footPlan(), [second('post-1')]);
    const lines = await drain(streamPlan(spaBody(), deps(model), signal()));
    expect(lines.map((l) => l.type)).toEqual(['post', 'post', 'final']);
    expect(calls.map((c) => c.kind)).toEqual(['plan']);
    for (const p of finalOf(lines).posts) {
      expect(p.unchecked.filter((f) => f.kind === 'part')).toEqual([]);
    }
  });
});

// The replayed model's second requests (docs/specs/posts/text-fits-image,
// "Testing it"): a fixture keeps them beside its plan.
describe('a replayed model with second requests', () => {
  const recording = (caption: string) => {
    const answer = { posts: [{ id: 'a', caption, hashtags: [], altText: '' }] };
    return { modelId: 'm', promptVersion: 'p', partials: [answer], final: answer };
  };
  const input = { system: 's', text: 't' };
  const signal = () => new AbortController().signal;

  test('the first posts call replays the recording, the next ones the second requests, in order', async () => {
    const model = replayTextModel(brand, {
      posts: recording('first'),
      fixes: [recording('second'), recording('third')],
    });
    const captions: string[] = [];
    for (let i = 0; i < 3; i += 1) {
      const stream = model.streamPostRewrite(input, signal());
      for await (const _ of stream) {
        // read to the end
      }
      captions.push((await stream.final).posts[0].caption);
    }
    expect(captions).toEqual(['first', 'second', 'third']);
  });

  test('a second request with none recorded fails', async () => {
    const model = replayTextModel(brand, { posts: recording('first') });
    const first = model.streamPostPlan(input, signal());
    for await (const _ of first) {
      // read to the end
    }
    const again = model.streamPostRewrite(input, signal());
    await expect(
      (async () => {
        for await (const _ of again) {
          // read to the end
        }
      })(),
    ).rejects.toThrow('no recorded second request');
  });
});
