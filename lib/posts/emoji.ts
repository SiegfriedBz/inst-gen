// Flower emojis for spas (docs/specs/posts/story-text, "Emojis" and "Code's
// checks"): which businesses are spas, and code's fixes to their captions and
// story texts, so the rule holds whatever the model writes.

export const FLOWERS = ['🌸', '🌺', '🌼', '🌷', '🪷'] as const;

// Whole words of the category, case and accents ignored: "Mát-xa" is "mat-xa".
const SPA = /\b(spa|massage|pijat|mat[ -]xa|reflexology)\b/;

export function isSpa(category: string): boolean {
  const folded = category
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
  return SPA.test(folded);
}

// An emoji is one grapheme, with the joiners, skin tones and variation
// selectors that belong to it; a flag (two regional indicators) or a keycap
// (1️⃣) is one too.
const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
const PICTOGRAPH = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20E3/u;

export function graphemes(text: string): string[] {
  return Array.from(segmenter.segment(text), (s) => s.segment);
}

export function isEmoji(grapheme: string): boolean {
  return PICTOGRAPH.test(grapheme);
}

export function isFlower(grapheme: string): boolean {
  return (FLOWERS as readonly string[]).includes(grapheme.replace(/️/g, ''));
}

export function emojisIn(text: string): string[] {
  return graphemes(text).filter(isEmoji);
}

// The emoji takes the place of a stop right before it, spaces or a line break
// between them allowed; "?", "!" and "..." stay
// (docs/specs/posts/day-and-night-copy, "No stop before an emoji").
const STOP_BEFORE_EMOJI = new RegExp(`(?<!\\.)\\.(?=\\s*(?:${PICTOGRAPH.source}))`, 'gu');

export function dropStopsBeforeEmoji(text: string): string {
  return text.replace(STOP_BEFORE_EMOJI, '');
}

// What a removed emoji leaves: two spaces, a space before a stop, a space at
// either end of a line, a line left empty.
export function tidy(text: string): string {
  return text
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ +([.,!?])/g, '$1')
    .replace(/[ \t]+$/gm, '')
    .replace(/^[ \t]+/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Every emoji but the flowers goes, and the flowers past the maximum; each
// one removed is listed, for a record that merges it with later fixes
// (docs/specs/posts/clear-structure).
export function stripEmojis(
  text: string,
  maxFlowers: number,
): { text: string; fixes: string[]; removed: string[] } {
  const fixes: string[] = [];
  const removed: string[] = [];
  let flowers = 0;
  // A removed emoji leaves a space, so the words around it stay apart.
  const kept = graphemes(text).map((g) => {
    if (!isEmoji(g)) return g;
    if (!isFlower(g)) {
      fixes.push(`removed ${g}`);
      removed.push(g);
      return ' ';
    }
    flowers += 1;
    if (flowers <= maxFlowers) return g;
    fixes.push(`removed ${g} over ${maxFlowers} flower${maxFlowers === 1 ? '' : 's'}`);
    removed.push(g);
    return ' ';
  });
  return fixes.length > 0
    ? { text: tidy(kept.join('')), fixes, removed }
    : { text, fixes, removed };
}

export function addFlower(text: string): { text: string; fixes: string[] } {
  if (emojisIn(text).some(isFlower)) return { text, fixes: [] };
  return { text: `${text.trimEnd()} 🌸`, fixes: ['added 🌸'] };
}

const endsOnFlower = (text: string) => isFlower(graphemes(text.trimEnd()).at(-1) ?? '');

// Exactly two flowers in a spa's caption, kept to two before: one after its
// question, one at its end (docs/specs/posts/short-captions, amended
// 2026-11-10). A single line gets one, at its end.
export function twoFlowers(text: string): { text: string; fixes: string[] } {
  let out = text.trimEnd();
  const fixes: string[] = [];
  const count = () => emojisIn(out).filter(isFlower).length;
  const lineEnd = out.indexOf('\n');
  const first = lineEnd === -1 ? out : out.slice(0, lineEnd);
  if (
    count() < 2 &&
    lineEnd !== -1 &&
    !endsOnFlower(first) &&
    (count() === 0 || endsOnFlower(out))
  ) {
    out = `${first.trimEnd()} 🌸${out.slice(lineEnd)}`;
    fixes.push('added 🌸');
  }
  if (count() < 2 && !endsOnFlower(out)) {
    out = `${out} 🌸`;
    fixes.push('added 🌸');
  }
  return fixes.length > 0 ? { text: out, fixes } : { text, fixes };
}
