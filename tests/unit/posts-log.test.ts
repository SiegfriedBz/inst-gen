import { describe, expect, test } from 'vitest';
import { formatPostsLog } from '@/lib/posts/log';

describe('formatPostsLog', () => {
  test('is one line with the step, model and times', () => {
    const line = formatPostsLog({
      host: 'svargabalimassage.com',
      kind: 'plan',
      model: 'gemini-3.5-flash-lite',
      promptVersion: 'posts-1',
      kept: 6,
      flags: 1,
      storyCuts: 0,
      storyCtas: 0,
      emojiFixes: 0,
      offerFixes: 0,
      priceFixes: 0,
      repeats: 0,
      lightMisses: 0,
      partFixes: 0,
      partMisses: 0,
      photoFixes: 0,
      photoMisses: 0,
      winkFixes: 0,
      winkMisses: 0,
      wordsFixes: 0,
      wordsMisses: 0,
      modelMs: 9000,
      totalMs: 9010,
      outcome: 'final',
    });
    expect(line).toBe(
      'posts host=svargabalimassage.com kind=plan model=gemini-3.5-flash-lite prompt=posts-1 kept=6 flags=1 story_cuts=0 story_ctas=0 emoji_fixes=0 offer_fixes=0 price_fixes=0 repeats=0 light_misses=0 part_fixes=0 part_misses=0 photo_fixes=0 photo_misses=0 wink_fixes=0 wink_misses=0 words_fixes=0 words_misses=0 model_ms=9000 total_ms=9010 outcome=final',
    );
  });

  test('keeps a short error message', () => {
    const line = formatPostsLog({
      host: 'h',
      kind: 'rewrite',
      model: 'm',
      promptVersion: 'posts-1',
      kept: 0,
      flags: 0,
      storyCuts: 0,
      storyCtas: 0,
      emojiFixes: 0,
      offerFixes: 0,
      priceFixes: 0,
      repeats: 0,
      lightMisses: 0,
      partFixes: 0,
      partMisses: 0,
      photoFixes: 0,
      photoMisses: 0,
      winkFixes: 0,
      winkMisses: 0,
      wordsFixes: 0,
      wordsMisses: 0,
      modelMs: null,
      totalMs: 5,
      outcome: 'model_busy',
      error: 'quota "exceeded"\nretry later',
    });
    expect(line).toContain('error="quota \\"exceeded\\" retry later"');
  });

  test('counts story cuts, emoji and offer fixes, repeats, light misses and second requests, never their text', () => {
    const line = formatPostsLog({
      host: 'h',
      kind: 'plan',
      model: 'm',
      promptVersion: 'posts-5',
      kept: 6,
      flags: 0,
      storyCuts: 1,
      storyCtas: 2,
      emojiFixes: 7,
      offerFixes: 3,
      priceFixes: 4,
      repeats: 2,
      lightMisses: 1,
      partFixes: 2,
      partMisses: 1,
      photoFixes: 3,
      photoMisses: 1,
      winkFixes: 2,
      winkMisses: 4,
      wordsFixes: 3,
      wordsMisses: 2,
      modelMs: 10,
      totalMs: 12,
      outcome: 'final',
    });
    expect(line).toContain(
      ' flags=0 story_cuts=1 story_ctas=2 emoji_fixes=7 offer_fixes=3 price_fixes=4 repeats=2 light_misses=1 part_fixes=2 part_misses=1 photo_fixes=3 photo_misses=1 wink_fixes=2 wink_misses=4 words_fixes=3 words_misses=2 model_ms=10 ',
    );
  });
});
