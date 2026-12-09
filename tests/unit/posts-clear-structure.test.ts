import { describe, expect, it } from 'vitest';
import type { Dropped, ModelPost } from '@/lib/posts/batch';
import { checkPost, checkRewrite } from '@/lib/posts/checks';
import { emojiFixes } from '@/lib/posts/clear-structure';
import { emojisIn, FLOWERS } from '@/lib/posts/emoji';
import type { Offer } from '@/lib/posts/offer';
import { paragraphsOf } from '@/lib/posts/paragraphs';
import { spaProfile, svargaProfile } from './helpers/brand';
import { post, setupAt } from './helpers/posts';

// Code's fixes to the caption of a business that comes to its guests
// (docs/specs/posts/clear-structure, "Code's fixes to the caption"): the
// question with its flower, then 🛵, the answer and 😊.

function raw(caption: string, extra: Partial<ModelPost> = {}): ModelPost {
  return {
    type: 'moment',
    topic: 'After the flight',
    scene: 'treatment',
    caption,
    hashtags: ['canggu'],
    altText: 'A massage in a hotel room',
    imagePrompt: 'A hotel room at night',
    storyText: 'Just landed? We come to you 🌸',
    ...extra,
  };
}

const emoji = (dropped: Dropped[]) => dropped.filter((d) => d.field === 'emoji');
const flowers = (text: string) =>
  emojisIn(text).filter((e) => (FLOWERS as readonly string[]).includes(e)).length;
const check = (caption: string) => checkPost(raw(caption), svargaProfile(), 'post-1');

const offer: Offer = {
  kind: 'discount',
  percent: 10,
  treatments: ['Balinese massage'],
  until: '2026-10-27',
  lastDay: 'Tuesday 27 October',
};
const offered = (caption: string) =>
  checkPost(
    raw(caption, { type: 'offer' }),
    svargaProfile(),
    'post-1',
    { offer, carries: true },
    setupAt('day', { treatment: 'Balinese massage' }),
  );

const FIVE =
  'Stiff back from your flight to Da Nang? 🌸\n\n🛵 A therapist comes to your hotel room. Lie on your bed and just relax 😊';

describe('the question, 🛵 the answer 😊', () => {
  it('the five parts', () => {
    const { post: checked, dropped } = check(
      'Stiff back from your flight to Da Nang? 🌸\n\nA therapist comes to your hotel room. Lie on your bed and just relax.',
    );
    expect(checked?.caption).toBe(FIVE);
    expect(emoji(dropped)).toEqual([
      { field: 'emoji', reason: 'post-1: caption added 🛵, added 😊' },
    ]);
  });

  it('code puts the emojis in place, in one record', () => {
    const { post: checked, dropped } = check(
      'Stiff back from your flight to Da Nang?\n\nA therapist comes to your hotel room. Lie on your bed and just relax. 🌺',
    );
    expect(checked?.caption).toBe(FIVE);
    expect(emoji(dropped)).toEqual([
      { field: 'emoji', reason: 'post-1: caption added 🌸, added 🛵, added 😊, removed 🌺' },
    ]);
  });

  it('a fact paragraph written out of habit goes', () => {
    const { post: checked, dropped } = check(
      'Stiff back after your flight? 🌸\n\nA therapist comes to your room. You sleep well.\n\nFree travel in our core areas 🌺',
    );
    expect(paragraphsOf(checked?.caption ?? '')).toHaveLength(2);
    expect(dropped).toContainEqual({
      field: 'caption',
      reason: 'post-1: paragraph dropped "Free travel in our core areas 🌺"',
    });
  });

  it("the model's own 🛵 and 😊 are never doubled", () => {
    const { post: checked, dropped } = check(
      'Stiff back after your flight? 🌸 🛵\n\nA therapist comes to your room 😊 tonight. You sleep well.',
    );
    expect(checked?.caption).toBe(
      'Stiff back after your flight? 🌸\n\n🛵 A therapist comes to your room tonight. You sleep well 😊',
    );
    expect(emoji(dropped)).toEqual([]);
  });

  it('one flower ends the question', () => {
    const { post: checked } = check(
      'Tired legs 🌼 after the Marble Mountains? 🌺\n\nA therapist comes to your villa. Your legs feel light.',
    );
    expect(checked?.caption.split('\n')[0]).toBe('Tired legs after the Marble Mountains? 🌺');
    expect(flowers(checked?.caption ?? '')).toBe(1);
  });

  it('a mark that ends the answer stays', () => {
    const { post: checked } = check(
      'Stiff back after your flight? 🌸\n\nA therapist comes to your room. You sleep well!',
    );
    expect(checked?.caption.endsWith('You sleep well! 😊')).toBe(true);
  });

  it('with no answer left, no 🛵 or 😊', () => {
    const { post: checked } = check('Stiff back? 🌸\n\nOnly IDR 250k for 60 min.');
    expect(checked?.caption).toBe('Stiff back? 🌸');
  });

  it('an offer post: its line, its question alone, the answer', () => {
    const { post: checked } = offered(
      'Tired legs after climbing the Marble Mountains today? A therapist comes to your Non Nuoc villa. Your legs feel light for the rest of the afternoon.',
    );
    expect(checked?.caption).toBe(
      '10% off our 90-minute Balinese massage, until Tuesday 27 October 🌸\n\nTired legs after climbing the Marble Mountains today? 🌸\n\n🛵 A therapist comes to your Non Nuoc villa. Your legs feel light for the rest of the afternoon 😊',
    );
  });

  it('an offer post with no question: the paragraph after its line is the answer', () => {
    const { post: checked } = offered('A therapist comes to your villa. Your legs feel light.');
    expect(checked?.caption).toBe(
      '10% off our 90-minute Balinese massage, until Tuesday 27 October 🌸\n\n🛵 A therapist comes to your villa. Your legs feel light 😊',
    );
  });

  // The final review of 2026-12-01: the model wrote its offer line and its
  // question in one paragraph.
  it.each([
    [
      'after its flower',
      '10% off our 90-minute Balinese massage, until Tuesday 27 October 🌸 Tired legs after the Marble Mountains today? A therapist comes to your villa. Your legs feel light.',
    ],
    [
      'after its stop',
      '10% off our 90-minute Balinese massage, until Tuesday 27 October. Tired legs after the Marble Mountains today?\n\nA therapist comes to your villa. Your legs feel light.',
    ],
  ])('an offer line that shares its paragraph with the question goes alone (%s)', (_, caption) => {
    expect(offered(caption).post?.caption).toBe(
      '10% off our 90-minute Balinese massage, until Tuesday 27 October 🌸\n\nTired legs after the Marble Mountains today? 🌸\n\n🛵 A therapist comes to your villa. Your legs feel light 😊',
    );
  });

  it('a caption update of an old post gets the five parts', () => {
    const old = post({
      id: 'a',
      caption: 'Q? 🌸\n\nA. B.\n\nFact 🌺',
      setup: setupAt('night', { fact: 'Fact' }),
    });
    const answer = {
      posts: [
        {
          id: 'a',
          caption:
            'Stiff back after your flight? 🌸\n\nA therapist comes to your room. You sleep well.\n\nOpen until 11 pm 🌺',
          hashtags: ['canggu'],
          altText: 'A massage',
          storyText: 'Just landed? We come to you 🌸',
        },
      ],
    };
    const { posts } = checkRewrite(answer, [old], svargaProfile());
    expect(posts[0].caption).toBe(
      'Stiff back after your flight? 🌸\n\n🛵 A therapist comes to your room. You sleep well 😊',
    );
  });

  it('any other business keeps three paragraphs and two flowers', () => {
    const { post: checked } = checkPost(
      raw(
        'Stiff back after your flight? 🌸\n\nA therapist comes to your room. You sleep well.\n\nFree travel in our core areas',
      ),
      spaProfile(),
      'post-1',
    );
    expect(checked?.caption.endsWith('Free travel in our core areas 🌸')).toBe(true);
    expect(checked?.caption).not.toContain('🛵');
  });
});

describe('emojiFixes', () => {
  it('an emoji removed and added again counts as neither', () => {
    expect(emojiFixes(['🛵', '😊'], ['🛵', '😊'])).toEqual([]);
  });

  it('the added ones in order, then the removed ones', () => {
    expect(emojiFixes(['🌺'], ['🌸', '🛵', '😊'])).toEqual([
      'added 🌸',
      'added 🛵',
      'added 😊',
      'removed 🌺',
    ]);
  });
});

// docs/specs/posts/christmas-offer, "What the posts say": code's line, the
// 🎄 in front, once; no end date.
describe('a Christmas offer post', () => {
  const christmas: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    occasion: 'christmas',
  };
  const christmasPost = (caption: string, storyText?: string) =>
    checkPost(
      raw(caption, { type: 'offer', ...(storyText ? { storyText } : {}) }),
      svargaProfile(),
      'post-1',
      { offer: christmas, carries: true },
      setupAt('day', { treatment: 'Balinese massage' }),
    );

  it('opens on its 🎄 and its line, the story text too, with no end', () => {
    const { post: checked } = christmasPost(
      'Christmas for the two of you after a day in Ubud? A therapist comes to your villa. Your legs feel light.',
    );
    expect(checked?.caption).toBe(
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸\n\nChristmas for the two of you after a day in Ubud? 🌸\n\n🛵 A therapist comes to your villa. Your legs feel light 😊',
    );
    expect(checked?.storyText).toBe(
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸',
    );
    expect(checked?.cta).not.toContain('Offer ends');
  });

  it("the model's own 🎄 is not doubled", () => {
    const { post: checked } = christmasPost(
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage. 🌸\n\nChristmas for the two of you after a day in Ubud?\n\nA therapist comes to your villa. Your legs feel light.',
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage. 🌸',
    );
    expect(checked?.caption.match(/🎄/gu)).toHaveLength(1);
    expect(checked?.caption).toMatch(
      /^🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸\n\n/,
    );
    expect(checked?.storyText).toBe(
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸',
    );
  });
});
