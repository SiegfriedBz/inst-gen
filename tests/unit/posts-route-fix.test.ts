import { beforeEach, describe, expect, test, vi } from 'vitest';
import { type Recording, replayTextModel } from '@/lib/ai/replay';
import { TEXT_MODELS } from '@/lib/ai/text-model';
import type { PlanResult } from '@/lib/posts/batch';
import { readPostsLines } from '@/lib/posts/stream';
import { usageDay } from '@/lib/usage/day';
import { ownerKey, poolKey } from '@/lib/usage/meter';
import { getUsageStore, resetUsageStoreForTests } from '@/lib/usage/store';
import { svargaProfile } from './helpers/brand';
import { modelPost, post, setupAt } from './helpers/posts';

// The three posts routes count a second request in the app's daily pool,
// never in the owner's own counts (docs/specs/posts/text-fits-image, "What it
// costs").

const model = vi.hoisted(() => ({ posts: null as unknown, fixes: [] as unknown[] }));
vi.mock('@/lib/pilot/current-owner', () => ({ getCurrentOwner: async () => 'sen' }));
vi.mock('@/lib/brand/deps', () => ({
  defaultPostsDeps: () => ({
    model: replayTextModel(
      { modelId: 'm', promptVersion: 'p', partials: [], final: {} },
      { posts: model.posts as Recording, fixes: model.fixes as Recording[] },
    ),
  }),
}));

const plan = await import('@/app/api/posts/plan/route');
const rewrite = await import('@/app/api/posts/rewrite/route');
const texts = await import('@/app/api/posts/texts/route');

const answerOf = (posts: unknown[]) => {
  const answer = { posts };
  return { modelId: 'm', promptVersion: 'posts-24', partials: [answer], final: answer };
};
// Svarga's images never show the feet: a text about them names another part.
const FEET = {
  caption:
    'Tired feet after walking around Canggu? 🌸\n\nA therapist comes to your Canggu villa. You rest your feet for the evening.',
  storyText: 'Tired feet? We come to your villa 🌸',
};
const NO_PART = {
  caption:
    'Rain over Canggu and no wish to go out? 🌸\n\nA therapist comes to your villa tonight. You stay in and rest.',
  storyText: 'Rain in Canggu? We come to you 🌸',
};
const second = (id: string) => answerOf([{ id, ...NO_PART, hashtags: [], altText: '' }]);
const backPost = (id: string) =>
  post({
    id,
    caption: 'Old words about your back.',
    setup: setupAt('day', { reason: 'dayOut', bodyPart: 'back', locals: 'Balinese' }),
  });

const request = (path: string, body: unknown) =>
  new Request(`http://localhost/api/posts/${path}`, { method: 'POST', body: JSON.stringify(body) });

async function finalOf(response: Response): Promise<PlanResult> {
  if (!response.body) throw new Error('no body');
  let result: PlanResult | null = null;
  for await (const line of readPostsLines(response.body)) {
    if (line.type === 'final') result = line.result;
  }
  if (!result) throw new Error('no final');
  return result;
}

const day = usageDay(new Date());
const counts = async (action: 'attempts' | 'rewrites' | 'newTexts') => {
  const [pool, owner] = await getUsageStore().read([
    poolKey(day, TEXT_MODELS.posts),
    ownerKey(day, 'sen', action),
  ]);
  return { pool, owner };
};

beforeEach(() => {
  resetUsageStoreForTests();
  vi.spyOn(console, 'info').mockImplementation(() => {});
  delete process.env.TEXT_DAILY_REQUESTS;
});

describe('a second request, in the three posts routes', () => {
  test('a new attempt: two from the pool, one attempt', async () => {
    model.posts = answerOf([{ ...modelPost(0), ...FEET }, modelPost(1)]);
    model.fixes = [second('post-1')];
    const result = await finalOf(
      await plan.POST(request('plan', { profile: svargaProfile(), recent: [] })),
    );
    expect(result.posts[0].caption.startsWith('Rain over Canggu')).toBe(true);
    expect(await counts('attempts')).toEqual({ pool: 2, owner: 1 });
  });

  test('"Write new texts": two from the pool, one new text', async () => {
    model.posts = answerOf([{ id: 'a', ...FEET, hashtags: [], altText: '' }]);
    model.fixes = [second('a')];
    const result = await finalOf(
      await texts.POST(request('texts', { profile: svargaProfile(), post: backPost('a') })),
    );
    expect(result.posts[0].caption.startsWith('Rain over Canggu')).toBe(true);
    expect(await counts('newTexts')).toEqual({ pool: 2, owner: 1 });
  });

  // docs/specs/posts/answer-wink: an answer that describes its photo is asked
  // for once more, the same way.
  test('"Write new texts" for a flat answer: two from the pool, one new text', async () => {
    const flat = {
      caption:
        'Grey skies over Canggu, and no plans to go out? 🌸\n\nA therapist comes to your Canggu villa. She kneels beside your hip on a floor mattress.',
      storyText: 'Grey skies? We come to you 🌸',
    };
    model.posts = answerOf([{ id: 'a', ...flat, hashtags: [], altText: '' }]);
    model.fixes = [second('a')];
    const result = await finalOf(
      await texts.POST(request('texts', { profile: svargaProfile(), post: backPost('a') })),
    );
    expect(result.posts[0].caption.startsWith('Rain over Canggu')).toBe(true);
    expect(await counts('newTexts')).toEqual({ pool: 2, owner: 1 });
  });

  test('"Update captions": two from the pool, one update', async () => {
    model.posts = answerOf([{ id: 'a', ...FEET, hashtags: [], altText: 'x' }]);
    model.fixes = [second('a')];
    const result = await finalOf(
      await rewrite.POST(request('rewrite', { profile: svargaProfile(), posts: [backPost('a')] })),
    );
    expect(result.posts[0].caption.startsWith('Rain over Canggu')).toBe(true);
    expect(await counts('rewrites')).toEqual({ pool: 2, owner: 1 });
  });

  test('texts that fit take one from the pool, as before', async () => {
    model.posts = answerOf([modelPost(0), modelPost(1)]);
    model.fixes = [];
    await finalOf(await plan.POST(request('plan', { profile: svargaProfile(), recent: [] })));
    expect(await counts('attempts')).toEqual({ pool: 1, owner: 1 });
  });

  test('an empty pool: no second request, the first text with its note', async () => {
    process.env.TEXT_DAILY_REQUESTS = `${TEXT_MODELS.posts}=1`;
    model.posts = answerOf([{ ...modelPost(0), ...FEET }, modelPost(1)]);
    model.fixes = [second('post-1')];
    const result = await finalOf(
      await plan.POST(request('plan', { profile: svargaProfile(), recent: [] })),
    );
    expect(result.posts[0].caption.startsWith('Tired feet after walking around Canggu?')).toBe(
      true,
    );
    expect(result.posts[0].unchecked).toContainEqual({ kind: 'part', text: 'feet' });
    expect(await counts('attempts')).toEqual({ pool: 1, owner: 1 });
  });
});
