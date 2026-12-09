import type { Profile } from '@/lib/brand/profile';
import type { Post } from './batch';
import { comesToGuests } from './guests';
import { clockLine, pinLine } from './lines';
import type { Offer } from './offer';

// What the post plan's model sees of the profile: public business facts only,
// never the 📍 line, which code writes under the caption
// (docs/specs/posts/clear-structure).
// Contact details and the street address never go to Gemini's free tier
// (decision 0003); code adds the call to action (docs/specs/posts/generate-copy,
// "The request").

export type PostsModelInput = Pick<
  Profile,
  | 'name'
  | 'summary'
  | 'category'
  | 'offerings'
  | 'highlights'
  | 'hours'
  | 'tone'
  | 'colours'
  | 'essence'
  | 'visualStyle'
> & { location: Omit<Profile['location'], 'address' | 'pinLine'> };

export function postsModelInput(profile: Profile): PostsModelInput {
  const { town, area, serviceArea } = profile.location;
  return {
    name: profile.name,
    summary: profile.summary,
    category: profile.category,
    offerings: profile.offerings,
    highlights: profile.highlights,
    location: { town, area, serviceArea },
    hours: profile.hours,
    tone: profile.tone,
    colours: profile.colours,
    essence: profile.essence,
    visualStyle: profile.visualStyle,
  };
}

function sortedJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(sortedJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : 1));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${sortedJson(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

// FNV-1a over what the model sees: a batch is out of date when this changes.
// Synchronous, so the browser and the server compute it the same way.
// FNV-1a over the text's code points, as 8 hex digits: enough to tell two
// versions apart, never to keep anything secret.
export function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
}

export function profileHash(profile: Profile): string {
  return hashText(sortedJson(postsModelInput(profile)));
}

// The lines after a caption: the maintainer's own WhatsApp line, with the
// offer's end on the line above it when a special offer is given (a
// Christmas offer's code line says it, docs/specs/posts/christmas-code), and no stop before
// the 👉 (docs/specs/posts/marketing-copy, "The offer's end, by the WhatsApp
// line", amended 2026-11-20). A business that comes to its guests gets its 📍
// and 🕑 lines first, each a paragraph, a line with nothing to say left out;
// with no WhatsApp, no lines (docs/specs/posts/clear-structure).
export function ctaFor(profile: Profile, offer?: Offer): string | null {
  const whatsapp = profile.contact.whatsapp?.value;
  if (!whatsapp) return null;
  const book = `👉 Book Your Wellness on WhatsApp today: ${whatsapp}`;
  const last = offer?.lastDay && !offer.occasion ? `Offer ends ${offer.lastDay}\n${book}` : book;
  if (!comesToGuests(profile)) return last;
  return [pinLine(profile), clockLine(profile), last].filter(Boolean).join('\n\n');
}

// A post's own line: the offer's end only on a post that carries the offer.
export function postCta(
  profile: Profile,
  post: Pick<Post, 'offer'>,
  batchOffer?: Offer,
): string | null {
  return ctaFor(profile, post.offer ? batchOffer : undefined);
}
