import { ModelError, type ModelStream, TEXT_MODELS, type TextModel } from '@/lib/ai/text-model';
import { describeModelError } from '@/lib/brand/read-log';
import {
  type Dropped,
  type ModelPost,
  type NewTextsBody,
  type PlanBody,
  type PlanResult,
  POSTS_LIMITS,
  type Post,
  type PostsErrorCode,
  type RewriteBody,
} from './batch';
import {
  carries,
  checkNewTexts,
  checkPlan,
  checkPost,
  checkRewrite,
  MORE_POSTS,
  setupFlags,
} from './checks';
import { isSpa } from './emoji';
import { postsPromptInput } from './facts';
import { postsModelInput, profileHash } from './input';
import type { PostsLog } from './log';
import type { Offer } from './offer';
import { fixParts, type SecondAsk } from './part-fix';
import { partFault, treatmentNames } from './parts';
import {
  newTextsPrompt,
  newTextsUserText,
  POSTS_PROMPT_VERSION,
  planPrompt,
  planUserText,
  rewritePrompt,
  rewriteUserText,
} from './prompt';
import { comesToGuests, dealReasonSetups, newTextsPost, withReasons } from './reasons';
import {
  REASONS_PROMPT_VERSION,
  reasonsNewTextsPrompt,
  reasonsPlanPrompt,
  reasonsRewritePrompt,
} from './reasons-prompt';
import { dealSetups, type Reason, type Setup } from './setup';
import type { PostsLine } from './stream';

// The post plan and its rewrite, end to end: one streamed model call, each
// post checked as soon as it is complete, the batch checked at the end
// (docs/specs/posts/generate-copy). No retry: a retry spends free quota. One
// exception, for a business that comes to its guests: a post whose text
// names another part of the body than its image is asked for once more
// (docs/specs/posts/text-fits-image, "The second request").

export type PostsDeps = {
  model: TextModel;
  // The model the TextModel calls, for the final line and the log.
  modelId?: string;
  timeoutMs?: number;
  log?: (entry: PostsLog) => void;
  // Deals the image set-ups; seeded in tests and evals.
  random?: () => number;
  // One from the app's daily pool of text requests, for a second request;
  // false when it is empty. Without it, a second request is always made.
  takeFix?: () => Promise<boolean>;
};

export const POSTS_TIMEOUT_MS = 60_000;

// The reasons some set-ups have: the prompt shows none of their samples
// (docs/specs/posts/reasons-to-book, amended 2026-11-23).
function reasonsOf(setups: readonly Setup[]): Reason[] {
  return setups.flatMap((setup) => (setup.reason ? [setup.reason] : []));
}

// posts-20 for a business that comes to its guests, posts-19 for any other
// (docs/specs/posts/reasons-to-book, "What the model gets").
export function promptVersionFor(profile: PlanBody['profile']): string {
  return comesToGuests(profile) ? REASONS_PROMPT_VERSION : POSTS_PROMPT_VERSION;
}

function errorCode(error: unknown): PostsErrorCode {
  return error instanceof ModelError && error.kind === 'busy' ? 'model_busy' : 'model_failed';
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}

type Step<T> = {
  kind: PostsLog['kind'];
  open: (signal: AbortSignal) => ModelStream<T>;
  // The posts complete in a partial: all but the last, which may still grow.
  complete: (partial: T, done: boolean) => ModelPost[] | null;
  finish: (final: T, streamed: Post[], dropped: Dropped[]) => { posts: Post[]; dropped: Dropped[] };
  // The second request, for a business that comes to its guests only.
  ask?: SecondAsk;
};

// The second request for a post whose text names another part than its
// image: the one "Write new texts" makes, for the same image, read to its
// end and checked as new texts are. A failure is the caller's to catch.
function secondAsk(
  body: { profile: PlanBody['profile']; offer?: Offer },
  input: Parameters<typeof newTextsUserText>[0],
  spa: boolean,
  deps: PostsDeps,
): SecondAsk {
  return async (post, other, signal) => {
    const stream = deps.model.streamPostRewrite(
      {
        system: reasonsNewTextsPrompt(!!body.offer, spa, reasonsOf(post.setup ? [post.setup] : [])),
        text: newTextsUserText(input, post, other, body.offer),
      },
      signal,
    );
    for await (const _partial of stream) {
      // Read to its end: the final answer comes with the last partial.
    }
    return checkNewTexts(await stream.final, post, other, body.profile, body.offer).posts[0];
  };
}

async function* run<T>(
  profile: PlanBody['profile'],
  step: Step<T>,
  deps: PostsDeps,
  signal: AbortSignal,
  offer?: Offer,
  setups?: Setup[],
): AsyncGenerator<PostsLine> {
  const started = Date.now();
  const timeout = AbortSignal.timeout(deps.timeoutMs ?? POSTS_TIMEOUT_MS);
  const stepSignal = AbortSignal.any([signal, timeout]);
  const model = deps.modelId ?? TEXT_MODELS.posts;
  const entry: PostsLog = {
    host: hostOf(profile.siteUrl),
    kind: step.kind,
    model,
    promptVersion: promptVersionFor(profile),
    kept: 0,
    flags: 0,
    storyCuts: 0,
    storyCtas: 0,
    emojiFixes: 0,
    offerFixes: 0,
    priceFixes: 0,
    repeats: 0,
    lightMisses: 0,
    partFixes: 0,
    partMisses: 0,
    modelMs: null,
    totalMs: 0,
    outcome: 'aborted',
  };
  const streamed: Post[] = [];
  const dropped: Dropped[] = [];
  let seen = 0;
  // Offer posts kept so far: the first two carry the special offer.
  let offerPosts = 0;
  const treatments = treatmentNames(profile);
  function* emit(raws: ModelPost[]): Generator<PostsLine> {
    for (; seen < raws.length; seen += 1) {
      // An attempt keeps two posts (docs/specs/posts/two-suggestions): the
      // rest are never shown, and recorded once.
      if (streamed.length >= POSTS_LIMITS.posts) {
        if (!dropped.includes(MORE_POSTS)) dropped.push(MORE_POSTS);
        continue;
      }
      const type = raws[seen].type.trim().toLowerCase();
      const context = offer
        ? { offer, carries: type === 'offer' && carries('offer', offerPosts) }
        : undefined;
      // Set-up n belongs to the n-th post as streamed, dropped or not.
      const checked = checkPost(raws[seen], profile, `post-${seen + 1}`, context, setups?.[seen]);
      if (checked.post?.type === 'offer') offerPosts += 1;
      dropped.push(...checked.dropped);
      if (!checked.post) continue;
      dropped.push(...setupFlags(checked.post));
      streamed.push(checked.post);
      // A post whose text names another part than its image isn't shown until
      // that is settled: the owner never sees a text about to be replaced.
      if (step.ask && partFault(checked.post, treatments)) continue;
      yield { type: 'post', index: streamed.length - 1, post: checked.post };
    }
  }
  try {
    const stream = step.open(stepSignal);
    // The timeout must end a model that never answers.
    const stopped = new Promise<never>((_resolve, reject) => {
      stepSignal.addEventListener('abort', () => reject(stepSignal.reason), { once: true });
    });
    stopped.catch(() => {});
    const iterator = stream[Symbol.asyncIterator]();
    for (;;) {
      const next = await Promise.race([iterator.next(), stopped]);
      if (next.done) break;
      const complete = step.complete(next.value as T, false);
      if (complete) yield* emit(complete);
    }
    const final = await Promise.race([stream.final, stopped]);
    entry.modelMs = Date.now() - started;
    const all = step.complete(final, true);
    if (all) yield* emit(all);
    const checked = step.finish(final, streamed, dropped);
    // The second requests run inside what is left of the step's time
    // (decision 0005), and never fail it.
    const deadline = started + (deps.timeoutMs ?? POSTS_TIMEOUT_MS);
    const fixed = step.ask
      ? await fixParts(checked.posts, {
          treatments,
          ask: step.ask,
          msLeft: () => deadline - Date.now(),
          take: deps.takeFix,
          signal,
        })
      : { posts: checked.posts, dropped: [], fixes: 0, misses: 0 };
    // The owner left during a second request: there is nobody to answer.
    if (signal.aborted) return;
    entry.partFixes = fixed.fixes;
    entry.partMisses = fixed.misses;
    const result: PlanResult = {
      posts: fixed.posts,
      dropped: [...checked.dropped, ...fixed.dropped],
      promptVersion: promptVersionFor(profile),
      model,
      profileHash: profileHash(profile),
      ...(offer ? { offer } : {}),
    };
    entry.kept = result.posts.length;
    entry.flags = result.posts.reduce((n, p) => n + p.unchecked.length, 0);
    entry.storyCuts = result.dropped.filter(
      (d) => d.field === 'story' && d.reason.includes(' cut from '),
    ).length;
    entry.storyCtas = result.dropped.filter(
      (d) => d.field === 'story' && d.reason.includes(' story text removed "'),
    ).length;
    entry.emojiFixes = result.dropped.filter((d) => d.field === 'emoji').length;
    // A post without a treatment is left as written: not a fix.
    entry.offerFixes = result.dropped.filter(
      (d) => d.field === 'offer' && !d.reason.endsWith('no treatment for the offer line'),
    ).length;
    entry.priceFixes = result.dropped.filter((d) => d.field === 'price').length;
    entry.repeats = result.dropped.filter(
      (d) => d.field === 'mix' && /^(first sentence|last sentence|story text) "/.test(d.reason),
    ).length;
    entry.lightMisses = result.dropped.filter((d) => d.field === 'light').length;
    entry.outcome = 'final';
    yield { type: 'final', result };
  } catch (error) {
    if (signal.aborted) return;
    const code = timeout.aborted ? 'model_timeout' : errorCode(error);
    entry.outcome = code;
    entry.error = describeModelError(error);
    yield { type: 'error', code };
  } finally {
    entry.totalMs = Date.now() - started;
    deps.log?.(entry);
  }
}

export function streamPlan(
  body: PlanBody,
  deps: PostsDeps,
  signal: AbortSignal,
): AsyncGenerator<PostsLine> {
  const random = deps.random ?? Math.random;
  const spa = isSpa(body.profile.category);
  // A business that comes to its guests gets reasons to book, facts and the
  // posts-20 prompt (docs/specs/posts/reasons-to-book); any other, posts-19.
  const guests = comesToGuests(body.profile);
  const input = guests ? postsPromptInput(body.profile) : postsModelInput(body.profile);
  const setups = guests
    ? dealReasonSetups(body.profile, body.offer, random, body.recent)
    : dealSetups(body.profile, body.offer, random);
  // Its types are code's: post 1 an offer post, post 2 a moment post, both
  // offer posts with an offer.
  const typed = (posts: ModelPost[]) =>
    guests
      ? posts.map((post, i) => ({ ...post, type: i === 0 || body.offer ? 'offer' : 'moment' }))
      : posts;
  return run(
    body.profile,
    {
      kind: 'plan',
      open: (s) =>
        deps.model.streamPostPlan(
          {
            system: guests
              ? reasonsPlanPrompt(!!body.offer, spa, reasonsOf(setups))
              : planPrompt(!!body.offer, spa),
            text: planUserText(input, body.recent, body.offer, setups),
          },
          s,
        ),
      complete: (partial, done) => {
        const posts = typed((partial.posts ?? []) as ModelPost[]);
        return done ? posts : posts.slice(0, -1);
      },
      finish: (_final, streamed, dropped) => checkPlan(streamed, dropped, body.profile, body.offer),
      ...(guests ? { ask: secondAsk(body, input, spa, deps) } : {}),
    },
    deps,
    signal,
    body.offer,
    setups,
  );
}

export function streamRewrite(
  body: RewriteBody,
  deps: PostsDeps,
  signal: AbortSignal,
): AsyncGenerator<PostsLine> {
  const spa = isSpa(body.profile.category);
  const guests = comesToGuests(body.profile);
  const input = guests ? postsPromptInput(body.profile) : postsModelInput(body.profile);
  // Each post keeps its reason, or gets one, and sends no fact
  // (docs/specs/posts/reasons-to-book, "Write new texts, and caption updates";
  // docs/specs/posts/clear-structure).
  const posts = guests ? withReasons(body.posts, deps.random ?? Math.random) : body.posts;
  return run(
    body.profile,
    {
      kind: 'rewrite',
      open: (s) =>
        deps.model.streamPostRewrite(
          {
            system: guests
              ? reasonsRewritePrompt(
                  !!body.offer,
                  spa,
                  reasonsOf(posts.flatMap((p) => (p.setup ? [p.setup] : []))),
                )
              : rewritePrompt(!!body.offer, spa),
            text: rewriteUserText(input, posts, body.offer),
          },
          s,
        ),
      // A rewrite's posts are only shown once all are checked.
      complete: () => null,
      finish: (final) => checkRewrite(final, posts, body.profile, body.offer),
      ...(guests ? { ask: secondAsk(body, input, spa, deps) } : {}),
    },
    deps,
    signal,
    body.offer,
  );
}

// New words for one post, its images kept (docs/specs/platform/easier-to-use):
// one call on the rewrite's model method, with a prompt of its own. An answer
// with no usable caption ends in model_failed, so the count comes back.
export function streamNewTexts(
  body: NewTextsBody,
  deps: PostsDeps,
  signal: AbortSignal,
): AsyncGenerator<PostsLine> {
  const spa = isSpa(body.profile.category);
  const guests = comesToGuests(body.profile);
  const input = guests ? postsPromptInput(body.profile) : postsModelInput(body.profile);
  // The post keeps its reason, or gets one, and takes no fact
  // (docs/specs/posts/reasons-to-book, docs/specs/posts/clear-structure).
  const post = guests ? newTextsPost(body.post, body.other, deps.random ?? Math.random) : body.post;
  return run(
    body.profile,
    {
      kind: 'texts',
      open: (s) =>
        deps.model.streamPostRewrite(
          {
            system: guests
              ? reasonsNewTextsPrompt(!!body.offer, spa, reasonsOf(post.setup ? [post.setup] : []))
              : newTextsPrompt(!!body.offer, spa),
            text: newTextsUserText(input, post, body.other, body.offer),
          },
          s,
        ),
      complete: () => null,
      finish: (final) => checkNewTexts(final, post, body.other, body.profile, body.offer),
      // One post is asked for: the attempt's other post goes beside it again.
      ...(guests
        ? {
            ask: (fresh: Post, _alone: Post | undefined, s: AbortSignal) =>
              secondAsk(body, input, spa, deps)(fresh, body.other, s),
          }
        : {}),
    },
    deps,
    signal,
    body.offer,
  );
}
