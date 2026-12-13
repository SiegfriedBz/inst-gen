import { describe, expect, it } from 'vitest';
import { plainResult } from '@/lib/posts/plain';
import { post, setupAt } from './helpers/posts';

// docs/specs/posts/answer-wink, amended for couple posts: an answer whose
// second sentence only says a part of the guest's body rests, drops,
// loosens, relaxes or eases ends on no wink.

const couple = setupAt('day', { reason: 'twoOfYou', bodyPart: 'shoulders and neck' });
const answering = (wink: string) =>
  post({
    setup: couple,
    caption: `Tight shoulders after the Marble Mountains together? 🌸\n\n🛵 Two therapists come to your Da Nang hotel room this afternoon. ${wink} 😊`,
  });

describe('plainResult', () => {
  it.each([
    'Your shoulders finally drop',
    'Your back loosens up.',
    'Side by side, your shoulders finally drop.',
    'Your legs feel light again.',
    'Your body finally lets go.',
    // The posts-29 recordings (amended after them).
    'Your shoulders finally drop away from your ears.',
    'Your hiking legs can finally stretch out.',
  ])('"%s" is a plain result', (wink) => {
    expect(plainResult(answering(wink))).toBe(wink.replace(/\.$/, ''));
  });

  // The posts-29 recordings' winks.
  it.each([
    'Your back forgets the middle seat.',
    'Your back can finally forgive the board.',
    'Your legs can finally forget the stone steps.',
    'Your shoulders drop the heavy weather.',
    'Your fingers can finally drop the keyboard and stretch out.',
    'Your typing fingers get a break.',
    'Your back leaves the trail behind.',
  ])('"%s" is a wink too', (wink) => {
    expect(plainResult(answering(wink))).toBeNull();
  });

  // The 13 winks the maintainer read on 2026-12-12 ("Yes, as they are").
  it.each([
    'Your back says goodbye to the airplane seat.',
    'Your screen-tired hands remember how to rest.',
    'Your walking boots can finally take a well-deserved break.',
    'Your keyboard can rest while your forearms finally loosen up.',
    'Those stone steps are behind you now.',
    'Both of you leave the mountain tracks behind on the tables.',
    'Your back can finally stop holding onto the waves.',
    'Your keyboard fingers can finally take the evening off.',
    'Your arms and hands rest while the storm stays outside.',
    'Your legs leave the journey behind as four hands work in sync.',
    'Your board stays on the rack while your back loosens up.',
    'The wet streets can wait while your shoulders finally rest.',
    'Your board can rest while your back does the same.',
  ])('"%s" is a wink', (wink) => {
    expect(plainResult(answering(wink))).toBeNull();
  });

  it('never reads an answer of one sentence, nor a post without a reason', () => {
    expect(
      plainResult(
        post({
          setup: couple,
          caption: 'Tight shoulders? 🌸\n\n🛵 Your shoulders finally drop 😊',
        }),
      ),
    ).toBeNull();
    expect(
      plainResult(
        post({
          caption:
            'Tight shoulders? 🌸\n\n🛵 Two therapists come to you. Your shoulders finally drop 😊',
        }),
      ),
    ).toBeNull();
  });
});
