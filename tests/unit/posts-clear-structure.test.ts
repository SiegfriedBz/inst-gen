import { describe, expect, it } from 'vitest';
import type { Dropped, ModelPost } from '@/lib/posts/batch';
import { checkPost, checkRewrite } from '@/lib/posts/checks';
import { emojiFixes } from '@/lib/posts/clear-structure';
import { emojisIn, FLOWERS } from '@/lib/posts/emoji';
import type { Offer } from '@/lib/posts/offer';
import { paragraphsOf } from '@/lib/posts/paragraphs';
import { SITE, spaProfile, svargaProfile } from './helpers/brand';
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

  // The posts-28 recordings of 2026-12-12 (docs/specs/posts/answer-wink): the
  // model put its 😊 after the answer's first sentence and its wink on a line
  // of its own, which went as a paragraph too many.
  it('an answer split over two lines, one sentence each, stays one answer', () => {
    const { post: checked, dropped } = check(
      'Stiff arms and hands after days of laptop work in Da Nang?\n\n🛵 A therapist comes to your hotel room. 😊\nYour keyboard hands can finally drop the mouse and rest.',
    );
    expect(checked?.caption).toBe(
      'Stiff arms and hands after days of laptop work in Da Nang? 🌸\n\n🛵 A therapist comes to your hotel room. Your keyboard hands can finally drop the mouse and rest 😊',
    );
    expect(dropped.filter((d) => d.field === 'caption')).toEqual([
      { field: 'caption', reason: 'post-1: answer joined from two lines' },
    ]);
  });

  // The final review of 2026-12-12: only the shape the model wrote is joined,
  // its own 😊 ending the answer's first line, and never without a stop.
  it('a split answer with no stop gets one', () => {
    const { post: checked } = check(
      'Stiff back after days on your laptop?\n\n🛵 A therapist comes to your room 😊\nThe laptop gets the night off.',
    );
    expect(checked?.caption).toBe(
      'Stiff back after days on your laptop? 🌸\n\n🛵 A therapist comes to your room. The laptop gets the night off 😊',
    );
  });

  const ALONE = '🛵 A therapist comes to your villa 😊';
  it.each([
    ['no 😊 of its own', 'A therapist comes to your villa.\nYour board can rest tonight.', ALONE],
    ['a treatment name', 'A therapist comes to your villa. 😊\nBalinese massage', ALONE],
    [
      'the booking line',
      'A therapist comes to your villa. 😊\nMessage us on WhatsApp to book.',
      ALONE,
    ],
    ['hashtags', 'A therapist comes to your villa. 😊\n#canggu #balimassage', ALONE],
    ['the hours', 'A therapist comes to your villa. 😊\nEvery day, 9am to 10pm.', ALONE],
    ['a question', 'A therapist comes to your villa. 😊\nWant a massage tonight? 🌸', ALONE],
    [
      'a whole answer before it',
      'A therapist comes to your villa. Your board can rest. 😊\nYour therapist is on her way.',
      '🛵 A therapist comes to your villa. Your board can rest 😊',
    ],
  ])('a line after the answer goes, joined to nothing (%s)', (_, answer, kept) => {
    const { post: checked, dropped } = check(
      `Sore back after the surf at Echo Beach? 🌸\n\n${answer}`,
    );
    expect(paragraphsOf(checked?.caption ?? '')).toEqual([
      'Sore back after the surf at Echo Beach? 🌸',
      kept,
    ]);
    expect(dropped.filter((d) => d.reason.includes('joined'))).toEqual([]);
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

// docs/specs/posts/christmas-offer and docs/specs/posts/christmas-code, "What
// the posts say": code's 🎄 line, its code line right under it, the story
// text on one line with the code early, and Christmas only at the top.
describe('a Christmas offer post', () => {
  const christmas: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    occasion: 'christmas',
    until: '2026-12-14',
    lastDay: 'Monday 14 December',
  };
  const checkWith = (given: Offer, treatment: string, caption: string, storyText?: string) =>
    checkPost(
      raw(caption, { type: 'offer', ...(storyText ? { storyText } : {}) }),
      svargaProfile(),
      'post-1',
      { offer: given, carries: true },
      setupAt('day', { treatment }),
    );
  const christmasPost = (caption: string, storyText?: string) =>
    checkWith(christmas, 'Balinese massage', caption, storyText);
  const CAPTION =
    '🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December\n\nTired legs after a day in Ubud? 🌸\n\n🛵 A therapist comes to your villa. Your legs feel light 😊';
  const STORY = '🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Balinese massage 🌸';

  it('opens on its 🎄 line, its code line under it, and the story text on one line', () => {
    const { post: checked } = christmasPost(
      'Tired legs after a day in Ubud? A therapist comes to your villa. Your legs feel light.',
    );
    expect(checked?.caption).toBe(CAPTION);
    expect(checked?.storyText).toBe(STORY);
    expect(checked?.cta).not.toContain('Offer ends');
    expect(checked?.unchecked.filter((f) => f.kind === 'offer')).toEqual([]);
    expect((checked?.storyUnchecked ?? []).filter((f) => f.kind === 'offer')).toEqual([]);
  });

  it("the model's own 🎄 is not doubled", () => {
    const { post: checked } = christmasPost(
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage. 🌸\n\nTired legs after a day in Ubud?\n\nA therapist comes to your villa. Your legs feel light.',
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage. 🌸',
    );
    expect(checked?.caption).toBe(CAPTION);
    expect(checked?.storyText).toBe(STORY);
  });

  // New texts: the model reads the owner's caption, code's lines included.
  it('a copied code line is not doubled', () => {
    const { post: checked } = christmasPost(CAPTION, STORY);
    expect(checked?.caption).toBe(CAPTION);
    expect(checked?.caption.match(/🎁/gu)).toHaveLength(1);
    expect(checked?.storyText).toBe(STORY);
    expect(checked?.storyText?.match(/🎄|🎁/gu)).toHaveLength(2);
  });

  it('Christmas under the first lines gets the note', () => {
    const { post: checked } = christmasPost(
      'Tired legs after a day in Ubud this Christmas? A therapist comes to your villa. Your legs feel light.',
    );
    expect(checked?.unchecked).toContainEqual({ kind: 'offer', text: 'Christmas' });
  });

  // The final review of 2026-12-09: a copy of code's line in another form
  // took the question and the answer's place, with no note.
  it('a copy of the code line in another form leaves the question and answer, recorded', () => {
    const LINE = '🎄 Christmas offer: 10% off our 90-minute Balinese massage. 🌸';
    const REST =
      '\n\nTired legs after a day in Ubud?\n\nA therapist comes to your villa. Your legs feel light.';
    for (const copy of [
      `${LINE}\nCode XMAS-1214, valid until Monday 14 December${REST}`,
      `${LINE} Code XMAS-1214, valid until Monday 14 December${REST}`,
      `${LINE}\n🌸 🎁 Code XMAS-1214, valid until Monday 14 December${REST}`,
    ]) {
      const { post: checked, dropped } = christmasPost(copy);
      expect(checked?.caption).toBe(CAPTION);
      expect(dropped).toContainEqual({ field: 'offer', reason: 'post-1: code line removed' });
    }
  });

  it('a long story text loses the word "Code"', () => {
    const free: Offer = {
      kind: 'freeExtra',
      gift: 'Surf & Sport Recovery Massage',
      treatments: ['Balinese Lulur Scrub & Massage'],
      occasion: 'christmas',
      until: '2026-12-14',
      lastDay: 'Monday 14 December',
    };
    const { post: checked } = checkWith(
      free,
      'Balinese Lulur Scrub & Massage',
      'Tired legs after a day in Ubud? A therapist comes to your villa. Your legs feel light.',
    );
    expect(checked?.storyText).toBe(
      '🎄 Christmas offer 🎁 XMAS-1214: free Surf & Sport Recovery Massage with a 90-minute Balinese Lulur Scrub & Massage 🌸',
    );
  });

  it('one that still passes 120 characters is left out and recorded', () => {
    const free: Offer = {
      kind: 'freeExtra',
      gift: 'Surf & Sport Recovery Massage for Two',
      treatments: ['Balinese Lulur Scrub & Massage'],
      occasion: 'christmas',
      until: '2026-12-14',
      lastDay: 'Monday 14 December',
    };
    const { post: checked, dropped } = checkWith(
      free,
      'Balinese Lulur Scrub & Massage',
      'Tired legs after a day in Ubud? A therapist comes to your villa. Your legs feel light.',
    );
    expect(checked?.storyText).toBeUndefined();
    expect(dropped).toContainEqual({
      field: 'offer',
      reason: 'post-1: offer line too long for the story text',
    });
  });

  // An offer 2.27 saved with no last day: its posts keep 2.27's shape.
  it('an offer with no last day gets no code line', () => {
    const { post: checked } = checkWith(
      { kind: 'discount', percent: 10, treatments: ['Balinese massage'], occasion: 'christmas' },
      'Balinese massage',
      'Tired legs after a day in Ubud? A therapist comes to your villa. Your legs feel light.',
    );
    expect(checked?.caption).not.toContain('🎁');
    expect(checked?.storyText).toBe(
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸',
    );
  });
});

// docs/specs/posts/answer-wink, amended for long first sentences: past 12
// words, the answer's first sentence loses "for a" and the treatment's name.
describe("the answer's first sentence within 12 words", () => {
  const profile = {
    ...svargaProfile(),
    offerings: [
      'Couple Massage',
      'Traditional Balinese Massage',
      'Balinese Lulur Scrub & Massage',
    ].map((name) => ({
      name,
      lengths: [],
      source: SITE,
    })),
  };
  const answerOf = (caption: string) => {
    const { post: checked, dropped } = checkPost(raw(caption), profile, 'post-1');
    return { answer: paragraphsOf(checked?.caption ?? '')[1], dropped };
  };

  it('takes the treatment out of a first sentence past 12 words, recorded', () => {
    const { answer, dropped } = answerOf(
      'Tight shoulders after the Marble Mountains together? 🌸\n\nTwo therapists come to your Da Nang hotel room for a Couple Massage this afternoon. For once, nobody has to wait their turn.',
    );
    expect(answer).toBe(
      '🛵 Two therapists come to your Da Nang hotel room this afternoon. For once, nobody has to wait their turn 😊',
    );
    expect(dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: treatment taken out of a first sentence of 15 words',
    });
  });

  it('keeps the treatment in a first sentence of 12 words or fewer', () => {
    const { answer, dropped } = answerOf(
      'Stiff back after the surf? 🌸\n\nA therapist comes to your villa tonight for a Couple Massage. Your board can rest.',
    );
    expect(answer).toContain('for a Couple Massage');
    expect(dropped.filter((d) => d.reason.includes('taken out'))).toEqual([]);
  });

  it('takes out "for your <treatment>" too', () => {
    const { answer } = answerOf(
      'Rain over Canggu tonight? 🌸\n\nA therapist comes to your Canggu villa room tonight for your Traditional Balinese Massage. The storm stays outside.',
    );
    expect(answer).toBe(
      '🛵 A therapist comes to your Canggu villa room tonight. The storm stays outside 😊',
    );
  });

  // Amended after the posts-29 recordings.
  it('takes out "with a <treatment>" too', () => {
    const { answer, dropped } = answerOf(
      'Tired arms and hands after days on your laptop in Seminyak? 🪷\n\nA therapist comes to your hotel tonight with a Balinese Lulur Scrub & Massage. The keyboard gets a break.',
    );
    expect(answer).toBe('🛵 A therapist comes to your hotel tonight. The keyboard gets a break 😊');
    expect(dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: treatment taken out of a first sentence of 13 words',
    });
  });

  // Amended after the first of the four requests: Svarga's recorded
  // sentence, which no "for" or "with" could shorten.
  it('turns "brings a <treatment> to" into "comes to", recorded', () => {
    const { answer, dropped } = answerOf(
      'Tired arms and hands after days on your laptop in Seminyak? 🪷\n\nA therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight. The keyboard gets a break.',
    );
    expect(answer).toBe(
      '🛵 A therapist comes to your hotel room tonight. The keyboard gets a break 😊',
    );
    expect(dropped).toContainEqual({
      field: 'words',
      reason: 'post-1: treatment taken out of a first sentence of 13 words',
    });
  });

  it('turns "bring your <treatment> to" into "come to"', () => {
    const { answer } = answerOf(
      'Tight shoulders after the Marble Mountains together? 🌸\n\nTwo therapists bring your Couple Massage to your Da Nang hotel room this afternoon. For once, nobody has to wait their turn.',
    );
    expect(answer).toBe(
      '🛵 Two therapists come to your Da Nang hotel room this afternoon. For once, nobody has to wait their turn 😊',
    );
  });

  it('keeps "brings a <treatment> to" in a first sentence of 12 words or fewer', () => {
    const { answer, dropped } = answerOf(
      'Stiff back after the surf? 🌸\n\nA therapist brings a Couple Massage to your villa tonight. Your board can rest.',
    );
    expect(answer).toContain('brings a Couple Massage to your villa');
    expect(dropped.filter((d) => d.reason.includes('taken out'))).toEqual([]);
  });

  it('leaves "brings a <treatment>" with no "to" after it', () => {
    const { answer, dropped } = answerOf(
      'Rain over Canggu tonight? 🌸\n\nA therapist brings a Traditional Balinese Massage right up the hill and into your Canggu villa tonight. The storm stays outside.',
    );
    expect(answer).toContain('brings a Traditional Balinese Massage right up the hill');
    expect(dropped.filter((d) => d.reason.includes('taken out'))).toEqual([]);
  });

  // The final review of 2026-12-14.
  it('leaves "brings a <treatment> to" when the guest doesn\'t follow "to"', () => {
    const { answer, dropped } = answerOf(
      'Rain over Canggu tonight? 🌸\n\nA therapist brings a Traditional Balinese Massage to life in your very own Canggu villa tonight. The storm stays outside.',
    );
    expect(answer).toBe(
      '🛵 A therapist brings a Traditional Balinese Massage to life in your very own Canggu villa tonight. The storm stays outside 😊',
    );
    expect(dropped.filter((d) => d.reason.includes('taken out'))).toEqual([]);
  });

  it('takes a name out only when it ends its phrase', () => {
    const { answer, dropped } = answerOf(
      'Tight shoulders after the Marble Mountains together? 🌸\n\nTwo therapists come to your Canggu villa room for the Couple Massage you both earned. For once, nobody has to wait their turn.',
    );
    expect(answer).toBe(
      '🛵 Two therapists come to your Canggu villa room for the Couple Massage you both earned. For once, nobody has to wait their turn 😊',
    );
    expect(dropped.filter((d) => d.reason.includes('taken out'))).toEqual([]);
    // A comma after the name: it goes.
    expect(
      answerOf(
        'Tight shoulders after the Marble Mountains together? 🌸\n\nTwo therapists come to your Da Nang hotel room for a Couple Massage, side by side. For once, nobody has to wait their turn.',
      ).answer,
    ).toBe(
      '🛵 Two therapists come to your Da Nang hotel room, side by side. For once, nobody has to wait their turn 😊',
    );
  });

  it('leaves a long first sentence with no treatment as it is', () => {
    const { answer, dropped } = answerOf(
      'Rain over Canggu tonight? 🌸\n\nA therapist comes all the way to your Canggu villa on the hill tonight. The storm stays outside.',
    );
    expect(answer).toBe(
      '🛵 A therapist comes all the way to your Canggu villa on the hill tonight. The storm stays outside 😊',
    );
    expect(dropped.filter((d) => d.reason.includes('taken out'))).toEqual([]);
  });
});

// docs/specs/posts/answer-wink, amended after the question requests: a long
// laptop question loses "of work".
describe('"of work" out of a long question', () => {
  const ANSWER =
    'A therapist comes to your hotel room. Your tired fingers finally get a break from the keyboard.';
  const questionOf = (question: string) => {
    const { post: checked, dropped } = checkPost(
      raw(`${question}\n\n${ANSWER}`),
      svargaProfile(),
      'post-1',
    );
    return { question: paragraphsOf(checked?.caption ?? '')[0], dropped };
  };
  const ofWork = (dropped: readonly Dropped[]) =>
    dropped.filter((d) => d.reason.includes('"of work"'));

  it('takes "of work" out of a question past 12 words, recorded', () => {
    const { question, dropped } = questionOf(
      'Stiff arms and hands after days of work on your laptop in Da Nang? 🌸',
    );
    expect(question).toBe('Stiff arms and hands after days on your laptop in Da Nang? 🌸');
    expect(ofWork(dropped)).toEqual([
      { field: 'words', reason: 'post-1: "of work" taken out of a question of 14 words' },
    ]);
  });

  it('keeps "of work" in a question of 12 words or fewer', () => {
    const { question, dropped } = questionOf(
      'Tired back after days of work on a laptop in An Thuong? 🌸',
    );
    expect(question).toBe('Tired back after days of work on a laptop in An Thuong? 🌸');
    expect(ofWork(dropped)).toEqual([]);
  });

  it('takes it out after "hours" and before "a laptop" too', () => {
    expect(
      questionOf(
        'Sore neck and stiff shoulders after long hours of work on a laptop in Seminyak? 🌸',
      ).question,
    ).toBe('Sore neck and stiff shoulders after long hours on a laptop in Seminyak? 🌸');
  });
});

// docs/specs/posts/answer-wink, amended after the posts-29 recordings: after
// the guest's place, the first sentence's closing "with" or "to" that holds
// the photo's words goes, whatever the sentence's length.
describe("the photo out of the answer's first sentence", () => {
  const profile = {
    ...svargaProfile(),
    offerings: ['Balinese Lulur Scrub & Massage'].map((name) => ({
      name,
      lengths: [],
      source: SITE,
    })),
  };
  const answerOf = (caption: string) => {
    const { post: checked, dropped } = checkPost(raw(caption), profile, 'post-1');
    return { answer: paragraphsOf(checked?.caption ?? '')[1], dropped };
  };
  const takenOut = (dropped: readonly Dropped[]) =>
    dropped.filter((d) => d.field === 'photo' && d.reason.includes('taken out'));

  it('takes out "with warm oil", recorded', () => {
    const { answer, dropped } = answerOf(
      'Stiff arms and hands after days on your laptop in Seminyak? 🌸\n\nA therapist comes to your Seminyak villa with warm oil. Your fingers can finally stop typing.',
    );
    expect(answer).toBe(
      '🛵 A therapist comes to your Seminyak villa. Your fingers can finally stop typing 😊',
    );
    expect(takenOut(dropped)).toEqual([
      { field: 'photo', reason: 'post-1: "with warm oil" taken out' },
    ]);
  });

  it('takes out "to stretch your muscles" and "with a mat"', () => {
    expect(
      answerOf(
        'Tired legs after the rice terraces? 🌸\n\nA therapist comes to your Canggu apartment to stretch your muscles. Your legs can finally forget the steps.',
      ).answer,
    ).toBe(
      '🛵 A therapist comes to your Canggu apartment. Your legs can finally forget the steps 😊',
    );
    const { answer, dropped } = answerOf(
      'Heavy legs after the rice terraces? 🌸\n\nA therapist visits your Canggu apartment with a mat. Your knees can finally stop counting steps.',
    );
    expect(answer).toBe(
      '🛵 A therapist visits your Canggu apartment. Your knees can finally stop counting steps 😊',
    );
    expect(takenOut(dropped)).toEqual([
      { field: 'photo', reason: 'post-1: "with a mat" taken out' },
    ]);
  });

  // The final review of 2026-12-14: a sentence that opened on "Your
  // therapist" lost its place.
  it('keeps the place after "Your therapist", and takes out the photo after it', () => {
    const { answer, dropped } = answerOf(
      'Tired legs after the rice terraces? 🌸\n\nYour therapist comes to your Canggu villa with warm oil. Your legs can finally forget the steps.',
    );
    expect(answer).toBe(
      '🛵 Your therapist comes to your Canggu villa. Your legs can finally forget the steps 😊',
    );
    expect(takenOut(dropped)).toEqual([
      { field: 'photo', reason: 'post-1: "with warm oil" taken out' },
    ]);
    expect(
      answerOf(
        'Tired legs after the rice terraces? 🌸\n\nYour therapist comes to you tonight to stretch your legs. The steps are behind you now.',
      ).answer,
    ).toBe('🛵 Your therapist comes to you tonight. The steps are behind you now 😊');
  });

  // The final review of 2026-12-14.
  it('adds no second stop after "p.m."', () => {
    const { answer } = answerOf(
      'Stiff arms and hands after days on your laptop in Seminyak? 🌸\n\nA therapist comes to your Seminyak villa at 8 p.m. with warm oil. Your fingers can finally stop typing.',
    );
    expect(answer).toBe(
      '🛵 A therapist comes to your Seminyak villa at 8 p.m. Your fingers can finally stop typing 😊',
    );
  });

  it("leaves the place, a photo before it, and a treatment's name", () => {
    for (const first of [
      'A therapist comes to your Canggu villa tonight.',
      'A therapist comes with warm oil to your villa.',
      'A therapist comes to your villa with a Balinese Lulur Scrub & Massage.',
    ]) {
      const { answer, dropped } = answerOf(
        `Rain over Canggu tonight? 🌸\n\n${first} The storm stays outside.`,
      );
      expect(answer).toBe(`🛵 ${first} The storm stays outside 😊`);
      expect(takenOut(dropped)).toEqual([]);
    }
  });
});
