import { describe, expect, it } from 'vitest';
import type { Profile } from '@/lib/brand/profile';
import { postsPromptInput, turnsAway } from '@/lib/posts/facts';
import { postsModelInput } from '@/lib/posts/input';
import { SITE, svargaProfile } from './helpers/brand';

// The highlights that turn a request away (docs/specs/posts/reasons-to-book):
// the posts' AI never gets them. No fact is dealt since
// docs/specs/posts/clear-structure.

const SEN = [
  'Trained local Vietnamese therapists',
  'Free travel in our core areas',
  'Linens, towels and oils included',
  'Professional therapeutic massage only',
  'No upfront deposit required',
];
const TURNED_AWAY = 'Professional therapeutic massage only';

function withHighlights(values: string[]): Profile {
  return { ...svargaProfile(), highlights: values.map((value) => ({ value, source: SITE })) };
}

describe('a highlight that turns a request away', () => {
  it('is told by its words', () => {
    expect(turnsAway(TURNED_AWAY)).toBe(true);
    expect(turnsAway('Strictly no sexual services')).toBe(true);
    expect(turnsAway('No upfront deposit required')).toBe(false);
    expect(turnsAway('Free travel in our core areas')).toBe(false);
  });
});

describe("the model's profile", () => {
  it('never holds a highlight that turns a request away; the hashed one still does', () => {
    const profile = withHighlights(SEN);
    expect(postsPromptInput(profile).highlights.map((h) => h.value)).not.toContain(TURNED_AWAY);
    expect(postsModelInput(profile).highlights.map((h) => h.value)).toContain(TURNED_AWAY);
  });
});
