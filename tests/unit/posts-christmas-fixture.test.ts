import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { FIXTURES_DIR, fixtureChristmasOffer, fixtureProfile } from '@/lib/brand/fixtures';
import { offerSchema } from '@/lib/posts/offer';

// The evals' Christmas offer (docs/specs/posts/christmas-offer, "Testing
// it"): 10% off the fixture's first two treatments, until Monday 14 December
// 2026, so its code is XMAS-1214 (docs/specs/posts/christmas-code).
describe("a fixture's Christmas offer", () => {
  test.each(['sen', 'svarga'])('%s', { timeout: 20_000 }, async (slug) => {
    const profile = await fixtureProfile(join(FIXTURES_DIR, slug));
    const offer = fixtureChristmasOffer(profile);
    expect(offerSchema.safeParse(offer).success).toBe(true);
    expect(offer).toEqual({
      kind: 'discount',
      percent: 10,
      treatments: profile.offerings.slice(0, 2).map((o) => o.name),
      occasion: 'christmas',
      until: '2026-12-14',
      lastDay: 'Monday 14 December',
    });
  });
});
