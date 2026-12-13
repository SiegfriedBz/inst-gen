import { describe, expect, test, vi } from 'vitest';
import { type Recording, replayFirstPosts, replayTextModel } from '@/lib/ai/replay';

// docs/specs/posts/answer-wink, amended after the second posts-29
// recordings: `pnpm eval:posts --second` replays a recording's first call,
// and asks the real model for its second requests alone.

const recording = (caption: string): Recording => ({
  modelId: 'gemini-3.5-flash-lite',
  promptVersion: 'posts-29',
  partials: [],
  final: { posts: [{ id: 'post-1', caption }] },
});
const NO_BRAND_READ: Recording = {
  modelId: 'replay',
  promptVersion: 'replay',
  partials: [],
  final: {},
};
const INPUT = { system: 'system', text: 'text' };
const signal = () => new AbortController().signal;

async function finalOf(stream: AsyncIterable<unknown> & { final: Promise<unknown> }) {
  for await (const _partial of stream) {
    // Read to its end.
  }
  return stream.final;
}

// The "real" model of these tests: it answers every posts call the same.
function realModel() {
  const answer = recording('from the real model');
  const real = replayTextModel(NO_BRAND_READ, {
    posts: answer,
    fixes: [answer, answer],
  });
  return {
    real,
    plan: vi.spyOn(real, 'streamPostPlan'),
    rewrite: vi.spyOn(real, 'streamPostRewrite'),
  };
}

describe('replayFirstPosts', () => {
  test('a plan replays the recording, and the rewrites after it go to the real model', async () => {
    const { real, plan, rewrite } = realModel();
    const model = replayFirstPosts(recording('recorded'), real);
    expect(await finalOf(model.streamPostPlan(INPUT, signal()))).toEqual({
      posts: [{ id: 'post-1', caption: 'recorded' }],
    });
    expect(plan).not.toHaveBeenCalled();
    expect(rewrite).not.toHaveBeenCalled();
    for (const _second of [1, 2]) {
      expect(await finalOf(model.streamPostRewrite(INPUT, signal()))).toEqual({
        posts: [{ id: 'post-1', caption: 'from the real model' }],
      });
    }
    expect(plan).not.toHaveBeenCalled();
    expect(rewrite).toHaveBeenCalledTimes(2);
  });

  test('new texts replay the recording too, and the rewrite after them goes to the real model', async () => {
    const { real, rewrite } = realModel();
    const model = replayFirstPosts(recording('recorded'), real);
    expect(await finalOf(model.streamPostRewrite(INPUT, signal()))).toEqual({
      posts: [{ id: 'post-1', caption: 'recorded' }],
    });
    expect(rewrite).not.toHaveBeenCalled();
    expect(await finalOf(model.streamPostRewrite(INPUT, signal()))).toEqual({
      posts: [{ id: 'post-1', caption: 'from the real model' }],
    });
    expect(rewrite).toHaveBeenCalledTimes(1);
  });

  test("every other call is the real model's", async () => {
    const real = replayTextModel(NO_BRAND_READ, { translation: recording('x') });
    const translate = vi.spyOn(real, 'translateCaption');
    const model = replayFirstPosts(recording('recorded'), real);
    await model.translateCaption('Hello', 'vi', signal());
    expect(translate).toHaveBeenCalledTimes(1);
  });
});
