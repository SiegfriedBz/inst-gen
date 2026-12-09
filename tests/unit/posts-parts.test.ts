import { describe, expect, it } from 'vitest';
import { otherPart, PART_WORDS, partsNamed } from '@/lib/posts/parts';
import type { BodyPart } from '@/lib/posts/setup';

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
  ];

  it.each(cases)('%s (image: %s)', (text, part, expected) => {
    expect(otherPart(text, part)).toBe(expected);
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
