import { describe, expect, it } from 'vitest';
import { PHOTO_WORDS, photoFault, photoWords } from '@/lib/posts/photo';
import { post, setupAt } from './helpers/posts';

// The words of the photo in a post's answer (docs/specs/posts/answer-wink,
// "What code reads"): the answer never says what the photo shows.

const SVARGA = [
  'Traditional Balinese Massage',
  'Four-Hands Massage',
  'Couple Massage',
  'Deep Tissue Tension Release',
  'Surf & Sport Recovery Massage',
  'Balinese Lulur Scrub & Massage',
  'Foot Reflexology',
];

describe('PHOTO_WORDS', () => {
  it("holds the spec's lists", () => {
    expect(PHOTO_WORDS.does).toEqual(['kneel', 'press', 'stretch', 'knead']);
    expect(PHOTO_WORDS.hands).toEqual(['palm', 'thumb', 'elbow']);
    expect(PHOTO_WORDS.pose).toEqual(['face down', 'face up']);
    expect(PHOTO_WORDS.things).toContain('massage bed');
    expect(PHOTO_WORDS.things).toContain('cotton clothes');
  });
});

describe('photoWords', () => {
  it("finds the maintainer's flat line", () => {
    expect(
      photoWords(
        'A therapist comes to your villa tonight. She kneels beside your hip on a floor mattress, pressing into your back so you rest well.',
      ),
    ).toEqual(['kneels', 'mattress', 'pressing']);
  });

  it('finds the recorded flat lines it can', () => {
    expect(
      photoWords(
        'A therapist comes to your My Khe hotel room. She stretches your legs so your evening stays relaxed.',
      ),
    ).toEqual(['stretches']);
    expect(
      photoWords(
        'Tonight a therapist comes to your An Thuong apartment and works your back on a firm floor mat.',
      ),
    ).toEqual(['mat']);
  });

  it("finds the therapist's hands, with whose they are", () => {
    expect(photoWords('Her hands find every knot.')).toEqual(['her hands']);
    expect(photoWords('Two therapists come to your villa, and their hands work in step.')).toEqual([
      'their hands',
    ]);
    expect(photoWords('Skilled fingers find every knot.')).toEqual(['skilled fingers']);
    expect(photoWords("The therapist's palms on your back.")).toEqual(['palms']);
  });

  it('finds two-word things and poses', () => {
    expect(photoWords('Face down on two massage beds, in loose cotton clothes.')).toEqual([
      'face down',
      'massage beds',
      'cotton clothes',
    ]);
  });

  it('finds every form of a word, each once', () => {
    expect(photoWords('She knelt, pressed and kneaded; two mattresses, two towels.')).toEqual([
      'knelt',
      'pressed',
      'kneaded',
      'mattresses',
      'towels',
    ]);
    expect(photoWords('Oil, then more oil.')).toEqual(['oil']);
  });

  it('finds nothing in a wink', () => {
    for (const wink of [
      'The laptop gets the night off, and so does your back.',
      'Your back lands in Da Nang at last.',
      'Your legs did the Marble Mountains, so the spa comes to them.',
      'For once, nobody has to wait their turn.',
      "Tomorrow's waves will need that back.",
    ]) {
      expect(photoWords(wink)).toEqual([]);
    }
  });

  it("leaves the guest's own hands", () => {
    expect(photoWords('Your hands get their holiday in Bali too.')).toEqual([]);
    expect(photoWords('Your palms and wrists get the afternoon off.')).toEqual([]);
  });

  it('leaves ordinary phrases', () => {
    expect(
      photoWords('Palm trees, a beach towel, a yoga mat, a smoothie bowl and the midnight oil.'),
    ).toEqual([]);
  });

  // The final review of 2026-12-12: winks a guest in Da Nang or Bali may read,
  // which cost a needless second request.
  it('leaves the local phrases a wink may use', () => {
    for (const wink of [
      "Nothing pressing until tomorrow's calls.",
      'The home stretch of your trip.',
      'Coconut palms sway outside.',
      'Your bowl of pho can wait.',
      'Your pillow will wonder where you went.',
      'The pool towel stays dry.',
      'The temple stones keep the heat.',
    ]) {
      expect(photoWords(wink)).toEqual([]);
    }
  });

  // The final review of 2026-12-14.
  it('leaves "press pause"', () => {
    expect(photoWords('Time to press pause on your day.')).toEqual([]);
  });

  it("still finds the set-ups' own pillows and scrub", () => {
    expect(photoWords('Propped on pillows, a bowl of scrub nearby.')).toEqual(['pillows', 'scrub']);
  });

  it("takes the treatments' names out, short ones too", () => {
    expect(
      photoWords(
        'A therapist brings a Balinese Lulur Scrub & Massage to your Seminyak hotel.',
        SVARGA,
      ),
    ).toEqual([]);
    expect(photoWords('A therapist brings a Lulur scrub to your villa.', SVARGA)).toEqual([]);
    expect(photoWords('A therapist brings a Lulur scrub to your villa.')).toEqual(['scrub']);
  });

  it('misses what it has no word for (Known limits)', () => {
    expect(
      photoWords('They work in sync on your shoulders and neck while you rest inside.'),
    ).toEqual([]);
  });

  // The first posts-27 recordings (2026-12-12): two winks asked again for
  // nothing. A place's stone is no photo; the set-ups' are stones.
  // The final review of 2026-12-12: the stone set-up's own "one stone in her
  // hand" went unseen. A single stone is the photo's only for a business with
  // a stone treatment; its stone steps are still a place's.
  it('finds a single stone where the business has a stone treatment', () => {
    expect(photoWords('A warm stone along your spine.', ['Hot Stone Massage'])).toEqual(['stone']);
    expect(photoWords('A warm stone along your spine.')).toEqual([]);
    expect(photoWords('The stone steps are behind you.', ['Hot Stone Massage'])).toEqual([]);
  });

  it("leaves a place's stone, and finds the set-up's stones", () => {
    expect(photoWords('You both trade the stone steps for side-by-side tables.')).toEqual([]);
    expect(photoWords('Warm stones along your back.')).toEqual(['stones']);
  });

  // The guest's body stretching out is a wink, not what the therapist does.
  it('leaves the guest stretching out, and finds her stretching them', () => {
    expect(photoWords('Your back finally stretches out after hours in a seat.')).toEqual([]);
    expect(photoWords('Your legs stretch out.')).toEqual([]);
    expect(photoWords('She stretches out your legs.')).toEqual(['stretches']);
    expect(photoWords('She stretches your legs.')).toEqual(['stretches']);
  });
});

// The final review of 2026-12-12: whose hands and whose moves they are, read
// back to the sentence's start.
describe('photoWords, whose it is', () => {
  it('leaves the guest\'s own palms and thumbs, a word or two after "your"', () => {
    for (const wink of [
      'Your tired palms finally rest.',
      'Your scrolling thumbs get the night off.',
      'Your own palms can rest.',
      'Your wrists and palms get the afternoon off.',
      'Your palms and thumbs get the evening off.',
    ]) {
      expect(photoWords(wink)).toEqual([]);
    }
  });

  it('finds the therapist\'s, even after "your"', () => {
    expect(photoWords("Your therapist's palms on your back.")).toEqual(['palms']);
    expect(photoWords('Your back, her palms.')).toEqual(['palms']);
    expect(photoWords('Your therapist stretches out your legs.')).toEqual(['stretches']);
  });

  it('finds her hands, even beside a treatment name', () => {
    expect(photoWords('Her hands massage away the flight.', SVARGA)).toEqual(['her hands']);
    expect(photoWords('Her own hands find every knot.')).toEqual(['her own hands']);
  });

  it('finds what she does, "out" or not', () => {
    expect(photoWords('She stretches out tired legs.')).toEqual(['stretches']);
    expect(photoWords('Her thumbs knead out the tension.')).toEqual(['thumbs', 'knead']);
  });

  it("leaves the guest's body doing it", () => {
    expect(photoWords('Your back finally stretches out after hours in a seat.')).toEqual([]);
    expect(photoWords('Your back stretches out and leaves the journey behind.')).toEqual([]);
    expect(photoWords('Your legs stretch out.')).toEqual([]);
  });

  // The posts-29 recordings (docs/specs/posts/answer-wink, amended after
  // them): the guest's own part of the body, however far back it stands.
  it("leaves the guest's own part of the body acting, back to the sentence's start", () => {
    expect(photoWords('Your fingers can finally drop the keyboard and stretch out.')).toEqual([]);
    expect(photoWords('Your hiking legs can finally stretch out.')).toEqual([]);
  });

  // The final review of 2026-12-14: reading back to the sentence's start is
  // for what the guest's body does; the therapist's palms and thumbs keep the
  // rule of three words.
  it("finds the therapist's palms and thumbs after the guest's part of the body", () => {
    expect(photoWords('Your back gets two warm palms.')).toEqual(['palms']);
    expect(photoWords('Your shoulders finally meet two strong thumbs.')).toEqual(['thumbs']);
    expect(photoWords('Your shoulders melt as warm thumbs press in.')).toEqual(['thumbs']);
  });

  // The final review of 2026-12-14, amended after the second: when the
  // therapist opens its sentence, a photo verb is hers, whatever "your"
  // stands before it, unless the guest's part of the body does.
  it('finds a photo verb when the therapist opens its sentence', () => {
    expect(photoWords('She comes to your villa to knead your shoulders.')).toEqual(['knead']);
    expect(photoWords('She comes to your villa and kneads your shoulders.')).toEqual(['kneads']);
    expect(photoWords('A therapist comes to your apartment to stretch your muscles.')).toEqual([
      'stretch',
    ]);
  });

  it("leaves the guest's own turn to stretch, with no therapist in the sentence", () => {
    expect(photoWords('Your legs get to stretch out.')).toEqual([]);
    expect(photoWords('Your turn to stretch out.')).toEqual([]);
    expect(photoWords('Your chance to press snooze.')).toEqual([]);
  });

  it('still finds the therapist acting on the guest', () => {
    expect(
      photoWords('A therapist comes to your My Khe apartment to stretch your muscles.'),
    ).toEqual(['stretch']);
    expect(photoWords('Your back can rest while she stretches your legs.')).toEqual(['stretches']);
    expect(photoWords('Her hands press into your back.')).toEqual(['her hands', 'press']);
  });
});

describe('photoFault', () => {
  const laptop = setupAt('night', { reason: 'laptop', bodyPart: 'back', look: 'thai' });

  it('reads the answer only', () => {
    expect(
      photoFault(
        post({
          setup: laptop,
          caption:
            'Tired back after days of work on a laptop in An Thuong? 🌷\n\n🛵 A therapist comes to your villa tonight. She kneels beside your hip on a floor mattress 😊',
        }),
      ),
    ).toEqual(['kneels', 'mattress']);
    expect(
      photoFault(
        post({
          setup: laptop,
          caption: 'Floor mattress tonight? 🌸\n\n🛵 A therapist comes to your villa 😊',
        }),
      ),
    ).toBeNull();
  });

  // The final review of 2026-12-12: the first paragraph holds a photo word
  // the rest of the caption would show, so the test reads what it says.
  it("never reads an offer post's first paragraph", () => {
    const caption =
      '10% off our 90-minute Thai Massage. With warm oil, until Monday 14 December 🌸\n\nTired back after a week on the laptop? 🌷\n\n🛵 A therapist comes to your villa tonight. The laptop gets the night off, and so does your back 😊';
    expect(photoFault(post({ setup: laptop, offer: true, caption }))).toBeNull();
    expect(photoFault(post({ setup: laptop, caption }))).toEqual(['oil']);
  });

  it('never reads a post without a reason', () => {
    expect(
      photoFault(post({ caption: 'Sore back? 🌸\n\n🛵 She kneels beside you 😊' })),
    ).toBeNull();
  });

  it("takes the business's treatment names out", () => {
    expect(
      photoFault(
        post({
          setup: setupAt('day', { reason: 'laptop', bodyPart: 'arms and hands', look: 'scrub' }),
          caption:
            'Stiff arms and hands from days of laptop work in Seminyak? 🌸\n\n🛵 A therapist brings a Balinese Lulur Scrub & Massage to your Seminyak hotel. Your hands get their holiday in Bali too 😊',
        }),
        SVARGA,
      ),
    ).toBeNull();
  });
});
