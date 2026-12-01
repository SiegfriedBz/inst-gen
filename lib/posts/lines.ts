import type { Profile } from '@/lib/brand/profile';
import { hoursLine } from './hours';

// The 📍 and 🕑 lines code writes under the caption of a business that comes
// to its guests, above its 👉 line (docs/specs/posts/clear-structure, "The
// lines under the caption"). Each comes from "Your business", so an edit
// there reaches every post with no AI call.

const PIN = '📍';
const FREE_TRAVEL = /\bfree travel\b/i;

// The profile's 📍 line, written by the read or the owner, a 📍 typed at its
// start dropped; or else the town and the first highlight that names free
// travel, its last stop gone; or the town alone; or none.
export function pinLine(profile: Profile): string | null {
  const own = profile.location.pinLine?.value.trim().replace(/^📍\s*/u, '');
  if (own) return `${PIN} ${own}`;
  const town = profile.location.town?.value.trim();
  if (!town) return null;
  const travel = profile.highlights
    .map(({ value }) => value.trim())
    .find((value) => FREE_TRAVEL.test(value));
  return travel ? `${PIN} ${town}. ${travel.replace(/\.$/, '')}` : `${PIN} ${town}`;
}

// The opening hours as code writes them, or none.
export function clockLine(profile: Profile): string | null {
  const hours = profile.hours?.value.trim();
  const line = hours ? hoursLine(hours) : null;
  return line ? `🕑 ${line}` : null;
}
