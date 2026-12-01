import { describe, expect, it } from 'vitest';
import {
  addFlower,
  dropStopsBeforeEmoji,
  emojisIn,
  FLOWERS,
  isSpa,
  stripEmojis,
  twoFlowers,
} from '@/lib/posts/emoji';

// Flower emojis for spas, fixed by code (docs/specs/posts/story-text, "Code's
// checks").

describe('isSpa', () => {
  it.each([
    'massage spa',
    'Spa',
    'Pijat Refleksi',
    'Mát-xa Đà Nẵng',
    'mát xa',
    'Foot Reflexology',
    'day-spa',
  ])('%s is a spa', (category) => {
    expect(isSpa(category)).toBe(true);
  });

  it.each(['bakery', 'yoga retreat', 'spaghetti house', ''])('%s is not a spa', (category) => {
    expect(isSpa(category)).toBe(false);
  });
});

describe('emojisIn', () => {
  it('keeps an emoji built from several pieces whole', () => {
    expect(emojisIn('Relax 🧘‍♀️ now 👍🏽 🏵️')).toEqual(['🧘‍♀️', '👍🏽', '🏵️']);
  });

  it('finds no emoji in plain words, digits or punctuation', () => {
    expect(emojisIn('Book 2 hours, now! #danang')).toEqual([]);
  });
});

describe('stripEmojis', () => {
  it('removes another emoji and tidies the spaces', () => {
    expect(stripEmojis('Relax tonight 💆 in your room! 🌸', 2)).toEqual({
      text: 'Relax tonight in your room! 🌸',
      fixes: ['removed 💆'],
      removed: ['💆'],
    });
  });

  it('leaves no lone joiner, skin tone or variation selector', () => {
    expect(stripEmojis('Calm 🧘‍♀️ 🏵️.', 2).text).toBe('Calm.');
  });

  it('keeps the first flowers up to the limit', () => {
    expect(stripEmojis('A 🌸 B 🌺 C 🌼', 2)).toEqual({
      text: 'A 🌸 B 🌺 C',
      fixes: ['removed 🌼 over 2 flowers'],
      removed: ['🌼'],
    });
  });

  it('keeps line breaks', () => {
    expect(stripEmojis('First line 💆\n\nSecond line 🌸', 3).text).toBe(
      'First line\n\nSecond line 🌸',
    );
  });

  it('changes nothing in a text that keeps the rule', () => {
    expect(stripEmojis('Wake up light! 🌺', 2)).toEqual({
      text: 'Wake up light! 🌺',
      fixes: [],
      removed: [],
    });
  });
});

describe('addFlower', () => {
  it('adds 🌸 at the end when there is no flower', () => {
    expect(addFlower('Wake up light!')).toEqual({ text: 'Wake up light! 🌸', fixes: ['added 🌸'] });
  });

  it('adds nothing when there is a flower', () => {
    expect(addFlower('Wake up light! 🌺')).toEqual({ text: 'Wake up light! 🌺', fixes: [] });
  });
});

it('the five flowers', () => {
  expect(FLOWERS).toEqual(['🌸', '🌺', '🌼', '🌷', '🪷']);
});

// The final review's fixes.
describe('what a removed emoji leaves', () => {
  it('keeps two words apart', () => {
    expect(stripEmojis('Relax💆tonight 🌸', 2).text).toBe('Relax tonight 🌸');
  });

  it('leaves no extra blank lines where an emoji had its own line', () => {
    expect(stripEmojis('Line one\n\n💆\n\nLine two 🌸', 3).text).toBe('Line one\n\nLine two 🌸');
  });
});

describe('flags and keycaps', () => {
  it('are emoji too', () => {
    expect(emojisIn('Da Nang 🇻🇳 at 1️⃣ spot')).toEqual(['🇻🇳', '1️⃣']);
  });

  it("go from a spa's text", () => {
    expect(stripEmojis('Hello Da Nang 🇻🇳 🌸', 2).text).toBe('Hello Da Nang 🌸');
  });
});

// docs/specs/posts/day-and-night-copy, "No stop before an emoji".
describe('dropStopsBeforeEmoji', () => {
  it.each([
    ['Wake up rested. 🌺', 'Wake up rested 🌺'],
    ['Feel light again. Wake up rested.🌸', 'Feel light again. Wake up rested🌸'],
    ['Calm hands.\n\n🌼 More below.', 'Calm hands\n\n🌼 More below.'],
    ['Glow on. ✨ Book now.', 'Glow on ✨ Book now.'],
  ])('removes the stop in %j', (text, expected) => {
    expect(dropStopsBeforeEmoji(text)).toBe(expected);
  });

  it.each(['Sore feet? 🌺 Rest.', 'Hello! 🌸', 'Wait for it... 🌸', 'No emoji here. Just words.'])(
    'keeps %j',
    (text) => {
      expect(dropStopsBeforeEmoji(text)).toBe(text);
    },
  );
});

// Two flowers in a spa's caption: one after its question, one at its end
// (docs/specs/posts/short-captions, amended 2026-11-10).
describe('twoFlowers', () => {
  it('keeps a caption that has two', () => {
    const text = 'Sore? 🌸\n\nOne.\n\nTwo. 🌺';
    expect(twoFlowers(text)).toEqual({ text, fixes: [] });
  });

  it('adds one at the end when the only one follows the question', () => {
    expect(twoFlowers('Sore? 🌸\n\nOne.\n\nTwo.')).toEqual({
      text: 'Sore? 🌸\n\nOne.\n\nTwo. 🌸',
      fixes: ['added 🌸'],
    });
  });

  it('adds one after the question when the caption ends on its only one', () => {
    expect(twoFlowers('Sore?\n\nOne.\n\nTwo. 🌺')).toEqual({
      text: 'Sore? 🌸\n\nOne.\n\nTwo. 🌺',
      fixes: ['added 🌸'],
    });
  });

  it('adds both to a caption with none, and one to a single line', () => {
    expect(twoFlowers('Sore?\n\nOne.\n\nTwo.')).toEqual({
      text: 'Sore? 🌸\n\nOne.\n\nTwo. 🌸',
      fixes: ['added 🌸', 'added 🌸'],
    });
    expect(twoFlowers('Sore? Rest.')).toEqual({ text: 'Sore? Rest. 🌸', fixes: ['added 🌸'] });
  });
});
