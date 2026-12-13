import type { PostsErrorCode } from './batch';

// One line in the server log per post plan, rewrite or new texts, like the brand read's
// (lib/brand/read-log.ts). It never holds a caption or anything the owner
// typed (docs/specs/posts/generate-copy, "Failures").

export type PostsLog = {
  host: string;
  kind: 'plan' | 'rewrite' | 'texts';
  model: string;
  promptVersion: string;
  // Posts in the final line, and flags across them.
  kept: number;
  flags: number;
  // Code's fixes to the story texts and a spa's emojis
  // (docs/specs/posts/story-text): counts only, never the text.
  storyCuts: number;
  // Story text sentences removed for a call to action (amended 2026-10-27).
  storyCtas: number;
  emojiFixes: number;
  // Code's fixes to the offer posts' lines and story texts
  // (docs/specs/posts/offer-line-first).
  offerFixes: number;
  priceFixes: number;
  // Code's records of sentences two posts share, and of words of the other
  // time of day (docs/specs/posts/day-and-night-copy).
  repeats: number;
  lightMisses: number;
  // Posts asked for once more because their text named another part of the
  // body than their image, and those left with the note
  // (docs/specs/posts/text-fits-image): counts only, never the text.
  partFixes: number;
  partMisses: number;
  // Posts asked for once more because their answer described its photo, and
  // those left with such an answer (docs/specs/posts/answer-wink): counts
  // only, never the text.
  photoFixes: number;
  photoMisses: number;
  // Posts asked for once more because their answer ended on a plain result,
  // and those left with one (docs/specs/posts/answer-wink, amended for couple
  // posts): counts only.
  winkFixes: number;
  winkMisses: number;
  // Posts asked for once more because a sentence of their answer passed 12
  // words, and those left with one (docs/specs/posts/answer-wink, amended
  // after the second posts-29 recordings): counts only.
  wordsFixes: number;
  wordsMisses: number;
  // null when the step ended before the model answered.
  modelMs: number | null;
  totalMs: number;
  outcome: 'final' | 'aborted' | PostsErrorCode;
  error?: string;
};

const ERROR_CHARS = 300;

export function formatPostsLog(log: PostsLog): string {
  const fields = [
    `host=${log.host}`,
    `kind=${log.kind}`,
    `model=${log.model}`,
    `prompt=${log.promptVersion}`,
    `kept=${log.kept}`,
    `flags=${log.flags}`,
    `story_cuts=${log.storyCuts}`,
    `story_ctas=${log.storyCtas}`,
    `emoji_fixes=${log.emojiFixes}`,
    `offer_fixes=${log.offerFixes}`,
    `price_fixes=${log.priceFixes}`,
    `repeats=${log.repeats}`,
    `light_misses=${log.lightMisses}`,
    `part_fixes=${log.partFixes}`,
    `part_misses=${log.partMisses}`,
    `photo_fixes=${log.photoFixes}`,
    `photo_misses=${log.photoMisses}`,
    `wink_fixes=${log.winkFixes}`,
    `wink_misses=${log.winkMisses}`,
    `words_fixes=${log.wordsFixes}`,
    `words_misses=${log.wordsMisses}`,
    `model_ms=${log.modelMs ?? '-'}`,
    `total_ms=${log.totalMs}`,
    `outcome=${log.outcome}`,
  ];
  if (log.error !== undefined) {
    const message = log.error.replace(/\s+/g, ' ').slice(0, ERROR_CHARS);
    fields.push(`error="${message.replaceAll('"', '\\"')}"`);
  }
  return `posts ${fields.join(' ')}`;
}
