import { describe, expect, it } from 'vitest';
import { longSentence } from '@/lib/posts/long-sentence';
import { post, setupAt } from './helpers/posts';

// docs/specs/posts/answer-wink, amended after the second posts-29
// recordings: an answer's sentence past 12 words is asked for once more.

const laptop = setupAt('night', { reason: 'laptop', bodyPart: 'arms and hands' });
const QUESTION = 'Long hours on the laptop in Seminyak? 🌺';
const answering = (answer: string, question = QUESTION) =>
  post({ setup: laptop, caption: `${question}\n\n🛵 ${answer} 😊` });

describe('longSentence', () => {
  // The three sentences the second posts-29 recordings left.
  it.each([
    [
      'A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight. The screen stays closed as your arms and hands finally slow down',
      13,
      'A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight',
    ],
    [
      'Two therapists arrive at your Da Nang hotel room right now. You and your partner can see who holds more tension in the shoulders and neck',
      15,
      'You and your partner can see who holds more tension in the shoulders and neck',
    ],
    [
      'A therapist comes directly to your Canggu villa. Your board takes a well-earned break on the rack while your muscles do the same',
      15,
      'Your board takes a well-earned break on the rack while your muscles do the same',
    ],
  ])('finds the sentence past 12 words of "%s"', (answer, words, sentence) => {
    expect(longSentence(answering(answer))).toEqual({ words, sentence });
  });

  it('leaves an answer whose sentences hold 12 words at most', () => {
    // 11 words, then 12.
    expect(
      longSentence(
        answering(
          'Two therapists come to your Da Nang hotel room this afternoon. You and your friend can compare notes on who needed it most',
        ),
      ),
    ).toBeNull();
  });

  it('gives the longest of two, and the first of two as long', () => {
    expect(
      longSentence(
        answering(
          'A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight. Your board takes a well-earned break on the rack while your muscles do the same',
        ),
      ),
    ).toEqual({
      words: 15,
      sentence: 'Your board takes a well-earned break on the rack while your muscles do the same',
    });
    expect(
      longSentence(
        answering(
          'A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight. The screen stays closed while your arms and your hands finally slow down',
        ),
      ),
    ).toEqual({
      words: 13,
      sentence: 'A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight',
    });
  });

  it('never reads the question: it keeps its own rule', () => {
    expect(
      longSentence(
        answering(
          'A therapist comes to your hotel room tonight. The laptop gets the night off',
          'Long hours on the laptop in Seminyak, typing away from the first coffee to the last? 🌺',
        ),
      ),
    ).toBeNull();
  });

  it("never reads an offer post's first paragraph", () => {
    const caption =
      '10% off our 90-minute Balinese Lulur Scrub & Massage for you this week, until Monday 14 December 🌸\n\nLong hours on the laptop in Seminyak? 🌺\n\n🛵 A therapist comes to your hotel room tonight. The laptop gets the night off 😊';
    expect(longSentence(post({ setup: laptop, offer: true, caption }))).toBeNull();
  });

  it('never reads a post without a reason', () => {
    expect(
      longSentence(
        post({
          caption:
            'Sore back? 🌸\n\nOur therapist brings warm oil, soft towels and an hour of slow, even strokes to your own villa tonight.',
        }),
      ),
    ).toBeNull();
  });
});
