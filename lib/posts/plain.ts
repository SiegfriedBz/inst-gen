import type { Post } from './batch';
import { captionTexts, PART_FORMS } from './parts';

// An answer whose second sentence only says that a part of the guest's body
// rests, drops, loosens, relaxes or eases ends on no wink: "Your shoulders
// finally drop", "Your back loosens up" (docs/specs/posts/answer-wink,
// amended for couple posts). Code reads words, not meaning: a sentence with
// any other word is left to the reader, and the lists may grow.

const BODY = new Set([...PART_FORMS, 'body', 'muscle', 'muscles', 'spine']);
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
]);
const MAX_WORDS = 10;

// The answer's second sentence, as written but for its stop, when it is a
// plain result; null for a wink, an answer of one sentence, or a post with
// no reason to book.
export function plainResult(post: Post): string | null {
  if (!post.setup?.reason) return null;
  const sentences = captionTexts(post).rest.split('\n').filter(Boolean);
  if (sentences.length < 2) return null;
  const last = sentences[sentences.length - 1].trim();
  const words = last.toLowerCase().match(/[\p{L}']+/gu) ?? [];
  if (words.length === 0 || words.length > MAX_WORDS) return null;
  const plain =
    words.every((w) => BODY.has(w) || RELIEF.has(w) || FILLER.has(w)) &&
    words.some((w) => BODY.has(w)) &&
    words.some((w) => RELIEF.has(w));
  return plain ? last.replace(/[.!?]+$/u, '').trim() : null;
}
