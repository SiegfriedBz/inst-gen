import type { Profile } from '@/lib/brand/profile';
import { type PostsModelInput, postsModelInput } from './input';
import { folded, holdsWords } from './variety';

// The highlights that turn a request away (docs/specs/posts/reasons-to-book,
// "The fact, dealt by code"): on the website they do their job; in a post
// they raise the doubt they answer, so the posts' AI never gets them. Facts
// are no longer dealt (docs/specs/posts/clear-structure).

// Words of a highlight that turns a request away ("Professional therapeutic
// massage only"). The list may grow.
const TURNS_AWAY = [
  'only',
  'strictly',
  'sexual',
  'sex',
  'erotic',
  'extra service',
  'extra services',
  'happy ending',
];

export function turnsAway(text: string): boolean {
  const plain = folded(text);
  return TURNS_AWAY.some((words) => holdsWords(plain, words));
}

// What a business that comes to its guests sends the posts' model: never a
// highlight that turns a request away. The profile's hash stays on
// postsModelInput, so no saved post goes out of date for it. (Here rather
// than in input.ts, which setup.ts imports: no import cycle.)
export function postsPromptInput(profile: Profile): PostsModelInput {
  const input = postsModelInput(profile);
  return { ...input, highlights: input.highlights.filter((h) => !turnsAway(h.value)) };
}
