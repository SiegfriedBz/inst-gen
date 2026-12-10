import { describe, expect, test, vi } from 'vitest';
import {
  DEFAULT_ANSWERS,
  englishDay,
  isOver,
  mentionsDay,
  type Offer,
  type OfferAnswers,
  offerFits,
  offerSchema,
  offerUntil,
  pruneOffer,
  toOffer,
} from '@/lib/posts/offer';
import { svargaProfile } from './helpers/brand';

function profile(names = ['Thai Massage', 'Foot Reflexology']) {
  const p = svargaProfile();
  p.offerings = names.map((name) => ({ name, lengths: [], source: p.siteUrl }));
  return p;
}

const offer: Offer = {
  kind: 'discount',
  percent: 10,
  treatments: ['Thai Massage', 'Foot Reflexology'],
  until: '2026-10-27',
  lastDay: 'Tuesday 27 October',
};

describe('offerUntil', () => {
  const sunday = new Date(2026, 9, 25, 16, 0); // phone time
  test.each([
    ['today', '2026-10-25'],
    ['3days', '2026-10-27'],
    ['1week', '2026-10-31'],
  ] as const)('%s ends %s', (length, until) => {
    expect(offerUntil(sunday, length)).toBe(until);
  });
});

test('englishDay writes the long English day', () => {
  expect(englishDay('2026-10-27')).toBe('Tuesday 27 October');
});

describe('toOffer', () => {
  const today = new Date(2026, 9, 26);
  test('the default answers with one ticked treatment make a 10% offer until today', () => {
    expect(toOffer({ ...DEFAULT_ANSWERS, treatments: ['Thai Massage'] }, today)).toEqual({
      kind: 'discount',
      percent: 10,
      treatments: ['Thai Massage'],
      until: '2026-10-26',
      lastDay: 'Monday 26 October',
    });
  });
  test('no treatment ticked, no offer', () => {
    expect(toOffer(DEFAULT_ANSWERS, today)).toBeNull();
  });
  test.each([0, 91, 1.5])('percent %s, no offer', (percent) => {
    expect(
      toOffer({ ...DEFAULT_ANSWERS, percent, treatments: ['Thai Massage'] }, today),
    ).toBeNull();
  });
  test('a free extra needs its gift', () => {
    const answers = {
      ...DEFAULT_ANSWERS,
      kind: 'freeExtra' as const,
      treatments: ['Thai Massage'],
    };
    expect(toOffer(answers, today)).toBeNull();
    expect(toOffer({ ...answers, gift: 'Foot Reflexology' }, today)).toMatchObject({
      kind: 'freeExtra',
      gift: 'Foot Reflexology',
    });
  });
});

test('offerSchema refuses a lastDay that is not the until date', () => {
  expect(offerSchema.safeParse(offer).success).toBe(true);
  expect(offerSchema.safeParse({ ...offer, lastDay: 'Monday 27 October' }).success).toBe(false);
});

describe('offerFits and pruneOffer', () => {
  test('names among the offerings fit', () => {
    expect(offerFits(offer, profile())).toBe(true);
  });
  test('an unknown treatment does not fit', () => {
    expect(offerFits({ ...offer, treatments: ['Hot Stone'] }, profile())).toBe(false);
  });
  test('a treatment that left is dropped; none left, no offer', () => {
    expect(pruneOffer(offer, profile(['Thai Massage']))).toEqual({
      ...offer,
      treatments: ['Thai Massage'],
    });
    expect(pruneOffer(offer, profile(['Hot Stone']))).toBeNull();
  });
  test('a gift that left clears the offer', () => {
    const free: Offer = {
      kind: 'freeExtra',
      gift: 'Foot Reflexology',
      treatments: ['Thai Massage'],
      until: offer.until,
      lastDay: offer.lastDay,
    };
    expect(offerFits(free, profile())).toBe(true);
    expect(pruneOffer(free, profile(['Thai Massage']))).toBeNull();
  });
});

describe('mentionsDay', () => {
  test.each([
    'until Tuesday 27 October',
    'until 27 Oct.',
    'Book before Tue, 27 Oct',
    'until October 27th',
    'until the 27th of October',
    'UNTIL 27 OCTOBER',
  ])('"%s" names the 27th', (caption) => {
    expect(mentionsDay(caption, '2026-10-27')).toBe(true);
  });
  test.each(['until 27 November', 'until Tuesday', 'only 7 Oct', 'until 127 Oct'])(
    '"%s" does not',
    (caption) => expect(mentionsDay(caption, '2026-10-27')).toBe(false),
  );
});

describe('final review fixes', () => {
  test("a free extra's gift is never one of its paid treatments", () => {
    const answers = {
      ...DEFAULT_ANSWERS,
      kind: 'freeExtra' as const,
      gift: 'Foot Reflexology',
      treatments: ['Foot Reflexology', 'Thai Massage'],
    };
    expect(toOffer(answers, new Date(2026, 9, 26))?.treatments).toEqual(['Thai Massage']);
    expect(
      toOffer({ ...answers, treatments: ['Foot Reflexology'] }, new Date(2026, 9, 26)),
    ).toBeNull();
  });

  test("englishDay doesn't depend on the device's date formatting", () => {
    const spy = vi
      .spyOn(Intl, 'DateTimeFormat')
      .mockImplementation(
        () => ({ format: () => 'Tuesday, 27 October' }) as unknown as Intl.DateTimeFormat,
      );
    try {
      expect(englishDay('2026-10-27')).toBe('Tuesday 27 October');
    } finally {
      spy.mockRestore();
    }
  });
});

// docs/specs/posts/christmas-code: a Christmas offer has a last day, picked in
// its sheet, never after 7 January; docs/specs/posts/christmas-offer for the
// rest.
describe('a Christmas offer', () => {
  const answers = { ...DEFAULT_ANSWERS, treatments: ['Thai Massage'] };
  // Saturday 12 December 2026, on the phone.
  const today = new Date(2026, 11, 12);
  const on = (length: OfferAnswers['length'], day?: string) =>
    toOffer({ ...answers, length, ...(day ? { day } : {}) }, today, 'christmas');

  test('ends on the day its chip gives', () => {
    expect(on('3days')).toEqual({
      kind: 'discount',
      percent: 10,
      treatments: ['Thai Massage'],
      occasion: 'christmas',
      until: '2026-12-14',
      lastDay: 'Monday 14 December',
    });
  });

  test('or on a day the owner picks, from today to 7 January', () => {
    expect(on('day', '2026-12-24')?.until).toBe('2026-12-24');
    expect(on('day', '2026-12-12')?.until).toBe('2026-12-12');
    expect(on('day', '2027-01-07')?.lastDay).toBe('Thursday 7 January');
    expect(on('day')).toBeNull();
    expect(on('day', '2026-12-11')).toBeNull();
    expect(on('day', '2027-01-08')).toBeNull();
    expect(on('day', 'not a day')).toBeNull();
  });

  test('a chip never passes 7 January', () => {
    const late = toOffer({ ...answers, length: '1week' }, new Date(2027, 0, 5), 'christmas');
    expect(late?.until).toBe('2027-01-07');
    expect(late?.lastDay).toBe('Thursday 7 January');
  });

  test('the special offer has no day of its own', () => {
    expect(toOffer({ ...answers, length: 'day', day: '2026-12-24' }, today)).toBeNull();
  });

  test('ends by itself after its last day', () => {
    const christmas = on('3days') as Offer;
    expect(isOver(christmas, new Date(2026, 11, 14, 23, 59))).toBe(false);
    expect(isOver(christmas, new Date(2026, 11, 15))).toBe(true);
  });

  test('an offer without an occasion still needs its end date', () => {
    expect(
      offerSchema.safeParse({ kind: 'discount', percent: 10, treatments: ['Thai Massage'] })
        .success,
    ).toBe(false);
  });

  // 2.27 saved Christmas offers with no last day: a batch that carries one
  // still parses, so its suggestions stay.
  test('an offer saved before the code still parses', () => {
    expect(
      offerSchema.safeParse({
        kind: 'discount',
        percent: 10,
        treatments: ['Thai Massage'],
        occasion: 'christmas',
      }).success,
    ).toBe(true);
  });

  test('an offer saved before Christmas offers still parses, and ends on its last day', () => {
    const old = {
      kind: 'discount',
      percent: 10,
      treatments: ['Thai Massage'],
      until: '2026-10-27',
      lastDay: 'Tuesday 27 October',
    };
    expect(offerSchema.safeParse(old).success).toBe(true);
    expect(isOver(offerSchema.parse(old), new Date(2026, 9, 28))).toBe(true);
  });
});
