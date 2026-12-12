import { graphemes, isEmoji, isFlower, tidy } from './emoji';
import { hookOnItsLine } from './hook-line';
import { onlyQuestion, paragraphsOf } from './paragraphs';
import { wholeSentences } from './story';

// The caption of a business that comes to its guests, as the maintainer's own
// post on Sen's Instagram reads (docs/specs/posts/clear-structure, "The five
// parts" and "Code's fixes to the caption"): the question with its flower,
// then 🛵, the answer and 😊. The lines under the caption are the call to
// action's (lib/posts/lines.ts).

export const SCOOTER = '🛵';
export const SMILE = '😊';
const FLOWER = '🌸';

// On a post that carries the offer, the first sentence after the offer line,
// when it ends in "?", goes alone on its line, as the hook does on any other
// post. Anything else comes back as it is.
export function questionAfterLine(caption: string): string {
  const [line, ...rest] = paragraphsOf(caption);
  if (rest.length === 0) return caption;
  const after = hookOnItsLine(rest.join('\n\n'));
  return onlyQuestion(after.split('\n')[0]) ? [line, after].join('\n\n') : caption;
}

// The caption's parts, by place: the offer line on a post that carries it;
// the question (the hook, or on an offer post a question alone after its
// line); the paragraph after them, the answer; and the rest, which goes.
export type Parts = { line?: string; question?: string; answer?: string; rest: string[] };

export function partsOf(caption: string, lined: boolean): Parts {
  const all = paragraphsOf(caption);
  if (!lined) return { question: all[0], ...whole(all[1], all.slice(2)) };
  const [line, ...after] = all;
  return after[0] !== undefined && onlyQuestion(after[0])
    ? { line, question: after[0], ...whole(after[1], after.slice(2)) }
    : { line, ...whole(after[0], after.slice(1)) };
}

const sentenceCount = (text: string) =>
  wholeSentences(text).filter((s) => /[\p{L}\p{N}]/u.test(s)).length;

// The answer and what comes after it. An answer of one sentence followed by a
// line of one sentence that asks nothing is one answer split over two lines:
// the model put its 😊 after the first sentence and its wink on a line of its
// own (docs/specs/posts/answer-wink, the posts-28 recordings).
function whole(answer: string | undefined, rest: string[]): Pick<Parts, 'answer' | 'rest'> {
  const [next, ...more] = rest;
  if (
    answer === undefined ||
    next === undefined ||
    sentenceCount(answer) !== 1 ||
    sentenceCount(next) !== 1 ||
    /\?\s*$/.test(answer) ||
    /\?\s*$/.test(next)
  ) {
    return { answer, rest };
  }
  return { answer: `${answer} ${next}`, rest: more };
}

// Every flower out of a text, each one listed.
function withoutFlowers(text: string, removed: string[]): string {
  const kept = graphemes(text).map((g) => {
    if (!isEmoji(g) || !isFlower(g)) return g;
    removed.push(g);
    return ' ';
  });
  return tidy(kept.join(''));
}

// One flower ends the text: the model's when its last grapheme is one, or
// else 🌸; no other flower in it.
function endingOnFlower(text: string, added: string[], removed: string[]): string {
  const parts = graphemes(text.trimEnd());
  const last = parts.at(-1) ?? '';
  const own = isEmoji(last) && isFlower(last) ? last : null;
  const body = withoutFlowers(own ? parts.slice(0, -1).join('') : text, removed);
  if (!own) added.push(FLOWER);
  return `${body} ${own ?? FLOWER}`;
}

// The emojis in place: a flower ending the offer line and the question, no
// other flower, 🛵 opening the answer and 😊 ending it.
export function placeEmojis(parts: Parts): {
  caption: string;
  added: string[];
  removed: string[];
} {
  const added: string[] = [];
  const removed: string[] = [];
  const shown: string[] = [];
  if (parts.line !== undefined) shown.push(endingOnFlower(parts.line, added, removed));
  if (parts.question !== undefined) shown.push(endingOnFlower(parts.question, added, removed));
  if (parts.answer !== undefined) {
    const answer = withoutFlowers(parts.answer, removed);
    added.push(SCOOTER, SMILE);
    shown.push(`${SCOOTER} ${answer} ${SMILE}`);
  }
  return { caption: shown.join('\n\n'), added, removed };
}

// What code changed in a caption's emojis, as one record lists it: an emoji
// removed and added again counts as neither (the model's own 🛵, put back in
// its place); the added ones in order, then the removed ones.
export function emojiFixes(removed: readonly string[], added: readonly string[]): string[] {
  const left = [...removed];
  const fresh = added.filter((emoji) => {
    const at = left.indexOf(emoji);
    if (at === -1) return true;
    left.splice(at, 1);
    return false;
  });
  return [...fresh.map((emoji) => `added ${emoji}`), ...left.map((emoji) => `removed ${emoji}`)];
}
