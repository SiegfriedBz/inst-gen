import { describe, expect, it } from 'vitest';
import { longQuestion, longSentence } from '@/lib/posts/long-sentence';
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

// docs/specs/posts/answer-wink, amended for questions past 12 words.
describe('longQuestion', () => {
  const ANSWER =
    'A therapist comes to your hotel room. Your tired fingers finally get a break from the keyboard';

  // Sen's two recorded laptop questions.
  it.each([
    ['Stiff arms and hands after days of work on your laptop in Da Nang?', 14],
    ['Stiff arms and tired hands after days of work on your laptop in Da Nang?', 15],
  ])('finds "%s" past 12 words', (question, words) => {
    expect(longQuestion(answering(ANSWER, `${question} 🌸`))).toEqual({ words, question });
  });

  it('leaves a question of 12 words, and a post with no reason', () => {
    expect(
      longQuestion(
        answering(
          ANSWER,
          'Rain outside your Canggu villa tonight, and you would rather stay in? 🌼',
        ),
      ),
    ).toBeNull();
    expect(
      longQuestion(
        post({
          caption: `Stiff arms and hands after days of work on your laptop in Da Nang? 🌸\n\n🛵 ${ANSWER} 😊`,
        }),
      ),
    ).toBeNull();
  });

  // The final review of the question rule (2026-12-14): an offer post with
  // no question has its answer right after its line.
  it('reads no question in an offer post that has none', () => {
    expect(
      longQuestion(
        post({
          setup: laptop,
          offer: true,
          caption:
            '10% off our 90-minute Thai Massage, until Monday 14 December 🌸\n\n🛵 A therapist comes to your hotel room after all those very long days of work on it. Your laptop can wait 😊',
        }),
      ),
    ).toBeNull();
  });

  it("reads an offer post's question after its lines, never the lines", () => {
    const lines =
      '🎄 Christmas offer: 10% off our 90-minute Vietnamese Traditional Massage, from 1 to 14 December 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December';
    const offered = (question: string) =>
      post({ setup: laptop, offer: true, caption: `${lines}\n\n${question}\n\n🛵 ${ANSWER} 😊` });
    expect(longQuestion(offered('Stiff arms after days on your laptop? 🌸'))).toBeNull();
    expect(
      longQuestion(
        offered('Stiff arms and tired hands after days of work on your laptop in Da Nang? 🌸'),
      ),
    ).toEqual({
      words: 15,
      question: 'Stiff arms and tired hands after days of work on your laptop in Da Nang?',
    });
  });
});
