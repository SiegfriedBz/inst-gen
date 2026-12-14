import type { Dropped, Post } from './batch';
import { longQuestion, longSentence } from './long-sentence';
import { partFault, withPartFlags } from './parts';
import { photoFault, quoted } from './photo';
import { onePart, plainResult } from './plain';

// The second request (docs/specs/posts/text-fits-image): a post whose text
// names another part of the body than its image shows is asked for once
// more, and keeps its first text, with a note, when that doesn't settle it.
// Since docs/specs/posts/answer-wink, a post whose answer describes its photo
// is asked for the same way, once a post whatever asks, and keeps no note.
// The image and its set-up never change.

// A second request's own time, and the least worth starting one for: it
// runs inside what is left of the step's 60 seconds (decision 0005).
export const FIX_MS = 20_000;
export const FIX_MIN_MS = 5_000;

// Asks the model once more for one post's caption and story text, the
// attempt's other post beside it. The post with its new texts, checked as
// new texts are but free to keep its question (docs/specs/posts/answer-wink,
// amended after the last two requests), or null when there is none to use.
export type SecondAsk = (
  post: Post,
  other: Post | undefined,
  signal: AbortSignal,
) => Promise<Post | null>;

export type FixOptions = {
  // The business's treatment names: they name no part of the body.
  treatments: readonly string[];
  ask: SecondAsk;
  // What is left of the step's time, in milliseconds.
  msLeft: () => number;
  // One from the app's daily pool of text requests; false when it is empty.
  take?: () => Promise<boolean>;
  // The owner's request: no second request once it is gone.
  signal: AbortSignal;
  // The fresh question with the first answer and story text, checked as
  // second answers are; null when there is none (docs/specs/posts/
  // answer-wink, amended after the second final review).
  withQuestionOf?: (first: Post, fresh: Post, other: Post | undefined) => Post | null;
};

// One ask, ended when its time is up or the owner is gone. Null for an ask
// that fails, whatever the reason: it never fails the step.
async function askOnce(
  ask: SecondAsk,
  post: Post,
  other: Post | undefined,
  ms: number,
  signal: AbortSignal,
): Promise<Post | null> {
  const limit = new AbortController();
  const timer = setTimeout(() => limit.abort(), ms);
  const both = AbortSignal.any([signal, limit.signal]);
  if (both.aborted) {
    clearTimeout(timer);
    return null;
  }
  const ended = new Promise<null>((resolve) => {
    both.addEventListener('abort', () => resolve(null), { once: true });
  });
  try {
    const asking = ask(post, other, both);
    // An ask that fails after its time is up has nobody left to tell.
    asking.catch(() => {});
    return await Promise.race([asking, ended]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// What a post's answer ends on when it is no wink: a couple post's sentence
// about one part of the body, or a plain result (docs/specs/posts/
// answer-wink, amended for couple posts and after the posts-29 recordings).
const noWink = (post: Post): string | null => onePart(post) ?? plainResult(post);

// A post code asks for once more: its text names another part of the body
// than its image, its answer describes its photo, its answer ends on no
// wink, a sentence of its answer passes 12 words, or its question does. A new
// attempt holds back the posts this reads, and the second request asks for
// the same ones.
export function secondFault(post: Post, treatments: readonly string[]): boolean {
  return (
    partFault(post, treatments) !== null ||
    photoFault(post, treatments) !== null ||
    noWink(post) !== null ||
    longSentence(post) !== null ||
    longQuestion(post) !== null
  );
}

// How flat a text is: a photo word counts more than no wink, which counts
// once whatever its kind; a sentence past 12 words counts as no wink does,
// once, whatever else is wrong (amended after the second posts-29
// recordings), and so does a question past 12 words (amended for questions
// past 12 words).
const flatness = (post: Post, treatments: readonly string[]) =>
  (photoFault(post, treatments) ? 2 : 0) +
  (noWink(post) ? 1 : 0) +
  (longSentence(post) ? 1 : 0) +
  (longQuestion(post) ? 1 : 0);

// The posts in their order, one second request at a time: a fresh text that
// fits replaces its post's caption and story text; anything else leaves the
// post as it was. A fresh text fits when it names no other part and is less
// flat than the first, or, for a first text that named another part, when it
// names none: a wrong part is worse than a flat line. Every post leaves with
// its note set, or none.
export async function fixParts(
  posts: Post[],
  opts: FixOptions,
): Promise<{
  posts: Post[];
  dropped: Dropped[];
  // The second requests for another part, and the posts left with the note.
  fixes: number;
  misses: number;
  // Those for an answer that describes its photo, and the posts left with
  // one, asked again or not (docs/specs/posts/answer-wink).
  photoFixes: number;
  photoMisses: number;
  // Those for an answer that ends on no wink (a plain result, or a couple
  // post's sentence about one part of the body), and the posts left with one.
  winkFixes: number;
  winkMisses: number;
  // Those for an answer with a sentence past 12 words, and the posts left
  // with one (amended after the second posts-29 recordings); a question past
  // 12 words counts here too (amended for questions past 12 words), so a post
  // with both counts twice for its one request.
  wordsFixes: number;
  wordsMisses: number;
  // The ids of the posts whose text was replaced: code's other records about
  // their first text no longer hold.
  replaced: string[];
}> {
  const out = [...posts];
  const dropped: Dropped[] = [];
  const replaced: string[] = [];
  let fixes = 0;
  let misses = 0;
  let photoFixes = 0;
  let photoMisses = 0;
  let winkFixes = 0;
  let winkMisses = 0;
  let wordsFixes = 0;
  let wordsMisses = 0;
  for (const [i, post] of out.entries()) {
    if (!secondFault(post, opts.treatments)) continue;
    const fault = partFault(post, opts.treatments);
    const photo = photoFault(post, opts.treatments);
    const plain = noWink(post);
    const long = longSentence(post);
    const question = longQuestion(post);
    // The time first, so nothing is taken from the pool for no request.
    const worth = () => !opts.signal.aborted && Math.min(FIX_MS, opts.msLeft()) >= FIX_MIN_MS;
    const taken = worth() && (await (opts.take?.() ?? true));
    // The pool can be slow to answer: the request gets what is left after
    // it, so the step never runs past its own time (decision 0005).
    const ms = Math.min(FIX_MS, opts.msLeft());
    const other = out.find((_, j) => j !== i);
    const fresh =
      taken && ms > 0 && !opts.signal.aborted
        ? await askOnce(opts.ask, post, other, ms, opts.signal)
        : null;
    const fits =
      !!fresh &&
      !partFault(fresh, opts.treatments) &&
      (!!fault || flatness(fresh, opts.treatments) < flatness(post, opts.treatments));
    // Asked again for its question alone, a post whose fresh text doesn't
    // fit tries the fresh question with its first answer (amended after the
    // second final review): the model rewrites the answer it was asked to
    // keep.
    const alone = !!question && !fault && !photo && !plain && !long;
    const spliced =
      fresh && !fits && alone ? (opts.withQuestionOf?.(post, fresh, other) ?? null) : null;
    const splicedFits =
      !!spliced &&
      !partFault(spliced, opts.treatments) &&
      flatness(spliced, opts.treatments) < flatness(post, opts.treatments);
    const kept = fits ? fresh : splicedFits ? spliced : null;
    if (kept) {
      out[i] = kept;
      replaced.push(post.id);
    }
    if (fault) {
      const words = [...new Set([fault.caption, fault.story].flatMap((w) => w?.split(', ') ?? []))];
      const what = `"${words.join(', ')}" on an image of the ${post.setup?.bodyPart}`;
      if (fits) {
        fixes += 1;
        dropped.push({ field: 'part', reason: `${post.id}: asked again (${what})` });
      } else {
        misses += 1;
        dropped.push({ field: 'part', reason: `${post.id}: ${what}` });
      }
    }
    // The text the post keeps: what its answer still says of the photo.
    const left = photoFault(out[i], opts.treatments);
    if (photo && !left) {
      photoFixes += 1;
      dropped.push({ field: 'photo', reason: `${post.id}: asked again (${quoted(photo)})` });
    }
    if (left) {
      photoMisses += 1;
      dropped.push({ field: 'photo', reason: `${post.id}: ${quoted(left)}` });
    }
    // And whether it still ends on no wink.
    const flat = noWink(out[i]);
    if (plain && !flat) {
      winkFixes += 1;
      dropped.push({ field: 'wink', reason: `${post.id}: asked again (${quoted([plain])})` });
    }
    if (flat) {
      winkMisses += 1;
      dropped.push({ field: 'wink', reason: `${post.id}: ${quoted([flat])}` });
    }
    // And whether a sentence of its answer still passes 12 words.
    const still = longSentence(out[i]);
    if (long && !still) {
      wordsFixes += 1;
      dropped.push({
        field: 'words',
        reason: `${post.id}: asked again (a sentence of ${long.words} words)`,
      });
    }
    if (still) {
      wordsMisses += 1;
      dropped.push({ field: 'words', reason: `${post.id}: a sentence of ${still.words} words` });
    }
    // And whether its question still passes 12 words (amended for questions
    // past 12 words).
    const stillQuestion = longQuestion(out[i]);
    if (question && !stillQuestion) {
      wordsFixes += 1;
      dropped.push({
        field: 'words',
        reason: `${post.id}: asked again (a question of ${question.words} words)`,
      });
    }
    if (stillQuestion) {
      wordsMisses += 1;
      dropped.push({
        field: 'words',
        reason: `${post.id}: a question of ${stillQuestion.words} words`,
      });
    }
  }
  return {
    posts: out.map((p) => withPartFlags(p, opts.treatments)),
    dropped,
    fixes,
    misses,
    photoFixes,
    photoMisses,
    winkFixes,
    winkMisses,
    wordsFixes,
    wordsMisses,
    replaced,
  };
}
