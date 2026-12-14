import { POSTS_LIMITS } from './batch';
import { graphemes, isEmoji, isFlower, stripEmojis, tidy } from './emoji';
import { hookOnItsLine } from './hook-line';
import { onlyQuestion, paragraphsOf } from './paragraphs';
import { photoWords } from './photo';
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
  if (!lined) return { question: all[0], answer: all[1], rest: all.slice(2) };
  const [line, ...after] = all;
  return after[0] !== undefined && onlyQuestion(after[0])
    ? { line, question: after[0], answer: after[1], rest: after.slice(2) }
    : { line, answer: after[0], rest: after.slice(1) };
}

const LETTERS = /[\p{L}\p{N}]/u;
const sentenceCount = (text: string) =>
  wholeSentences(stripEmojis(text, 0).text).filter((s) => LETTERS.test(s)).length;
const asks = (text: string) => /\?\s*$/.test(stripEmojis(text, 0).text);
const ENDS_ON_SMILE = new RegExp(`\\s*${SMILE}\\s*$`, 'u');

// An answer the model split over two lines, as in the posts-28 recordings of
// 2026-12-12 (docs/specs/posts/answer-wink, amended 2026-12-12): its own 😊
// ends the line of the answer's first sentence, and the wink follows on the
// next line, which code would otherwise drop as a paragraph too many. Only
// that shape is joined: one sentence before the 😊, one after, which asks
// nothing and holds no hashtag, number, WhatsApp or treatment name alone; a
// stop goes before the 😊 when the sentence has none. Read before the emojis
// go, while the model's 😊 still shows where its answer ended.
export function joinSplitAnswer(
  caption: string,
  treatments: readonly string[],
): { caption: string; joined: boolean } {
  const lines = caption.split('\n');
  const names = new Set(treatments.map((name) => name.trim().toLowerCase()));
  for (let i = 0; i < lines.length - 1; i += 1) {
    const [line, next] = [lines[i], lines[i + 1].trim()];
    if (!ENDS_ON_SMILE.test(line) || !next) continue;
    if (sentenceCount(line) !== 1 || sentenceCount(next) !== 1) continue;
    if (asks(line) || asks(next) || /[#\d]|whatsapp/iu.test(next)) continue;
    if (names.has(next.replace(/[.!]+$/u, '').toLowerCase())) continue;
    const stopped = /[.!?]$/u.test(line.replace(ENDS_ON_SMILE, ''))
      ? line
      : line.replace(ENDS_ON_SMILE, `. ${SMILE}`);
    lines.splice(i, 2, `${stopped.trimEnd()} ${next}`);
    return { caption: lines.join('\n'), joined: true };
  }
  return { caption, joined: false };
}

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
// Where a treatment's name ends its phrase: the sentence's end, a comma or a
// time word after it (the final review, 2026-12-14).
const PHRASE_END =
  '\\s*(?:[.,!?;:]|$)|\\s+(?:tonight|today|now|tomorrow|this\\s+(?:morning|afternoon|evening))\\b';
const escapeRegex = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// The answer's first sentence within 12 words (docs/specs/posts/answer-wink,
// amended for long first sentences): past them, "for" or "with" (since the
// posts-29 recordings), then "a", "an", "the" or "your", and the treatment's
// name after it go; the offer line, the image and the hashtags still name it.
// A therapist who "brings a" treatment "to" the guest comes to them instead
// (amended after the first of the four requests): "A therapist brings a
// Balinese Lulur Scrub & Massage to your hotel room tonight." becomes "A
// therapist comes to your hotel room tonight.". Since the final review
// (2026-12-14), only a name that ends its phrase goes, the sentence ending
// or a comma or a time word following it, and "brings a" only before "to
// you" or "to your". `words` is the sentence's count when a name went; a long
// sentence with no such name stays as it is.
export function shortFirstSentence(
  answer: string,
  treatments: readonly string[],
): { answer: string; words: number | null } {
  const [first] = wholeSentences(answer);
  const words = first?.match(WORD)?.length ?? 0;
  if (!first || words <= POSTS_LIMITS.sentenceAsked) return { answer, words: null };
  const names = [...treatments].filter((name) => name.trim()).sort((a, b) => b.length - a.length);
  for (const name of names) {
    const the = `\\s+(?:a|an|the|your)\\s+${escapeRegex(name.trim())}`;
    const named = new RegExp(`\\s+(?:for|with)${the}(?=${PHRASE_END})`, 'iu');
    if (named.test(first))
      return { answer: answer.replace(first, first.replace(named, '')), words };
    // After its subject only: "Bring a…" opening a sentence asks the guest.
    const brought = new RegExp(`\\s+bring(s?)${the}\\s+to(?=\\s+(?:you|your)\\b)`, 'iu');
    if (brought.test(first))
      return { answer: answer.replace(first, first.replace(brought, ' come$1 to')), words };
  }
  return { answer, words: null };
}

// A question within 12 words (docs/specs/posts/answer-wink, amended after
// the question requests): past them, "of work" goes from "days of work on
// your laptop", as after "hours" or "weeks" and before "a laptop" or "the
// laptop". `words` is the question's count when it went; any other long
// question stays as it is, and is asked again.
const OF_WORK = /\b(days|hours|weeks)\s+of\s+work\s+(on\s+(?:your|a|the)\s+laptop)\b/iu;

export function shortQuestion(question: string): { question: string; words: number | null } {
  const words = question.match(WORD)?.length ?? 0;
  if (words <= POSTS_LIMITS.sentenceAsked || !OF_WORK.test(question)) {
    return { question, words: null };
  }
  return { question: question.replace(OF_WORK, '$1 $2'), words };
}

// The photo out of the answer's first sentence (docs/specs/posts/answer-wink,
// amended after the posts-29 recordings): after the guest's place, its first
// "your", the first "with" or "to" whose words to the sentence's end hold the
// photo's words goes with them, the stop kept: "…hotel room with warm oil."
// becomes "…hotel room.". A "to" before "you" or "your" is the guest's place
// itself, as in "Your therapist comes to your villa" (the final review,
// 2026-12-14). `taken` is what went, as the text wrote it.
export function photoOutOfFirstSentence(
  answer: string,
  treatments: readonly string[],
): { answer: string; taken: string | null } {
  const [first] = wholeSentences(answer);
  const place = first?.search(/\byour\b/iu) ?? -1;
  if (!first || place < 0) return { answer, taken: null };
  const stop = /[.!?]+\s*$/u.exec(first)?.[0] ?? '';
  const body = first.slice(0, first.length - stop.length);
  const joins = /\s+(?:with|to)\s/giu;
  joins.lastIndex = place;
  for (let join = joins.exec(body); join; join = joins.exec(body)) {
    const taken = body.slice(join.index).trim();
    if (/^to\s+(?:you|your)\b/iu.test(taken)) continue;
    if (photoWords(taken, treatments).length === 0) continue;
    // One stop after a word that ends on one: "at 8 p.m." (the final review,
    // 2026-12-14).
    const kept = body.slice(0, join.index);
    const end = kept.endsWith('.') ? stop.replace(/^\./u, '') : stop;
    return { answer: answer.replace(first, `${kept}${end}`), taken };
  }
  return { answer, taken: null };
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
