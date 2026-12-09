import type { BodyPart } from './setup';
import { folded } from './variety';

// The parts of the guest's body a text names, read against the part its
// image shows (docs/specs/posts/text-fits-image, "What code reads"). Code
// reads words, not meaning: the lists may grow.

// The words of each part an image can show, in the singular; "whole body"
// names none in particular.
export const PART_WORDS: Record<Exclude<BodyPart, 'whole body'>, readonly string[]> = {
  back: ['back'],
  'shoulders and neck': ['shoulder', 'neck'],
  legs: ['leg', 'calf', 'thigh', 'knee'],
  feet: ['foot', 'ankle', 'heel', 'sole', 'toe'],
  'arms and hands': ['arm', 'forearm', 'hand', 'wrist', 'finger'],
  head: ['head', 'scalp'],
};

const PLURALS: Record<string, string> = { calf: 'calves', foot: 'feet' };

// Words that also mean something else ("come back", "her hands", "on foot"):
// they count only as the guest's own.
const GUARDED = new Set(['back', 'head', 'hand', 'arm', 'finger', 'foot', 'heel', 'sole']);

const ACHES = new Set([
  'stiff',
  'sore',
  'tired',
  'tight',
  'tense',
  'aching',
  'achy',
  'heavy',
  'painful',
  'cramped',
  'knotted',
  'weary',
  'swollen',
]);
// What may stand between "your" and the word: "your tired lower back".
const MODIFIERS = new Set([
  ...ACHES,
  'lower',
  'upper',
  'middle',
  'whole',
  'own',
  'left',
  'right',
  'both',
]);
// What may follow the word: "back sore from the flight", "feet ache".
const AFTER = new Set([...ACHES, 'ache', 'aches', 'hurts', 'pain']);
const JOINS = new Set(['and', 'or', ',']);

// Set phrases that name no part: how the guest lies, and two idioms.
const SET_PHRASES = [
  /\b(?:lie|lies|lying|rest|rests|resting|flat) on your back\b/g,
  /\bo(?:n|ff) your feet\b/g,
  /\bhead to toes?\b/g,
];

type Form = { part: BodyPart; guarded: boolean };

// Every form a text may write, singular and plural, with its part.
const FORMS = new Map<string, Form>(
  (Object.entries(PART_WORDS) as [BodyPart, readonly string[]][]).flatMap(([part, words]) =>
    words.flatMap((word): [string, Form][] => {
      const form = { part, guarded: GUARDED.has(word) };
      return [
        [word, form],
        [PLURALS[word] ?? `${word}s`, form],
      ];
    }),
  ),
);

const BREAK = '.';

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Lower case, accents gone, one kind of apostrophe, the treatment names and
// the set phrases taken out. A line break ends a sentence as a stop does:
// folding would turn it into a space.
function cleaned(text: string, treatments: readonly string[]): string {
  let out = folded(text.replace(/\n+/g, ` ${BREAK} `)).replace(/[’‘]/g, "'");
  const names = treatments
    .map((name) => folded(name).replace(/[’‘]/g, "'").trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  for (const name of names) {
    out = out.replace(
      new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegex(name)}(?=$|[^\\p{L}\\p{N}])`, 'gu'),
      '$1 ',
    );
  }
  for (const phrase of SET_PHRASES) out = out.replace(phrase, ' ');
  return out;
}

// Words, commas, and one break for whatever ends a sentence or a line: an
// ache word before a full stop says nothing of the word after it.
function tokens(text: string): string[] {
  return (text.match(/[\p{L}\p{N}']+|,|[.!?;:]|\p{Extended_Pictographic}/gu) ?? []).map((t) =>
    /^[\p{L}\p{N}']+$/u.test(t) || t === ',' ? t : BREAK,
  );
}

// A guarded word is the guest's own right after "your", after "your" and one
// or two modifiers, next to a word for an ache, or joined to a body word
// that counts ("arms and hands", "neck or back").
function own(words: string[], i: number, counted: boolean[]): boolean {
  const prev = words[i - 1];
  if (prev === 'your' || ACHES.has(prev) || AFTER.has(words[i + 1])) return true;
  if (MODIFIERS.has(prev)) {
    const before = words[i - 2];
    if (before === 'your' || ACHES.has(before)) return true;
    if (MODIFIERS.has(before) && words[i - 3] === 'your') return true;
  }
  return JOINS.has(prev) && counted[i - 2] === true;
}

export type Named = { part: BodyPart; word: string };

// The parts of the guest's body a text names, in the order they appear, each
// with the word the text uses, in lower case.
export function partsNamed(text: string, treatments: readonly string[] = []): Named[] {
  const words = tokens(cleaned(text, treatments));
  const counted: boolean[] = [];
  const named: Named[] = [];
  for (const [i, word] of words.entries()) {
    const form = FORMS.get(word);
    counted[i] = form !== undefined && (!form.guarded || own(words, i, counted));
    if (form && counted[i]) named.push({ part: form.part, word });
  }
  return named;
}

// The text's own words for the parts it names, when it names at least one
// and none of them is its image's; null when it fits. A text that names no
// part fits any image, and a set-up of the whole body is never read.
export function otherPart(
  text: string,
  part: BodyPart,
  treatments: readonly string[] = [],
): string | null {
  if (part === 'whole body') return null;
  const named = partsNamed(text, treatments);
  if (named.length === 0 || named.some((n) => n.part === part)) return null;
  return [...new Set(named.map((n) => n.word))].join(', ');
}
