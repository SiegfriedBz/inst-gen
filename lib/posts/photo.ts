import type { Post } from './batch';
import { captionTexts, PART_FORMS, readWords } from './parts';

// The words of what a post's photo shows, which its answer never says
// (docs/specs/posts/answer-wink, "What code reads"): the set-ups' own words,
// in the singular. Code reads words, not meaning: the lists may grow.
export const PHOTO_WORDS = {
  // What the therapist does.
  does: ['kneel', 'press', 'stretch', 'knead'],
  // The therapist's hands; never the guest's own ("your palms").
  hands: ['palm', 'thumb', 'elbow'],
  things: [
    'mattress',
    'mat',
    'massage bed',
    'massage table',
    'towel',
    'oil',
    // The set-ups' stones; a single stone counts only for a business with a
    // stone treatment (STONE), and a place's stone is no photo ("the stone
    // steps").
    'stones',
    'scrub',
    'pillow',
    'bowl',
    'reclining chair',
    'loose clothes',
    'cotton clothes',
  ],
  pose: ['face down', 'face up'],
} as const satisfies Record<string, readonly string[]>;

// "Hand" and "finger" are the therapist's only after one of these: "her
// hands", "skilled fingers". The guest's own are no photo ("your hands").
const HELD = ['hand', 'finger'];
const WHOSE = new Set([
  'her',
  'his',
  'their',
  "therapist's",
  "therapists'",
  'skilled',
  'expert',
  'warm',
  'strong',
  'gentle',
  'firm',
]);
// Ordinary phrases that hold a listed word, the word and the one before or
// after it; the local ones since the final review of 2026-12-12, winks a
// guest in Da Nang or Bali may read. The list may grow.
const NOT_PHOTO = new Set([
  'palm tree',
  'palm trees',
  'coconut palm',
  'coconut palms',
  'palm lined',
  'beach towel',
  'beach towels',
  'pool towel',
  'pool towels',
  'yoga mat',
  'yoga mats',
  'smoothie bowl',
  'smoothie bowls',
  'bowl of',
  'midnight oil',
  'nothing pressing',
  'pressing matter',
  'pressing matters',
  'home stretch',
  // The final review of 2026-12-14.
  'press pause',
  'presses pause',
  'pressing pause',
  'pressed pause',
  'your pillow',
  'temple stones',
  'stepping stones',
  'stone step',
  'stone steps',
  'stone stairs',
]);
// "One stone in her hand", the stone set-up's own words: the photo's only
// where the business has a stone treatment (the final review, 2026-12-12).
const STONE = 'stone';
const hasStoneTreatment = (treatments: readonly string[]) =>
  treatments.some((name) => /\bstones?\b/iu.test(name));
const NO_PLURAL = new Set<string>(['stones', 'loose clothes', 'cotton clothes']);
// Who acts, read back from a word to the start of its sentence or a comma:
// the guest after "your", at most three words back ("your tired palms", "your
// back finally stretches out"), or after a part of the guest's own body
// however far back ("your fingers can finally drop the keyboard and stretch
// out"); the therapist after one of these, whichever comes first ("your
// therapist's palms", "she stretches out tired legs"). The final review of
// 2026-12-12, and the posts-29 recordings.
const THERAPIST = new Set([
  'her',
  'his',
  'their',
  'she',
  'he',
  'they',
  'therapist',
  'therapists',
  "therapist's",
  "therapists'",
]);
const BACK = 3;
const BODY = new Set([...PART_FORMS, 'body', 'muscle', 'muscles']);
const IRREGULAR: Record<string, readonly string[]> = { kneel: ['knelt'] };
// The words of a treatment's name that don't make a short name of it.
const NAME_STOPS = new Set(['and', 'or', 'of', 'the', 'a', 'an']);

type Kind = 'does' | 'plain' | 'hands' | 'held' | 'stone';
type Entry = { words: readonly string[]; kind: Kind };

function plural(word: string): string {
  return /(?:s|sh|ch|x|z)$/.test(word) ? `${word}es` : `${word}s`;
}

function nounForms(phrase: string): string[] {
  if (NO_PLURAL.has(phrase)) return [phrase];
  const words = phrase.split(' ');
  const last = words.pop() ?? '';
  return [phrase, [...words, plural(last)].join(' ')];
}

const entry =
  (kind: Kind) =>
  (form: string): Entry => ({ words: form.split(' '), kind });

// Every form a text may write, the longest first: "massage beds" before any
// one word.
const ENTRIES: readonly Entry[] = [
  ...PHOTO_WORDS.does
    .flatMap((w) => [w, plural(w), `${w}ed`, `${w}ing`, ...(IRREGULAR[w] ?? [])])
    .map(entry('does')),
  ...PHOTO_WORDS.hands.flatMap((w) => [w, plural(w)]).map(entry('hands')),
  ...HELD.flatMap((w) => [w, plural(w)]).map(entry('held')),
  ...PHOTO_WORDS.things.flatMap(nounForms).map(entry('plain')),
  ...PHOTO_WORDS.pose.map(entry('plain')),
  entry('stone')(STONE),
].sort((a, b) => b.words.length - a.words.length);

// Each treatment name's own words: "Lulur scrub" is a short name of
// "Balinese Lulur Scrub & Massage", never a photo.
function nameWords(treatments: readonly string[]): Set<string>[] {
  return treatments.map(
    (name) =>
      new Set(readWords(name).filter((w) => /^[\p{L}\p{N}']+$/u.test(w) && !NAME_STOPS.has(w))),
  );
}

// The words that make the therapist a sentence's subject.
const SHE = new Set(['she', 'he', 'therapist', 'therapists']);

// True when the therapist comes before the word at i in its sentence.
function theTherapistBefore(words: readonly string[], i: number): boolean {
  for (let k = i - 1; k >= 0 && words[k] !== '.'; k -= 1) if (SHE.has(words[k])) return true;
  return false;
}

// True when the word at i is the guest's own: "your" at most three words
// before it. What the guest's body does is read back to the sentence's start
// (`far`): "your hiking legs can finally stretch out". Never the therapist's
// palms and thumbs: "your back gets two warm palms" (the final review,
// 2026-12-14).
function guests(words: readonly string[], i: number, far: boolean): boolean {
  // When the therapist opens its sentence, a photo verb is hers, whatever
  // "your" stands before it: "she comes to your villa and kneads your
  // shoulders" (amended after the second final review, 2026-12-14). Only the
  // guest's part of the body makes it theirs.
  const hers = far && theTherapistBefore(words, i);
  for (let k = i - 1; k >= (far ? 0 : Math.max(0, i - BACK)); k -= 1) {
    const word = words[k];
    if (word === '.' || word === ',' || THERAPIST.has(word)) return false;
    if (word === 'your' && k >= i - BACK && !hers) return true;
    // "your back", "your hiking legs": the part is the guest's.
    if (far && BODY.has(word) && (words[k - 1] === 'your' || words[k - 2] === 'your')) return true;
  }
  return false;
}

// Where the words that make a hand the therapist's start: "her hands", "her
// own hands", "skilled fingers"; -1 when nothing does ("your hands").
function heldFrom(words: readonly string[], i: number): number {
  for (let k = i - 1; k >= Math.max(0, i - 2); k -= 1) {
    if (WHOSE.has(words[k])) return k;
    if (words[k] !== 'own') return -1;
  }
  return -1;
}

// The photo's words a text holds, in lower case and in their order, each
// once, as the text writes them: "kneels", "massage beds", "her hands".
export function photoWords(text: string, treatments: readonly string[] = []): string[] {
  const words = readWords(text, treatments);
  const names = nameWords(treatments);
  const stoneAllowed = hasStoneTreatment(treatments);
  const found: string[] = [];
  for (let i = 0; i < words.length; i += 1) {
    const match = ENTRIES.find((e) => e.words.every((w, k) => words[i + k] === w));
    if (!match) continue;
    const word = match.words.join(' ');
    const before = words[i - 1] ?? '';
    const after = words[i + match.words.length] ?? '';
    const from = match.kind === 'held' ? heldFrom(words, i) : i;
    if (from < 0) continue;
    if (match.kind === 'stone' && !stoneAllowed) continue;
    if (match.kind === 'hands' && guests(words, i, false)) continue;
    if (match.kind === 'does' && guests(words, i, true)) continue;
    if (match.words.length === 1) {
      if (NOT_PHOTO.has(`${before} ${word}`) || NOT_PHOTO.has(`${word} ${after}`)) continue;
      // Her hands are hers whatever name they stand by: "her hands massage".
      const named = names.some((name) => name.has(word) && (name.has(before) || name.has(after)));
      if (named && match.kind !== 'held') continue;
    }
    const shown = words.slice(from, i + match.words.length).join(' ');
    if (!found.includes(shown)) found.push(shown);
    i += match.words.length - 1;
  }
  return found;
}

// Words as code's records and the second request quote them: "kneels",
// "mattress".
export function quoted(words: readonly string[]): string {
  return words.map((word) => `"${word}"`).join(', ');
}

// The photo's words in a post's answer, the caption after its question; null
// when it holds none. Only a post with a reason to book is read (a business
// that comes to its guests).
export function photoFault(post: Post, treatments: readonly string[] = []): string[] | null {
  if (!post.setup?.reason) return null;
  const found = photoWords(captionTexts(post).rest, treatments);
  return found.length > 0 ? found : null;
}
