import { z } from 'zod';
import { LIMITS, type Profile } from '@/lib/brand/profile';
import { OCCASIONS, type Occasion, seasonEnd } from './occasions';

// Today's special offer (docs/specs/posts/special-offer): a percentage off,
// or a free treatment with a paid one, always on 90-minute sessions or
// longer, until a day on the phone's calendar. The owner's answers are taps,
// never free text, so no money amount can reach a caption. An offer for a
// special time (docs/specs/posts/christmas-offer) has a last day too, a chip's
// or a day the owner picks, never after its season
// (docs/specs/posts/christmas-code); 2.27 saved such offers with none.

export const OFFER_LIMITS = { percentMin: 1, percentMax: 90, minutes: 90 } as const;

// 'day' is a day of the owner's own, kept in the answers: a special time's
// sheet only.
export type OfferLength = 'today' | '3days' | '1week' | 'day';
export type OfferChip = Exclude<OfferLength, 'day'>;
const LENGTH_DAYS: Record<OfferChip, number> = { today: 0, '3days': 2, '1week': 6 };

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

// The day as the model reads it: "Tuesday 28 October". Written from fixed
// names, not the device's date formatting, so the phone and the server
// always agree on it.
export function englishDay(until: string): string {
  const [y, m, d] = until.split('-').map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${WEEKDAYS[weekday]} ${d} ${MONTH_NAMES[m - 1]}`;
}

const name = z.string().trim().min(1);
const shared = {
  treatments: z.array(name).min(1).max(LIMITS.offerings),
  until: z.iso.date().optional(),
  lastDay: z.string().optional(),
  occasion: z.enum(OCCASIONS).optional(),
};

export const offerSchema = z
  .discriminatedUnion('kind', [
    z.object({
      kind: z.literal('discount'),
      percent: z.number().int().min(OFFER_LIMITS.percentMin).max(OFFER_LIMITS.percentMax),
      ...shared,
    }),
    z.object({ kind: z.literal('freeExtra'), gift: name, ...shared }),
  ])
  // An offer for a special time saved by 2.27 has no end date: it still
  // parses, so a saved batch that carries it stays on the phone.
  .refine((offer) => offer.occasion !== undefined || offer.until !== undefined, {
    message: 'an offer has an end date',
    path: ['until'],
  })
  .refine((offer) => offer.until === undefined || offer.lastDay === englishDay(offer.until), {
    message: 'lastDay must be the until date in English',
    path: ['lastDay'],
  });
export type Offer = z.infer<typeof offerSchema>;

// What the sheet holds, kept so it reopens on the owner's answers.
export type OfferAnswers = {
  kind: 'discount' | 'freeExtra';
  percent: number;
  gift: string | null;
  treatments: string[];
  length: OfferLength;
  // The day picked, when `length` is 'day'.
  day?: string;
};

export const DEFAULT_ANSWERS: OfferAnswers = {
  kind: 'discount',
  percent: 10,
  gift: null,
  treatments: [],
  length: 'today',
};

// The last day from the phone's own calendar: "Today" ends today.
export function offerUntil(today: Date, length: OfferChip): string {
  const end = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + LENGTH_DAYS[length],
  );
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${end.getFullYear()}-${pad(end.getMonth() + 1)}-${pad(end.getDate())}`;
}

// Past midnight at the end of its last day, on the phone's clock; an offer
// with no end date never is.
export function isOver(offer: Offer, now: Date): boolean {
  return offer.until !== undefined && offerUntil(now, 'today') > offer.until;
}

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

// The offer's last day from the sheet's answers: a chip's, or the day the
// owner picked. For a special time it is never after its season: a chip that
// would pass it gives the season's last day, and a picked day must lie from
// today to that day. Only a special time's sheet has a day to pick.
export function lastDayOf(answers: OfferAnswers, today: Date, occasion?: Occasion): string | null {
  if (answers.length !== 'day') {
    const chip = offerUntil(today, answers.length);
    if (!occasion) return chip;
    const end = seasonEnd(occasion, today);
    // ISO days compare as text.
    if (chip > end) return end;
    return chip;
  }
  const day = answers.day;
  if (!occasion || !day || !ISO_DAY.test(day)) return null;
  return day >= offerUntil(today, 'today') && day <= seasonEnd(occasion, today) ? day : null;
}

export function toOffer(answers: OfferAnswers, today: Date, occasion?: Occasion): Offer | null {
  const until = lastDayOf(answers, today, occasion);
  if (!until) return null;
  const base = {
    treatments: answers.treatments,
    until,
    lastDay: englishDay(until),
    ...(occasion ? { occasion } : {}),
  };
  const offer =
    answers.kind === 'discount'
      ? { kind: 'discount' as const, percent: answers.percent, ...base }
      : {
          kind: 'freeExtra' as const,
          gift: answers.gift ?? '',
          ...base,
          // The gift is never one of the paid treatments.
          treatments: answers.treatments.filter((t) => t !== answers.gift),
        };
  const parsed = offerSchema.safeParse(offer);
  return parsed.success ? parsed.data : null;
}

function names(profile: Profile): Set<string> {
  return new Set(profile.offerings.map((o) => o.name));
}

export function offerFits(offer: Offer, profile: Profile): boolean {
  const known = names(profile);
  return (
    offer.treatments.every((t) => known.has(t)) &&
    (offer.kind !== 'freeExtra' || known.has(offer.gift))
  );
}

// A treatment renamed or removed since the offer was set leaves it; with no
// treatment or no gift left, there is no offer.
export function pruneOffer(offer: Offer, profile: Profile): Offer | null {
  const known = names(profile);
  const treatments = offer.treatments.filter((t) => known.has(t));
  if (treatments.length === 0) return null;
  if (offer.kind === 'freeExtra' && !known.has(offer.gift)) return null;
  return { ...offer, treatments };
}

export const PERCENT = /(\d{1,3})\s?%/g;

// The caption names the last day: its number with its month, in either
// order, full or short ("28 Oct", "October 28th", "the 28th of October").
export function mentionsDay(caption: string, until: string): boolean {
  const [, m, d] = until.split('-').map(Number);
  const full = MONTH_NAMES[m - 1].toLowerCase();
  const month = `(?:${full}|${full.slice(0, 3)})\\.?`;
  const day = `(?<!\\d)${d}(?:st|nd|rd|th)?(?!\\d)`;
  return new RegExp(`${day}\\s+(?:of\\s+)?${month}\\b|\\b${month}\\s+${day}`, 'i').test(caption);
}
