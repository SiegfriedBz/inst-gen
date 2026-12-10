import { describe, expect, test } from 'vitest';
import {
  inSeason,
  OCCASION_INFO,
  occasionInSeason,
  seasonEnd,
  withoutOccasionThings,
} from '@/lib/posts/occasions';

// The special times (docs/specs/posts/christmas-offer): Christmas runs from
// 1 December to 7 January, both days included, on the phone's calendar.

describe('the Christmas season', () => {
  test.each([
    [new Date(2026, 10, 30, 23, 59), false],
    [new Date(2026, 11, 1, 0, 0), true],
    [new Date(2026, 11, 25, 12, 0), true],
    [new Date(2027, 0, 7, 23, 59), true],
    [new Date(2027, 0, 8, 0, 0), false],
    [new Date(2027, 5, 15, 12, 0), false],
  ])('%s: %s', (day, expected) => {
    expect(inSeason('christmas', day)).toBe(expected);
    expect(occasionInSeason(day)).toBe(expected ? 'christmas' : null);
  });
});

// docs/specs/posts/christmas-code: the last day an offer of the season can have.
describe('the end of the Christmas season', () => {
  test('is 7 January, next year from December', () => {
    expect(seasonEnd('christmas', new Date(2026, 11, 12))).toBe('2027-01-07');
    expect(seasonEnd('christmas', new Date(2026, 11, 1))).toBe('2027-01-07');
  });

  test('and this year in January', () => {
    expect(seasonEnd('christmas', new Date(2027, 0, 5))).toBe('2027-01-07');
    expect(seasonEnd('christmas', new Date(2027, 0, 7))).toBe('2027-01-07');
  });

  test('its code word is XMAS', () => {
    expect(OCCASION_INFO.christmas.code).toBe('XMAS');
  });
});

describe('Christmas things in an image prompt', () => {
  test('a sentence naming one goes, the others stay', () => {
    expect(
      withoutOccasionThings(
        'A therapist works on her back. A small Christmas tree glows by the window. Golden oil on the tray.',
        'christmas',
      ),
    ).toBe('A therapist works on her back. Golden oil on the tray.');
  });

  test.each([
    'Festive garlands hang above',
    'A red bauble on the tray',
    'Snow falls outside',
    'Fairy lights glow',
    'A Santa hat on the chair',
  ])('"%s" goes', (sentence) => {
    expect(withoutOccasionThings(`Hands on the back. ${sentence}.`, 'christmas')).toBe(
      'Hands on the back.',
    );
  });

  test('without an occasion nothing goes', () => {
    const text = 'Hands on the back. A small Christmas tree glows.';
    expect(withoutOccasionThings(text, undefined)).toBe(text);
  });
});
