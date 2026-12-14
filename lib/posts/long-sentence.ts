import { POSTS_LIMITS, type Post } from './batch';
import { captionTexts } from './parts';

// An answer's sentence past the 12 words asked for (docs/specs/posts/
// answer-wink, amended after the second posts-29 recordings). Code's own
// trims come first: what they leave long is asked for once more. The
// question keeps its own rule.

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
const withoutStop = (sentence: string) => sentence.replace(/[.!?]+$/u, '').trim();

// The longest sentence of a post's answer when it passes 12 words, as
// written but for its stop, with its count; the first of two as long. Null
// for an answer within them. Only a post with a reason to book is read (a
// business that comes to its guests); an offer post's first paragraph is
// code's own line.
export function longSentence(post: Post): { words: number; sentence: string } | null {
  if (!post.setup?.reason) return null;
  let longest: { words: number; sentence: string } | null = null;
  for (const sentence of captionTexts(post).rest.split('\n').filter(Boolean)) {
    const words = sentence.match(WORD)?.length ?? 0;
    if (words <= POSTS_LIMITS.sentenceAsked || words <= (longest?.words ?? 0)) continue;
    longest = { words, sentence: withoutStop(sentence.trim()) };
  }
  return longest;
}

// A reason post's question when it passes 12 words, as written but for its
// emoji, with its count (docs/specs/posts/answer-wink, amended for questions
// past 12 words): an offer post's after its lines. Null for a post with no
// reason, for a question of 12 words or fewer, and for a sentence that asks
// nothing: an offer post with no question has its answer there (the final
// review of 2026-12-14).
export function longQuestion(post: Post): { words: number; question: string } | null {
  if (!post.setup?.reason) return null;
  const question = captionTexts(post).question.trim();
  if (!question.endsWith('?')) return null;
  const words = question.match(WORD)?.length ?? 0;
  return words > POSTS_LIMITS.sentenceAsked ? { words, question } : null;
}
