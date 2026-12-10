import { describe, expect, it } from 'vitest';
import type { Offer } from '@/lib/posts/offer';
import {
  codeLine,
  offerCode,
  offerLine,
  offerStory,
  offerTreatment,
  putOfferLineFirst,
  statesOffer,
  storyLine,
  withCodeLine,
  withOccasionEmoji,
  withoutCodeLine,
  withoutOccasionEmoji,
  withoutStoryCode,
} from '@/lib/posts/offer-line';

// An offer post's line, put by code (docs/specs/posts/offer-line-first), first
// again, its question after it (docs/specs/posts/short-captions, amended
// 2026-11-12).

const offer: Offer = {
  kind: 'discount',
  percent: 10,
  treatments: ['Thai Massage', 'Vietnamese Traditional Massage'],
  until: '2026-11-01',
  lastDay: 'Sunday 1 November',
};
const free: Offer = {
  kind: 'freeExtra',
  gift: 'Foot Reflexology',
  treatments: ['Thai Massage'],
  until: '2026-11-01',
  lastDay: 'Sunday 1 November',
};
const LINE = '10% off our 90-minute Thai Massage, until Sunday 1 November.';

describe('the offer line', () => {
  it('writes the discount line and the free extra line', () => {
    expect(offerLine(offer, 'Thai Massage')).toBe(LINE);
    expect(offerLine(free, 'Thai Massage')).toBe(
      'Free Foot Reflexology with a 90-minute Thai Massage, until Sunday 1 November.',
    );
  });

  it("takes the set-up's treatment, else the caption's, else none", () => {
    expect(offerTreatment(offer, 'Thai Massage', '')).toBe('Thai Massage');
    expect(offerTreatment(offer, 'Hot Stone', 'Our vietnamese traditional massage.')).toBe(
      'Vietnamese Traditional Massage',
    );
    expect(offerTreatment(offer, undefined, 'Warm oil tonight.')).toBeNull();
  });

  it('knows a sentence that states the offer', () => {
    expect(statesOffer('Book before 1 Nov.', offer)).toBe(true);
    expect(statesOffer(' 🌸 10 % off tonight.', offer)).toBe(true);
    expect(statesOffer('100% natural oils.', offer)).toBe(false);
    expect(statesOffer('A 110% welcome.', offer)).toBe(false);
    expect(statesOffer('Free foot reflexology with it!', free)).toBe(true);
    expect(statesOffer('Foot reflexology helps.', free)).toBe(false);
  });
});

describe('putOfferLineFirst', () => {
  const hook = 'Tight hips after a day exploring Da Nang? 🌸';

  it('keeps a line the model wrote first, its stop gone before a flower or not', () => {
    const caption = `${LINE}\n\n${hook} We come to your hotel.\n\nFree travel.`;
    expect(putOfferLineFirst(caption, LINE, offer)).toEqual({ caption, fix: null });
    const flowered = `${LINE.replace(/\.$/, '')} 🌺\n\n${hook} We come to your hotel.`;
    expect(putOfferLineFirst(flowered, LINE, offer)).toEqual({ caption: flowered, fix: null });
  });

  it('puts a line the model wrote second before the question', () => {
    expect(putOfferLineFirst(`${hook}\n\n${LINE}\n\nWe come to your hotel.`, LINE, offer)).toEqual({
      caption: `${LINE}\n\n${hook}\n\nWe come to your hotel.`,
      fix: 'put first',
    });
  });

  it('puts the line in place of the model own words for the offer', () => {
    expect(
      putOfferLineFirst(`${hook}\n\n10% off Thai this week, until 1 Nov!\n\nWe come.`, LINE, offer),
    ).toEqual({ caption: `${LINE}\n\n${hook}\n\nWe come.`, fix: 'put first' });
  });

  it("keeps the question's flower when the model's offer followed it", () => {
    expect(putOfferLineFirst(`Long flight? 🌸 ${LINE} Feel light again.`, LINE, offer)).toEqual({
      caption: `${LINE}\n\nLong flight? 🌸 Feel light again.`,
      fix: 'put first',
    });
  });

  it('adds a line the model left out, first, and no flower', () => {
    expect(putOfferLineFirst(`${hook} We come to your hotel.`, LINE, offer)).toEqual({
      caption: `${LINE}\n\n${hook} We come to your hotel.`,
      fix: 'added',
    });
  });

  it('gives the line alone when the caption only stated the offer', () => {
    expect(putOfferLineFirst('10% off, until 1 Nov!', LINE, offer)).toEqual({
      caption: LINE,
      fix: 'put first',
    });
  });
});

describe('offerStory', () => {
  it('keeps a story text that is the line and a flower, any of the five', () => {
    expect(offerStory(LINE, `${LINE} 🌸 Feel light.`, `${LINE} 🌺`, true)).toEqual({
      storyText: `${LINE} 🌺`,
      fix: null,
    });
    expect(offerStory(LINE, `${LINE} Feel light.`, LINE, false)).toEqual({
      storyText: LINE,
      fix: null,
    });
  });

  it("sets the story text from the caption's flower, else 🌸", () => {
    expect(offerStory(LINE, `${LINE} 🌼 Feel light.`, 'Long flight? 🌸', true)).toEqual({
      storyText: `${LINE} 🌼`,
      fix: 'set',
    });
    expect(offerStory(LINE, `${LINE} Feel light.`, undefined, true)).toEqual({
      storyText: `${LINE} 🌸`,
      fix: 'set',
    });
    expect(offerStory(LINE, LINE, 'Long flight?', false)).toEqual({ storyText: LINE, fix: 'set' });
  });

  it('gives no story text rather than one over 120', () => {
    const long = `Free Foot Reflexology with a 90-minute ${'Very '.repeat(12)}Long Massage, until Sunday 1 November.`;
    expect(offerStory(long, long, undefined, true)).toEqual({ fix: 'too long' });
  });
});

// docs/specs/posts/christmas-offer, "What the posts say": code's line opens
// on "Christmas offer: " with no end date, and code puts the 🎄 in front last.
describe('a Christmas offer line', () => {
  const christmas: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Traditional Balinese Massage'],
    occasion: 'christmas',
  };

  it('says Christmas offer, and no end date', () => {
    expect(offerLine(christmas, 'Traditional Balinese Massage')).toBe(
      'Christmas offer: 10% off our 90-minute Traditional Balinese Massage.',
    );
    expect(
      offerLine(
        {
          kind: 'freeExtra',
          gift: 'Foot Massage',
          treatments: ['Traditional Balinese Massage'],
          occasion: 'christmas',
        },
        'Traditional Balinese Massage',
      ),
    ).toBe('Christmas offer: free Foot Massage with a 90-minute Traditional Balinese Massage.');
  });

  it('gets its 🎄 once', () => {
    expect(withOccasionEmoji('Christmas offer: 10% off', christmas)).toBe(
      '🎄 Christmas offer: 10% off',
    );
    expect(withOccasionEmoji('🎄 Christmas offer: 10% off', christmas)).toBe(
      '🎄 Christmas offer: 10% off',
    );
    expect(withOccasionEmoji('10% off our 90-minute Thai Massage', offer)).toBe(
      '10% off our 90-minute Thai Massage',
    );
    expect(withoutOccasionEmoji(' 🎄  Christmas offer: 10% off', christmas)).toBe(
      'Christmas offer: 10% off',
    );
  });

  // 120 characters with its flower: it fits alone, not with the 🎄 in front.
  it('keeps room for its 🎄 in the story text', () => {
    const line = `Christmas offer: 10% off our 90-minute ${'X'.repeat(77)}.`;
    expect(offerStory(line, '', undefined, true).fix).toBe('set');
    expect(offerStory(line, '', undefined, true, 3)).toEqual({ fix: 'too long' });
  });
});

// docs/specs/posts/christmas-code, "The code": XMAS- and the last day's
// month and day, two digits each.
describe('a Christmas code', () => {
  const until14: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Thai Massage'],
    occasion: 'christmas',
    until: '2026-12-14',
    lastDay: 'Monday 14 December',
  };

  it('is XMAS- and the last day', () => {
    expect(offerCode(until14)).toBe('XMAS-1214');
    expect(offerCode({ ...until14, until: '2027-01-07', lastDay: 'Thursday 7 January' })).toBe(
      'XMAS-0107',
    );
  });

  it('only a Christmas offer with a last day has one', () => {
    expect(offerCode(offer)).toBeNull();
    expect(
      offerCode({
        kind: 'discount',
        percent: 10,
        treatments: ['Thai Massage'],
        occasion: 'christmas',
      }),
    ).toBeNull();
    expect(codeLine(offer)).toBeNull();
  });

  it('its story line puts the code right after the offer', () => {
    expect(storyLine(until14, 'Thai Massage')).toBe(
      'Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage.',
    );
    expect(storyLine(until14, 'Thai Massage', true)).toBe(
      'Christmas offer 🎁 XMAS-1214: 10% off our 90-minute Thai Massage.',
    );
    expect(
      storyLine(
        {
          kind: 'freeExtra',
          gift: 'Foot Massage',
          treatments: ['Thai Massage'],
          occasion: 'christmas',
          until: '2026-12-14',
          lastDay: 'Monday 14 December',
        },
        'Thai Massage',
      ),
    ).toBe('Christmas offer 🎁 Code XMAS-1214: free Foot Massage with a 90-minute Thai Massage.');
    expect(storyLine(offer, 'Thai Massage')).toBeNull();
  });

  it('its line goes right under the first line of a caption, once', () => {
    const shown =
      '🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌸\n\nTired legs today? 🌷';
    const withCode =
      '🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December\n\nTired legs today? 🌷';
    expect(withCodeLine(shown, until14)).toBe(withCode);
    expect(withCodeLine(withCode, until14)).toBe(withCode);
    expect(withoutCodeLine(withCode, until14)).toBe(shown);
    // An offer with no code leaves the caption as it is.
    expect(withCodeLine(shown, offer)).toBe(shown);
  });

  // The final review of 2026-12-09: the model may copy code's line in another
  // form; each goes, and only what holds a code.
  it('a copy of its line goes, in any form', () => {
    const LINE = '🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌸';
    const REST = '\n\nTired legs today? 🌷\n\n🛵 A therapist comes to your room. You rest 😊';
    for (const copy of [
      `${LINE}\n🎁 Code XMAS-1214, valid until Monday 14 December${REST}`,
      `${LINE}\nCode XMAS-1214, valid until Monday 14 December${REST}`,
      `${LINE} 🎁 Code XMAS-1214, valid until Monday 14 December${REST}`,
      `${LINE}\n🌸 🎁 Code XMAS-1214, valid until Monday 14 December${REST}`,
      `🎁 Code XMAS-1214, valid until Monday 14 December\n${LINE}${REST}`,
    ]) {
      expect(withoutCodeLine(copy, until14)).toBe(`${LINE}${REST}`);
    }
  });

  it('a sentence with a code goes, the rest of its paragraph stays', () => {
    expect(
      withoutCodeLine(
        'Hook?\n\nA therapist comes to your villa. Use code XMAS-1225 to book.',
        until14,
      ),
    ).toBe('Hook?\n\nA therapist comes to your villa.');
  });

  it("a line of the model's own that opens on 🎁 stays", () => {
    const own = 'Hook?\n\n🎁 A therapist comes to your villa. Your legs feel light.';
    expect(withoutCodeLine(own, until14)).toBe(own);
    // An offer with no code leaves every line.
    expect(withoutCodeLine(`Hook?\n🎁 Code XMAS-1214, valid until Monday 14 December`, offer)).toBe(
      'Hook?\n🎁 Code XMAS-1214, valid until Monday 14 December',
    );
  });

  it('the story text the model is shown has no code', () => {
    expect(
      withoutStoryCode(
        '🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage 🌷',
        until14,
      ),
    ).toBe('🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌷');
    expect(
      withoutStoryCode(
        '🎄 Christmas offer 🎁 XMAS-1214: 10% off our 90-minute Thai Massage 🌷',
        until14,
      ),
    ).toBe('🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌷');
  });

  it('its line says the code and the last day in words', () => {
    expect(codeLine(until14)).toBe('🎁 Code XMAS-1214, valid until Monday 14 December');
  });
});
