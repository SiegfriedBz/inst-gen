import type { Post } from './batch';
import { captionTexts, readWords } from './parts';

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
    // The set-ups' stones; a place's stone is no photo ("the stone steps").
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
// Ordinary phrases that hold a listed word.
const NOT_PHOTO = new Set([
  'palm tree',
  'palm trees',
  'beach towel',
  'beach towels',
  'yoga mat',
  'yoga mats',
  'smoothie bowl',
  'smoothie bowls',
  'midnight oil',
]);
const NO_PLURAL = new Set<string>(['stones', 'loose clothes', 'cotton clothes']);
// What follows "out" when the therapist does it to the guest: "she stretches
// out your legs". With none, the guest's body does it: "your back stretches
// out", a wink.
const OBJECTS = new Set(['your', 'the', 'his', 'her', 'their', 'both', 'each', 'every']);
const IRREGULAR: Record<string, readonly string[]> = { kneel: ['knelt'] };
// The words of a treatment's name that don't make a short name of it.
const NAME_STOPS = new Set(['and', 'or', 'of', 'the', 'a', 'an']);

type Kind = 'does' | 'plain' | 'hands' | 'held';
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
].sort((a, b) => b.words.length - a.words.length);

// Each treatment name's own words: "Lulur scrub" is a short name of
// "Balinese Lulur Scrub & Massage", never a photo.
function nameWords(treatments: readonly string[]): Set<string>[] {
  return treatments.map(
    (name) =>
      new Set(readWords(name).filter((w) => /^[\p{L}\p{N}']+$/u.test(w) && !NAME_STOPS.has(w))),
  );
}

// The photo's words a text holds, in lower case and in their order, each
// once, as the text writes them: "kneels", "massage beds", "her hands".
export function photoWords(text: string, treatments: readonly string[] = []): string[] {
  const words = readWords(text, treatments);
  const names = nameWords(treatments);
  const found: string[] = [];
  for (let i = 0; i < words.length; i += 1) {
    const match = ENTRIES.find((e) => e.words.every((w, k) => words[i + k] === w));
    if (!match) continue;
    const word = match.words.join(' ');
    const before = words[i - 1] ?? '';
    const after = words[i + match.words.length] ?? '';
    if (match.kind === 'held' && !WHOSE.has(before)) continue;
    if (match.kind === 'hands' && before === 'your') continue;
    if (match.kind === 'does' && after === 'out' && !OBJECTS.has(words[i + 2] ?? '')) continue;
    if (match.words.length === 1) {
      if (NOT_PHOTO.has(`${before} ${word}`) || NOT_PHOTO.has(`${word} ${after}`)) continue;
      if (names.some((name) => name.has(word) && (name.has(before) || name.has(after)))) continue;
    }
    const shown = match.kind === 'held' ? `${before} ${word}` : word;
    if (!found.includes(shown)) found.push(shown);
    i += match.words.length - 1;
  }
  return found;
}

// The photo's words in a post's answer, the caption after its question; null
// when it holds none. Only a post with a reason to book is read (a business
// that comes to its guests).
export function photoFault(post: Post, treatments: readonly string[] = []): string[] | null {
  if (!post.setup?.reason) return null;
  const found = photoWords(captionTexts(post).rest, treatments);
  return found.length > 0 ? found : null;
}
