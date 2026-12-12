import type { Dropped, Post } from './batch';
import { partFault, withPartFlags } from './parts';
import { photoFault, quoted } from './photo';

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
// new texts are, or null when there is none to use.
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

// A post code asks for once more: its text names another part of the body
// than its image, or its answer describes its photo. A new attempt holds back
// the posts this reads, and the second request asks for the same ones.
export function secondFault(post: Post, treatments: readonly string[]): boolean {
  return partFault(post, treatments) !== null || photoFault(post, treatments) !== null;
}

// The posts in their order, one second request at a time: a fresh text that
// fits replaces its post's caption and story text; anything else leaves the
// post as it was. A fresh text fits when it names no other part and its
// answer describes no photo, or, for a first text that named another part,
// when it names none: a wrong part is worse than a flat line. Every post
// leaves with its note set, or none.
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
  for (const [i, post] of out.entries()) {
    if (!secondFault(post, opts.treatments)) continue;
    const fault = partFault(post, opts.treatments);
    const photo = photoFault(post, opts.treatments);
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
      (!!fault || !photoFault(fresh, opts.treatments));
    if (fresh && fits) {
      out[i] = fresh;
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
  }
  return {
    posts: out.map((p) => withPartFlags(p, opts.treatments)),
    dropped,
    fixes,
    misses,
    photoFixes,
    photoMisses,
    replaced,
  };
}
