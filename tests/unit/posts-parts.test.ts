import { describe, expect, it } from 'vitest';
import { withoutCodeLine } from '@/lib/posts/offer-line';
import {
  otherPart,
  PART_WORDS,
  partFault,
  partsNamed,
  treatmentNames,
  withPartFlags,
} from '@/lib/posts/parts';
import type { BodyPart } from '@/lib/posts/setup';
import { questionOf } from '@/lib/posts/variety';
import { senProfile } from './helpers/brand';
import { post, setupAt } from './helpers/posts';

// The parts of the guest's body a text names, read against the part its
// image shows (docs/specs/posts/text-fits-image, "What code reads").

const TREATMENTS = ['Four-Hands Massage', 'Foot Reflexology', 'Thai Massage'];

describe('otherPart', () => {
  // [the text, the part its image shows, the text's own words when it names
  // another part]. The first five are the recorded posts of the spec's Goal.
  const cases: [string, BodyPart, string | null][] = [
    ['Stiff back from days of laptop work this Christmas in Da Nang?', 'arms and hands', 'back'],
    [
      'Your back eases and you finish your work with light shoulders',
      'arms and hands',
      'back, shoulders',
    ],
    [
      'Stiff neck and shoulders after days of work on your laptop in Son Tra?',
      'arms and hands',
      'neck, shoulders',
    ],
    ['Sore legs after a long surf at Echo Beach this Christmas?', 'back', 'legs'],
    ['Marble Mountains in your legs?', 'shoulders and neck', 'legs'],
    // Texts that fit their image.
    ['Stiff arms and hands from days of laptop work in Seminyak?', 'arms and hands', null],
    ['Stiff neck and back after your flight?', 'back', null],
    ['Is your back stiff from a long flight to Da Nang?', 'back', null],
    ['She works your back loose, and you rest well', 'back', null],
    [
      'They work in sync across your shoulders and neck while you stay indoors',
      'shoulders and neck',
      null,
    ],
    ['Tired legs after exploring the Marble Mountains?', 'legs', null],
    // A text that names no part fits any image.
    ['Raining outside and staying in this Christmas?', 'legs', null],
    // A plain word counts wherever it stands.
    ['Laptop neck? A therapist at your flat this afternoon', 'back', 'neck'],
    ['Sore calves after all the stairs?', 'back', 'calves'],
    ['Tired feet after walking Hoi An?', 'legs', 'feet'],
    // Words that also mean something else count only as the guest's own.
    ['Two therapists come back to your villa, and their hands work in step.', 'legs', null],
    ['On your way back from Echo Beach?', 'legs', null],
    ['Her hands work slowly, and four hands move in step.', 'legs', null],
    ['Head out again after an hour.', 'legs', null],
    ['A day on foot around Hoi An?', 'legs', null],
    ['Heavy head after a week of screens?', 'head', null],
    ['Heavy head after a week of screens?', 'back', 'head'],
    ['Back sore from the flight?', 'legs', 'back'],
    ['Your tired lower back gets an hour of care.', 'legs', 'back'],
    ['Your shoulders and backs relax together.', 'legs', 'shoulders, backs'],
    ['She works your arms.', 'back', 'arms'],
    // Set phrases name nothing.
    ['You lie on your back while she stretches your legs.', 'legs', null],
    ['You are back on your feet before dinner.', 'back', null],
    ['Relaxed from head to toe.', 'back', null],
    // A set-up of the whole body is never read.
    ['Sore legs after the surf?', 'whole body', null],
    // From the final review: the image's own part in a list.
    ['Stiff neck and lower back after your flight?', 'back', null],
    ['She works your shoulders and lower back.', 'back', null],
    ['Stiff neck, shoulders, and back after your flight?', 'back', null],
    ['Back and shoulders tight after the flight?', 'back', null],
    ['Arms and shoulders heavy after the paddle out?', 'arms and hands', null],
    ['She works your entire back and shoulders.', 'back', null],
    ['Legs tired, back aching after the hike?', 'shoulders and neck', 'legs, back'],
    // "On your feet" is a set phrase only as an idiom; a foot massage works on them.
    ['Your therapist works on your feet and calves.', 'feet', null],
    ['Your therapist works on your feet for an hour.', 'back', 'feet'],
    ['A long day on your feet around Hoi An?', 'legs', null],
    ['On your feet all day at the Marble Mountains?', 'back', null],
    ['Put your feet up: a therapist comes to your villa tonight.', 'back', null],
    // More words used another way.
    ['Came back sore from the Marble Mountains?', 'legs', null],
    ['Come back and rest your legs.', 'back', 'legs'],
    ['Relaxed from your head to your toes.', 'back', null],
    ['Relaxed from top to toe.', 'back', null],
    ['A weight off your shoulders.', 'legs', null],
    ['Clear your head before dinner.', 'legs', null],
    // The therapist's own body is not the guest's.
    ['She works slowly with her forearms.', 'back', null],
    // One word for a part and its ache.
    ['Long flight backache?', 'legs', 'backache'],
    ['Long flight backache?', 'back', null],
    ['A headache after a week of screens?', 'head', null],
    ['A headache after a week of screens?', 'back', 'headache'],
  ];

  it.each(cases)('%s (image: %s)', (text, part, expected) => {
    expect(otherPart(text, part)).toBe(expected);
  });

  // The spec's own scenario, "Words that are not the guest's body".
  it('reads the legs alone in a text with a treatment name, "come back" and "their hands"', () => {
    const text =
      'Tired legs after the climb? Two therapists come back to your villa for a Four-Hands Massage, and their hands work in step.';
    expect(otherPart(text, 'legs', TREATMENTS)).toBeNull();
    expect(partsNamed(text, TREATMENTS)).toEqual([{ part: 'legs', word: 'legs' }]);
  });

  it("takes the business's treatment names out first", () => {
    expect(otherPart('10% off our 90-minute Four-Hands Massage 🌸', 'legs', TREATMENTS)).toBeNull();
    expect(otherPart('A therapist comes for Foot Reflexology.', 'legs', TREATMENTS)).toBeNull();
    // Without the names, the same words would be read.
    expect(otherPart('Your feet get an hour of Foot Reflexology.', 'legs', TREATMENTS)).toBe(
      'feet',
    );
  });

  it('never reads an ache word across a line break or a full stop', () => {
    expect(otherPart('Still feeling stiff\nBack to the beach tomorrow', 'legs')).toBeNull();
    expect(otherPart('Still feeling stiff. Back to the beach tomorrow', 'legs')).toBeNull();
  });

  it('reads accents and capitals as plain letters', () => {
    expect(otherPart('SORE LEGS after the surf?', 'back')).toBe('legs');
  });
});

describe('partsNamed', () => {
  it('gives each part with the word the text uses, in order', () => {
    expect(partsNamed('Stiff neck and back?')).toEqual([
      { part: 'shoulders and neck', word: 'neck' },
      { part: 'back', word: 'back' },
    ]);
  });

  it('names nothing in a text with no part of the body', () => {
    expect(partsNamed('Raining outside and you would rather stay in?')).toEqual([]);
  });
});

describe('PART_WORDS', () => {
  it('has words for every part an image can show', () => {
    const parts: BodyPart[] = [
      'back',
      'shoulders and neck',
      'legs',
      'feet',
      'arms and hands',
      'head',
    ];
    for (const part of parts) {
      expect(PART_WORDS[part as keyof typeof PART_WORDS].length).toBeGreaterThan(0);
    }
  });
});

// A post's three texts, each read on its own: its question, the rest of its
// caption, and its story text (docs/specs/posts/text-fits-image).
describe('partFault', () => {
  const surf = post({
    id: 'post-1',
    caption:
      'Tired legs after catching waves at Echo Beach? 🌸\n\n🛵 A therapist comes to your Canggu villa for a Surf & Sport Recovery Massage. You rest on your bed while your legs loosen up for the afternoon 😊',
    storyText: 'Tired legs from the surf? We come to your villa 🌸',
    setup: setupAt('day', { reason: 'dayOut', bodyPart: 'back' }),
  });
  const twoOfYou = post({
    id: 'post-1',
    caption:
      'Are both of you tired after climbing the Marble Mountains today? 🌸\n\n🛵 Two therapists arrive at your An Thuong hotel room for a Couple Massage. You lie side by side, and your shoulders ease before dinner 😊',
    storyText: 'Marble Mountains in your legs? A Couple Massage today 🌸',
    setup: setupAt('day', {
      reason: 'twoOfYou',
      bodyPart: 'shoulders and neck',
      look: 'couple',
      guests: 'couple',
      therapists: 2,
    }),
  });
  const onTheBack = (caption: string, storyText?: string) =>
    post({ caption, storyText, setup: setupAt('day', { reason: 'dayOut', bodyPart: 'back' }) });

  it('a caption and a story text that both name another part', () => {
    expect(partFault(surf)).toEqual({ caption: 'legs', story: 'legs' });
  });

  it('a story text alone', () => {
    expect(partFault(twoOfYou)).toEqual({ caption: null, story: 'legs' });
  });

  it('a question that fits, and an answer that names another part', () => {
    expect(
      partFault(
        onTheBack(
          'Sore back after the surf at Echo Beach? 🌸\n\n🛵 A therapist comes to your villa. She works your legs loose 😊',
        ),
      ),
    ).toEqual({ caption: 'legs', story: null });
  });

  it('a question that names another part, and an answer that fits', () => {
    expect(
      partFault(onTheBack('Sore legs after the surf? 🌸\n\n🛵 She works your back loose 😊')),
    ).toEqual({ caption: 'legs', story: null });
  });

  it('gives the words of both when the question and the answer each name another part', () => {
    const laptop = post({
      caption: 'Stiff neck after laptop days? 🌸\n\n🛵 She eases your shoulders 😊',
      setup: setupAt('day', { reason: 'laptop', bodyPart: 'arms and hands' }),
    });
    expect(partFault(laptop)).toEqual({ caption: 'neck, shoulders', story: null });
  });

  it('a post whose three texts fit has no fault', () => {
    expect(
      partFault(
        onTheBack(
          'Sore back after the surf at Echo Beach? 🌸\n\n🛵 She works your back loose 😊',
          'Surf in your back? We come to you 🌸',
        ),
      ),
    ).toBeNull();
  });

  it("an offer post's own line is never read, in its caption or its story text", () => {
    const line = '10% off our 90-minute Four-Hands Massage, until Sunday 1 November 🌺';
    const offer = post({
      offer: true,
      caption: `${line}\n\nStiff legs after a long flight to Seminyak? 🌺\n\n🛵 Two therapists come to your hotel room and work your legs in sync 😊`,
      storyText: line,
      setup: setupAt('night', {
        reason: 'firstNight',
        bodyPart: 'legs',
        look: 'fourHands',
        therapists: 2,
      }),
    });
    expect(partFault(offer, ['Four-Hands Massage'])).toBeNull();
    // The line is skipped in the caption whatever it holds.
    const necks = '10% off our 60-minute Neck Care 🌺';
    const other = { ...offer, caption: offer.caption.replace(line, necks), storyText: undefined };
    expect(partFault(other)).toBeNull();
  });

  it('a post with no set-up, no reason or a set-up of the whole body is never read', () => {
    const caption = 'Sore legs after the surf? 🌸\n\n🛵 She works your legs loose 😊';
    expect(partFault(post({ caption }))).toBeNull();
    expect(
      partFault(post({ caption, setup: setupAt('day', { reason: undefined, bodyPart: 'back' }) })),
    ).toBeNull();
    expect(
      partFault(post({ caption, setup: setupAt('day', { bodyPart: 'whole body' }) })),
    ).toBeNull();
  });
});

describe('withPartFlags', () => {
  const caption = 'Sore legs after the surf? 🌸\n\n🛵 She works your legs loose 😊';
  const back = setupAt('day', { reason: 'dayOut', bodyPart: 'back' });

  it("sets the note beside the caption's other notes", () => {
    const flagged = withPartFlags(
      post({ caption, setup: back, unchecked: [{ kind: 'price', text: '450k' }] }),
    );
    expect(flagged.unchecked).toEqual([
      { kind: 'price', text: '450k' },
      { kind: 'part', text: 'legs' },
    ]);
    expect(flagged.storyUnchecked).toBeUndefined();
  });

  it("sets the story text's note in its own list", () => {
    const flagged = withPartFlags(
      post({
        caption: 'Sore back after the surf? 🌸\n\n🛵 She works your back loose 😊',
        storyText: 'Surf in your legs? We come to you 🌸',
        setup: back,
      }),
    );
    expect(flagged.unchecked).toEqual([]);
    expect(flagged.storyUnchecked).toEqual([{ kind: 'part', text: 'legs' }]);
  });

  it('removes a note the text no longer needs, and no other', () => {
    const fits = withPartFlags(
      post({
        caption: 'Sore back after the surf? 🌸\n\n🛵 She works your back loose 😊',
        storyText: 'Surf in your back? We come to you 🌸',
        setup: back,
        unchecked: [
          { kind: 'part', text: 'legs' },
          { kind: 'price', text: '450k' },
        ],
        storyUnchecked: [{ kind: 'part', text: 'legs' }],
      }),
    );
    expect(fits.unchecked).toEqual([{ kind: 'price', text: '450k' }]);
    expect(fits.storyUnchecked).toEqual([]);
  });

  it('never writes the same note twice', () => {
    const once = withPartFlags(post({ caption, setup: back }));
    expect(withPartFlags(once).unchecked).toEqual([{ kind: 'part', text: 'legs' }]);
  });

  it('leaves a post that is never read as it is', () => {
    const plain = post({ caption, unchecked: [{ kind: 'price', text: '450k' }] });
    expect(withPartFlags(plain)).toEqual(plain);
  });
});

describe('treatmentNames', () => {
  it("gives the profile's offering names", () => {
    expect(treatmentNames(senProfile())).toEqual([
      'Vietnamese Traditional Massage',
      'Foot Reflexology',
    ]);
  });
});

// docs/specs/posts/christmas-code, "After roadmap 2.28": the code line under
// an offer line is never read as the question, nor for a part of the body.
describe('a caption with its code line', () => {
  const caption =
    '🎄 Christmas offer: 10% off our 90-minute Thai Massage 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December\n\nTired legs after the Marble Mountains today? 🌷\n\n🛵 A therapist comes to your room. You rest 😊';
  const carrying = (text: string, bodyPart: BodyPart) =>
    post({
      offer: true,
      caption: text,
      storyText: '🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Thai Massage 🌷',
      setup: setupAt('night', { reason: 'dayOut', bodyPart }),
    });

  it('the question is still the question', () => {
    expect(questionOf(carrying(caption, 'legs'))).toBe(
      'Tired legs after the Marble Mountains today?',
    );
  });

  it('the same texts are read as without it', () => {
    expect(partFault(carrying(caption, 'legs'))).toBeNull();
    expect(partFault(carrying(caption, 'back'))).toEqual({ caption: 'legs', story: null });
    expect(partFault(carrying(caption, 'back'))).toEqual(
      partFault(
        carrying(
          withoutCodeLine(caption, {
            kind: 'discount',
            percent: 10,
            treatments: ['Thai Massage'],
            occasion: 'christmas',
            until: '2026-12-14',
            lastDay: 'Monday 14 December',
          }),
          'back',
        ),
      ),
    );
  });
});
