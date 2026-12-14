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
  batchRecords,
  carries,
  checkNewTexts,
  checkPlan,
  checkPost,
  checkRewrite,
  checkSecondTexts,
  MORE_POSTS,
  setupFlags,
} from './checks';
import { isSpa } from './emoji';
import { postsPromptInput } from './facts';
import { postsModelInput, profileHash } from './input';
import type { PostsLog } from './log';
import { longQuestion, longSentence } from './long-sentence';
import type { Offer } from './offer';
import { paragraphsOf } from './paragraphs';
import { type FixOptions, fixParts, type SecondAsk, secondFault } from './part-fix';
import { treatmentNames } from './parts';
import { photoFault } from './photo';
import { onePart, plainResult } from './plain';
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
import { repeatsQuestion } from './variety';

// The post plan and its rewrite, end to end: one streamed model call, each
// post checked as soon as it is complete, the batch checked at the end
// (docs/specs/posts/generate-copy). No retry: a retry spends free quota. One
// exception, for a business that comes to its guests: a post whose text
// names another part of the body than its image, or whose answer describes
// its photo, is asked for once more (docs/specs/posts/text-fits-image, "The
// second request"; docs/specs/posts/answer-wink).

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
  // The second request, for a business that comes to its guests only, and
  // what code recorded about each second text, by post id.
  second?: Second;
  // A post that goes out beside the step's own, read with them: the
  // attempt's other post, for new texts.
  beside?: Post;
};

type Second = {
  ask: SecondAsk;
  records: Map<string, Dropped[]>;
  withQuestionOf?: FixOptions['withQuestionOf'];
};

const keyOf = (d: Dropped) => `${d.field}\u0000${d.reason}`;

// The second request for a post whose text names another part than its
// image: the one "Write new texts" makes, for the same image, read to its
// end and checked as new texts are. A failure is the caller's to catch. It
// keeps what code recorded about the second text itself: the records read on
// several posts together are read again by the run, on the final texts.
function secondAsk(
  body: { profile: PlanBody['profile']; offer?: Offer },
  input: Parameters<typeof newTextsUserText>[0],
  spa: boolean,
  deps: PostsDeps,
): Second {
  const records = new Map<string, Dropped[]>();
  const ask: SecondAsk = async (post, other, signal) => {
    const stream = deps.model.streamPostRewrite(
      {
        system: reasonsNewTextsPrompt(!!body.offer, spa, reasonsOf(post.setup ? [post.setup] : [])),
        // Asked again for its photo, the model is told the words to leave
        // out: without them, it gave the same answer back.
        text: newTextsUserText(input, post, other, body.offer, {
          photo: photoFault(post, treatmentNames(body.profile)) ?? undefined,
          plain: plainResult(post) ?? undefined,
          onePart: onePart(post) ?? undefined,
          long: longSentence(post) ?? undefined,
          question: longQuestion(post) ?? undefined,
        }),
      },
      signal,
    );
    for await (const _partial of stream) {
      // Read to its end: the final answer comes with the last partial.
    }
    const checked = checkSecondTexts(await stream.final, post, other, body.profile, body.offer);
    const [fresh] = checked.posts;
    const together = new Set(
      batchRecords(other ? [fresh, other] : [fresh], body.profile).map(keyOf),
    );
    records.set(
      post.id,
      checked.dropped.filter((d) => !together.has(keyOf(d))),
    );
    return fresh;
  };
  // The fresh question with the first answer and story text, checked as a
  // second answer is, its records the post's (docs/specs/posts/answer-wink,
  // amended after the second final review).
  const withQuestionOf = (first: Post, fresh: Post, other: Post | undefined): Post | null => {
    const at = first.offer ? 1 : 0;
    const question = paragraphsOf(fresh.caption)[at];
    const parts = paragraphsOf(first.caption);
    if (!question || parts.length < at + 2) return null;
    const caption = [...parts.slice(0, at), question, ...parts.slice(at + 1)].join('\n\n');
    const answer = {
      id: first.id,
      caption,
      hashtags: first.hashtags,
      altText: first.altText,
      storyText: first.storyText ?? '',
    };
    try {
      const checked = checkSecondTexts({ posts: [answer] }, first, other, body.profile, body.offer);
      const [spliced] = checked.posts;
      const together = new Set(
        batchRecords(other ? [spliced, other] : [spliced], body.profile).map(keyOf),
      );
      records.set(
        first.id,
        checked.dropped.filter((d) => !together.has(keyOf(d))),
      );
      return spliced;
    } catch {
      return null;
    }
  };
  return { ask, records, withQuestionOf };
}

// Code's records once a second request replaced a text
// (docs/specs/posts/text-fits-image, "Code's records"; the final review,
// 2026-12-09): what was said of the text that went is gone, what code said
// of the second text is in, and the records read on several posts together
// are read again on the final texts. What was said of an image prompt stays:
// the image doesn't change.
function recordsAfter(
  before: { posts: Post[]; dropped: Dropped[] },
  after: { posts: Post[]; replaced: string[] },
  second: Second,
  profile: PlanBody['profile'],
  beside?: Post,
): Dropped[] {
  const read = (posts: Post[]) => batchRecords(beside ? [...posts, beside] : posts, profile);
  const stale = new Set(read(before.posts).map(keyOf));
  const ofReplaced = (d: Dropped) =>
    after.replaced.some(
      (id) => d.reason.startsWith(id) && /^[:' ]/.test(d.reason.slice(id.length)),
    );
  const kept = before.dropped.filter(
    (d) => d.field === 'image' || !(stale.has(keyOf(d)) || ofReplaced(d)),
  );
  const all = [
    ...kept,
    ...after.replaced.flatMap((id) => second.records.get(id) ?? []),
    ...read(after.posts),
  ];
  const seen = new Set<string>();
  return all.filter((d) => !seen.has(keyOf(d)) && seen.add(keyOf(d)));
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
    photoFixes: 0,
    photoMisses: 0,
    winkFixes: 0,
    winkMisses: 0,
    wordsFixes: 0,
    wordsMisses: 0,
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
      // A post whose text names another part than its image, or whose answer
      // describes its photo, isn't shown until that is settled: the owner
      // never sees a text about to be replaced.
      if (step.second && secondFault(checked.post, treatments)) continue;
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
    const fixed = step.second
      ? await fixParts(checked.posts, {
          treatments,
          ask: step.second.ask,
          withQuestionOf: step.second.withQuestionOf,
          msLeft: () => deadline - Date.now(),
          take: deps.takeFix,
          signal,
        })
      : {
          posts: checked.posts,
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
        };
    // The owner left during a second request: there is nobody to answer.
    if (signal.aborted) return;
    entry.partFixes = fixed.fixes;
    entry.partMisses = fixed.misses;
    entry.photoFixes = fixed.photoFixes;
    entry.photoMisses = fixed.photoMisses;
    entry.winkFixes = fixed.winkFixes;
    entry.winkMisses = fixed.winkMisses;
    entry.wordsFixes = fixed.wordsFixes;
    entry.wordsMisses = fixed.wordsMisses;
    const result: PlanResult = {
      posts: fixed.posts,
      dropped: [
        ...(step.second && fixed.replaced.length > 0
          ? recordsAfter(checked, fixed, step.second, profile, step.beside)
          : checked.dropped),
        ...fixed.dropped,
      ],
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
      ...(guests ? { second: secondAsk(body, input, spa, deps) } : {}),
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
      ...(guests ? { second: secondAsk(body, input, spa, deps) } : {}),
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
  const second = guests ? secondAsk(body, input, spa, deps) : null;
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
      // The second answer may keep the first answer's question: it was asked
      // again for its answer (docs/specs/posts/answer-wink, amended after the
      // last two requests). It is new against the words the owner asked to
      // replace: one that gives them back, or their question, is no answer
      // (the final review, 2026-12-09).
      ...(second
        ? {
            second: {
              records: second.records,
              withQuestionOf: second.withQuestionOf,
              ask: async (fresh: Post, _alone: Post | undefined, s: AbortSignal) => {
                const again = await second.ask(fresh, body.other, s);
                const old =
                  again && (again.caption === post.caption || repeatsQuestion(again, post));
                return old ? null : again;
              },
            },
            ...(body.other ? { beside: body.other } : {}),
          }
        : {}),
    },
    deps,
    signal,
    body.offer,
  );
}
