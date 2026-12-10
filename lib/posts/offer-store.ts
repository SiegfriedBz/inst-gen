import { z } from 'zod';
import type { Profile } from '@/lib/brand/profile';
import { openStore } from '@/lib/brand/store';
import { isOver, type OfferAnswers, offerSchema, pruneOffer } from './offer';

// Today's special offer, kept on the phone for the owner until midnight at
// the end of its last day, on the phone's clock; Google's reset leaves it
// (docs/specs/posts/special-offer, "How long it lasts"): one record per
// owner, with the sheet's answers so it reopens on them. Without IndexedDB
// nothing is kept.

const answersSchema = z.object({
  kind: z.enum(['discount', 'freeExtra']),
  percent: z.number(),
  gift: z.string().nullable(),
  treatments: z.array(z.string()),
  length: z.enum(['today', '3days', '1week', 'day']),
  day: z.iso.date().optional(),
}) satisfies z.ZodType<OfferAnswers>;

export const offerRecordSchema = z.object({
  ownerId: z.string().min(1),
  answers: answersSchema,
  offer: offerSchema,
  createdAt: z.iso.datetime(),
});
export type OfferRecord = z.infer<typeof offerRecordSchema>;

export async function saveOffer(record: OfferRecord): Promise<void> {
  const db = await openStore();
  await db?.put('offers', record);
}

export async function clearOffer(ownerId: string): Promise<void> {
  const db = await openStore();
  await db?.delete('offers', ownerId);
}

// A record whose last day has ended, one that no longer fits, or one whose
// treatments all left the business is deleted; names that left are dropped.
export async function loadOffer(
  ownerId: string,
  profile: Profile,
  now: Date,
): Promise<OfferRecord | null> {
  const db = await openStore();
  if (!db) return null;
  const parsed = offerRecordSchema.safeParse(await db.get('offers', ownerId));
  // An offer for a special time that 2.27 saved with no last day goes: the
  // owner sets it again, with one (docs/specs/posts/christmas-code).
  const dated = parsed.success && parsed.data.offer.until !== undefined;
  const live = parsed.success && dated && !isOver(parsed.data.offer, now);
  const offer = live ? pruneOffer(parsed.data.offer, profile) : null;
  if (!parsed.success || !offer) {
    await db.delete('offers', ownerId);
    return null;
  }
  if (offer.treatments.length === parsed.data.offer.treatments.length) return parsed.data;
  const kept = new Set(offer.treatments);
  const record = {
    ...parsed.data,
    offer,
    answers: {
      ...parsed.data.answers,
      treatments: parsed.data.answers.treatments.filter((t) => kept.has(t)),
    },
  };
  await db.put('offers', record);
  return record;
}
