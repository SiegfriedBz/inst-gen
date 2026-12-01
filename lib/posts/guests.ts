import type { Profile } from '@/lib/brand/profile';
import { isSpa } from './emoji';

// A business that comes to its guests (docs/specs/posts/reasons-to-book): a
// spa whose read found a service area, the only place the read writes that a
// business travels to its guests. Its posts sell reasons to book and read in
// five parts (docs/specs/posts/clear-structure). Here rather than in
// reasons.ts, so input.ts can ask without an import cycle.
export function comesToGuests(profile: Profile): boolean {
  return isSpa(profile.category) && !!profile.location.serviceArea?.value.trim();
}
