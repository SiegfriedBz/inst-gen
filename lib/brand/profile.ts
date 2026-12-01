import { z } from 'zod';

// The brand profile read from a business's website
// (docs/specs/brand/extract-site/spec.md). One schema serves the model's
// output, the route's response, and later the browser store and the panel.

const text = z.string().min(1);

function maxWords(max: number) {
  return text.refine((value) => value.trim().split(/\s+/).length <= max, {
    message: `at most ${max} words`,
  });
}

// A fact and where it came from: a page URL, "model" for a colour or style
// the model inferred from images, or "owner" for a value the owner typed in
// the brand panel (docs/specs/brand/brand-panel). Code may also write a
// short tag for a colour it read, like "theme-color".
export const OWNER_SOURCE = 'owner';

export function sourced<T extends z.ZodType>(value: T) {
  return z.object({ value, source: text });
}

const hex = z.string().regex(/^#[0-9a-f]{6}$/);
export const COLOUR_ROLES = ['primary', 'accent', 'background', 'text'] as const;

const colour = z.object({ hex, role: z.enum(COLOUR_ROLES), source: text });

const location = z.object({
  town: sourced(text).nullable(),
  area: sourced(text).nullable(),
  address: sourced(text).nullable(),
  serviceArea: sourced(text).nullable(),
  // The line a business that comes to its guests shows after 📍 on its posts
  // (docs/specs/posts/clear-structure): written by the read, changed by the
  // owner, never sent to the posts' AI.
  pinLine: sourced(text).nullable(),
});

const contact = z.object({
  whatsapp: sourced(text).nullable(),
  phone: sourced(text).nullable(),
  email: sourced(text).nullable(),
  instagram: sourced(text).nullable(),
  bookingUrl: sourced(text).nullable(),
});

const visualStyle = z.object({
  summary: maxWords(12),
  palette: text,
  light: text,
  textures: text,
  mood: text,
});

// Limits of the final profile; code trims the model's answer to them.
export const LIMITS = {
  summaryWords: 25,
  styleSummaryWords: 12,
  offerings: 20,
  highlights: 8,
  tone: 5,
  colours: 5,
  feeling: 4,
  placeSymbols: 5,
  senses: 5,
  moments: 6,
  promiseWords: 20,
  // From the essence search (docs/specs/brand/search-essence).
  searchTerms: 8,
  searchTermWords: 6,
  searchMoments: 3,
  searchSymbols: 2,
  // The therapists' look (docs/specs/posts/therapists-look); the characters
  // match what the image route takes.
  staffLookWords: 30,
  staffLookChars: 300,
  // Every length of a treatment (docs/specs/questions/first-answer).
  lengths: 6,
  // The read's 📍 line (docs/specs/posts/clear-structure); the owner's is kept
  // as typed.
  pinLineWords: 14,
} as const;

// One length of a treatment with its price, each as its page writes them: a
// duration, a price, or both (docs/specs/questions/first-answer, "Every length
// and its price").
export const lengthSchema = z
  .object({ duration: text.optional(), price: text.optional() })
  .refine((length) => length.duration !== undefined || length.price !== undefined, {
    message: 'a duration or a price',
  });
export type Length = z.infer<typeof lengthSchema>;

const offering = z.object({
  name: text,
  description: text.optional(),
  lengths: z.array(lengthSchema).max(LIMITS.lengths),
  source: text,
});

// What the model fills in. It has no limits: a model answer a word or an item
// over a limit is trimmed by code (lib/brand/checks.ts), not refused.
const loose = z.string();
const looseSourced = z.object({ value: loose, source: loose }).nullable();

export const modelProfileSchema = z.object({
  name: looseSourced,
  summary: looseSourced,
  category: loose,
  offerings: z.array(
    z.object({
      name: loose,
      description: loose.optional(),
      lengths: z
        .array(z.object({ duration: loose.optional(), price: loose.optional() }))
        .optional(),
      source: loose,
    }),
  ),
  highlights: z.array(z.object({ value: loose, source: loose })),
  location: z.object({
    town: looseSourced,
    area: looseSourced,
    address: looseSourced,
    serviceArea: looseSourced,
    pinLine: looseSourced,
  }),
  contact: z.object({
    whatsapp: looseSourced,
    phone: looseSourced,
    email: looseSourced,
    instagram: looseSourced,
    bookingUrl: looseSourced,
  }),
  hours: looseSourced,
  tone: z.array(loose),
  colours: z.array(z.object({ hex: loose, role: z.enum(COLOUR_ROLES), source: loose })),
  essence: z
    .object({
      promise: looseSourced,
      feeling: z.array(loose),
      placeSymbols: z.array(loose),
      senses: z.array(loose),
      moments: z.array(z.object({ value: loose, source: loose })),
    })
    .nullable(),
  visualStyle: z
    .object({ summary: loose, palette: loose, light: loose, textures: loose, mood: loose })
    .nullable(),
  staffLook: looseSourced,
});

export type ModelProfile = z.infer<typeof modelProfileSchema>;

export const profileSchema = z.object({
  schemaVersion: z.literal(5),
  siteUrl: z.url(),
  readAt: z.iso.datetime(),
  pagesRead: z.array(z.url()).min(1).max(8),
  thin: z.boolean(),
  name: sourced(text),
  summary: sourced(maxWords(LIMITS.summaryWords)).nullable(),
  category: text,
  offerings: z.array(offering).max(LIMITS.offerings),
  highlights: z.array(sourced(text)).max(LIMITS.highlights),
  location,
  contact,
  hours: sourced(text).nullable(),
  tone: z.array(text).max(LIMITS.tone),
  colours: z.array(colour).max(LIMITS.colours),
  logoUrl: sourced(z.url()).nullable(),
  // What the business is about, where, why people come and how they should
  // feel. Only moments are facts; the rest is interpretation (spec, "The essence").
  essence: z.object({
    promise: sourced(maxWords(LIMITS.promiseWords)).nullable(),
    feeling: z.array(text).max(LIMITS.feeling),
    placeSymbols: z.array(text).max(LIMITS.placeSymbols),
    senses: z.array(text).max(LIMITS.senses),
    moments: z.array(sourced(text)).max(LIMITS.moments),
    // What people type to find this trade in this town, from the essence
    // search (docs/specs/brand/search-essence); empty until it has run.
    searchTerms: z.array(maxWords(LIMITS.searchTermWords)).max(LIMITS.searchTerms),
  }),
  visualStyle: visualStyle.nullable(),
  photoUrls: z.array(z.url()),
  promptVersion: text,
  dropped: z.array(z.object({ field: text, reason: text })),
  // When the essence search last succeeded, and with which prompt.
  searchedAt: z.iso.datetime().nullable(),
  searchPromptVersion: text.nullable(),
  // What the therapists wear, and their hair, for the images
  // (docs/specs/posts/therapists-look): a page's URL, "model" from the
  // photos, or "owner".
  staffLook: sourced(maxWords(LIMITS.staffLookWords).max(LIMITS.staffLookChars)).nullable(),
});

export type Profile = z.infer<typeof profileSchema>;

type Saved = Record<string, unknown>;

// Version 1, before the essence search: no search terms, no look.
function fromV1(profile: Saved): Saved {
  const essence = profile.essence && typeof profile.essence === 'object' ? profile.essence : {};
  return {
    ...profile,
    schemaVersion: 3,
    essence: { ...essence, searchTerms: [] },
    searchedAt: null,
    searchPromptVersion: null,
    staffLook: null,
  };
}

// Version 3 gave a treatment one price and one duration: they become its one
// length.
function oneLength(saved: unknown): unknown {
  if (!saved || typeof saved !== 'object') return saved;
  const { price, duration, ...rest } = saved as Saved;
  if (Array.isArray(rest.lengths)) return rest;
  const parts = {
    ...(typeof duration === 'string' && duration && { duration }),
    ...(typeof price === 'string' && price && { price }),
  };
  return { ...rest, lengths: Object.keys(parts).length > 0 ? [parts] : [] };
}

// A profile saved as version 1 (before the essence search), 2 (before the
// therapists' look), 3 (before every length of a treatment) or 4 (before the
// 📍 line) reads as version 5; anything else comes back unchanged, for the
// schema to judge.
export function upgradeProfile(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  let profile = raw as Saved;
  if (profile.schemaVersion === 1) profile = fromV1(profile);
  if (profile.schemaVersion === 2) profile = { ...profile, schemaVersion: 3, staffLook: null };
  if (profile.schemaVersion === 3) {
    const { offerings } = profile;
    profile = {
      ...profile,
      schemaVersion: 4,
      offerings: Array.isArray(offerings) ? offerings.map(oneLength) : offerings,
    };
  }
  if (profile.schemaVersion === 4) {
    const location =
      profile.location && typeof profile.location === 'object' ? profile.location : {};
    profile = { ...profile, schemaVersion: 5, location: { ...location, pinLine: null } };
  }
  return profile;
}

export type DeepPartial<T> = T extends (infer U)[]
  ? DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export type PartialProfile = DeepPartial<Profile>;

export const ERROR_CODES = [
  'invalid_url',
  'blocked_address',
  'unreachable',
  'robots_disallowed',
  'model_busy',
  'model_timeout',
  'model_failed',
] as const;

export type BrandErrorCode = (typeof ERROR_CODES)[number];

export const ERROR_STATUS: Record<BrandErrorCode, number> = {
  invalid_url: 400,
  blocked_address: 400,
  unreachable: 502,
  robots_disallowed: 403,
  model_busy: 503,
  model_timeout: 504,
  model_failed: 502,
};
