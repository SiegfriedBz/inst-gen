import { describe, expect, it } from 'vitest';
import type { Profile } from '@/lib/brand/profile';
import { postText } from '@/lib/posts/edit';
import { ctaFor } from '@/lib/posts/input';
import { clockLine, pinLine } from '@/lib/posts/lines';
import type { Offer } from '@/lib/posts/offer';
import { SITE, spaProfile, svargaProfile } from './helpers/brand';
import { post } from './helpers/posts';

// The lines code writes under the caption of a business that comes to its
// guests (docs/specs/posts/clear-structure, "The lines under the caption").

const sen = (changes: Partial<Profile> = {}): Profile => {
  const p = svargaProfile();
  return {
    ...p,
    location: { ...p.location, town: { value: 'Da Nang', source: SITE } },
    highlights: [{ value: 'Free travel in our core areas', source: SITE }],
    hours: { value: '08:30-23:00 daily', source: SITE },
    ...changes,
  };
};
const withPin = (value: string) =>
  sen({ location: { ...sen().location, pinLine: { value, source: SITE } } });
const BOOK = '👉 Book Your Wellness on WhatsApp today: +6281234567890';
const offer: Offer = {
  kind: 'discount',
  percent: 10,
  treatments: ['Balinese massage'],
  until: '2026-10-27',
  lastDay: 'Tuesday 27 October',
};

describe('pinLine', () => {
  it("the read's line, after 📍", () => {
    expect(pinLine(withPin('Da Nang & Hoi An. Free travel to our core area'))).toBe(
      '📍 Da Nang & Hoi An. Free travel to our core area',
    );
  });

  it('a 📍 the owner typed is not written twice', () => {
    expect(pinLine(withPin('📍 Da Nang'))).toBe('📍 Da Nang');
  });

  it('with no line, the town and the first highlight that names free travel', () => {
    expect(pinLine(sen())).toBe('📍 Da Nang. Free travel in our core areas');
  });

  it('a stop that ends the highlight goes', () => {
    const highlights = [
      { value: 'Free travel within Canggu, Pererenan, Seminyak, and Kerobokan.', source: SITE },
    ];
    expect(pinLine({ ...svargaProfile(), highlights })).toBe(
      '📍 Canggu. Free travel within Canggu, Pererenan, Seminyak, and Kerobokan',
    );
  });

  it('"free travel" counts only as whole words; the town alone', () => {
    const highlights = [{ value: 'Carefree travellers love us', source: SITE }];
    expect(pinLine(sen({ highlights }))).toBe('📍 Da Nang');
  });

  it('no town, no line', () => {
    expect(pinLine(sen({ location: { ...sen().location, town: null } }))).toBeNull();
  });
});

describe('clockLine', () => {
  it('🕑 and the hours', () => {
    expect(clockLine(sen())).toBe('🕑 08h30 - 23h00 every day');
  });

  it('hours that skip a day, or none: no line', () => {
    expect(clockLine(sen({ hours: { value: 'Mo-Fr 09:00-21:00', source: SITE } }))).toBeNull();
    expect(clockLine(sen({ hours: null }))).toBeNull();
  });
});

describe('ctaFor, for a business that comes to its guests', () => {
  it('the 📍, 🕑 and 👉 lines, each a paragraph', () => {
    expect(ctaFor(sen())).toBe(
      `📍 Da Nang. Free travel in our core areas\n\n🕑 08h30 - 23h00 every day\n\n${BOOK}`,
    );
  });

  it("the offer's end stays on the line right above 👉", () => {
    expect(ctaFor(sen(), offer)).toBe(
      `📍 Da Nang. Free travel in our core areas\n\n🕑 08h30 - 23h00 every day\n\nOffer ends Tuesday 27 October\n${BOOK}`,
    );
  });

  it('a line with nothing to say is left out, with its blank line', () => {
    expect(ctaFor(sen({ hours: { value: 'Mo-Fr 09:00-21:00', source: SITE } }))).toBe(
      `📍 Da Nang. Free travel in our core areas\n\n${BOOK}`,
    );
  });

  it('no WhatsApp, no lines', () => {
    expect(ctaFor(sen({ contact: { ...sen().contact, whatsapp: null } }))).toBeNull();
  });

  it('any other business keeps the one 👉 line', () => {
    expect(ctaFor(spaProfile())).toBe(BOOK);
    expect(ctaFor(sen({ category: 'bakery' }))).toBe(BOOK);
  });

  it('the copied text is the caption, the three lines and the hashtags', () => {
    const shown = post({
      caption: 'Stiff back? 🌸\n\n🛵 A therapist comes to you 😊',
      hashtags: ['danang'],
    });
    expect(postText(shown, ctaFor(sen()) ?? '')).toBe(
      `Stiff back? 🌸\n\n🛵 A therapist comes to you 😊\n\n📍 Da Nang. Free travel in our core areas\n\n🕑 08h30 - 23h00 every day\n\n${BOOK}\n\n#danang`,
    );
  });
});
