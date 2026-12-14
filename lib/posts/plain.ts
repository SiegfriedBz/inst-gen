import type { Post } from './batch';
import { captionTexts, PART_FORMS } from './parts';

// An answer whose second sentence only says that a part of the guest's body
// rests, drops, loosens, relaxes or eases ends on no wink: "Your shoulders
// finally drop", "Your back loosens up" (docs/specs/posts/answer-wink,
// amended for couple posts). Code reads words, not meaning: a sentence with
// any other word is left to the reader, and the lists may grow. Read wider
// after the posts-29 recordings: "Your shoulders finally drop away from your
// ears", "Your hiking legs can finally stretch out". And after the second: a
// part that lets go "together" is still a plain result.

const BODY = new Set([...PART_FORMS, 'body', 'muscle', 'muscles', 'spine', 'ear', 'ears']);
const RELIEF = new Set([
  'drop',
  'drops',
  'rest',
  'rests',
  'relax',
  'relaxes',
  'loosen',
  'loosens',
  'ease',
  'eases',
  'soften',
  'softens',
  'unwind',
  'unwinds',
  'release',
  'releases',
  'settle',
  'settles',
  'sink',
  'sinks',
  'recover',
  'recovers',
  'unknot',
  'unknots',
  'stretch',
  'stretches',
  'let',
  'lets',
  'go',
  'feel',
  'feels',
  'light',
  'lighter',
  'loose',
  'looser',
  'better',
  'free',
]);
// What may stand around them: whose, when and how much.
const FILLER = new Set([
  'your',
  'both',
  // "Your shoulders and neck finally let go together" (2026-12-13).
  'together',
  'their',
  'whole',
  'and',
  'the',
  'of',
  'you',
  'all',
  'side',
  'by',
  'finally',
  'slowly',
  'gently',
  'now',
  'just',
  'already',
  'soon',
  'again',
  'at',
  'last',
  'can',
  'will',
  'tonight',
  'today',
  'this',
  'afternoon',
  'evening',
  'up',
  'out',
  'off',
  'away',
  'down',
  'from',
]);
const LET = new Set(['let', 'lets']);
const MAX_WORDS = 10;

// The answer's second sentence, as written; null for an answer of one
// sentence.
function secondSentence(post: Post): string | null {
  const sentences = captionTexts(post).rest.split('\n').filter(Boolean);
  return sentences.length < 2 ? null : sentences[sentences.length - 1].trim();
}

const wordsOf = (sentence: string) => sentence.toLowerCase().match(/[\p{L}']+/gu) ?? [];
const withoutStop = (sentence: string) => sentence.replace(/[.!?]+$/u, '').trim();

// The answer's second sentence, as written but for its stop, when it is a
// plain result; null for a wink, an answer of one sentence, or a post with
// no reason to book.
export function plainResult(post: Post): string | null {
  if (!post.setup?.reason) return null;
  const last = secondSentence(post);
  if (!last) return null;
  const words = wordsOf(last);
  if (words.length === 0 || words.length > MAX_WORDS) return null;
  // One word of the guest's own may stand between "your" and the part:
  // "your hiking legs".
  const own = (j: number) => words[j - 1] === 'your' && BODY.has(words[j + 1] ?? '');
  // "Go" is relief only after "let": "Your feet can go out again tonight" is
  // no plain result (the final review, 2026-12-14).
  const relief = (j: number) =>
    RELIEF.has(words[j]) && (words[j] !== 'go' || LET.has(words[j - 1] ?? ''));
  const plain =
    words.every((w, j) => BODY.has(w) || relief(j) || FILLER.has(w) || own(j)) &&
    words.some((w) => BODY.has(w)) &&
    words.some((_, j) => relief(j));
  return plain ? withoutStop(last) : null;
}

// A couple post's wink is about the two of them together, never one part of
// the body (docs/specs/posts/answer-wink, amended after the posts-29
// recordings): "Your shoulders finally drop away from your ears" is about
// the shoulders. What opens on a part, or on "your" or "the" and at most one
// word before it, and names neither of them together.
const OPENERS = new Set(['your', 'the']);
const TOGETHER = new Set(['both', 'two', 'together', 'each']);

// A twoOfYou post's second sentence, as written but for its stop, when it is
// about one part of the body; null otherwise.
export function onePart(post: Post): string | null {
  if (post.setup?.reason !== 'twoOfYou') return null;
  const last = secondSentence(post);
  if (!last) return null;
  const [first = '', second = '', third = ''] = wordsOf(last);
  const opens = BODY.has(first) || (OPENERS.has(first) && (BODY.has(second) || BODY.has(third)));
  if (!opens || wordsOf(last).some((w) => TOGETHER.has(w))) return null;
  return withoutStop(last);
}
