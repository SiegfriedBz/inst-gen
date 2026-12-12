import { describe, expect, it } from 'vitest';
import { emojisIn, FLOWERS } from '@/lib/posts/emoji';
import { paragraphsOf } from '@/lib/posts/paragraphs';
import { photoWords } from '@/lib/posts/photo';
import { SAMPLE_PHRASES, SAMPLE_PLACES, SAMPLES, samplesText } from '@/lib/posts/samples';
import { REASONS } from '@/lib/posts/setup';
import { folded, sentenceWords } from '@/lib/posts/variety';

// The five sample posts of Maré, a made-up business in Lisbon
// (docs/specs/posts/reasons-to-book, "Five sample posts").

const WORD = /[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu;
const words = (text: string) => text.match(WORD)?.length ?? 0;
const flowers = (text: string) =>
  emojisIn(text).filter((e) => (FLOWERS as readonly string[]).includes(e)).length;
const withoutEmoji = (text: string) =>
  emojisIn(text)
    .reduce((t, e) => t.replaceAll(e, ''), text)
    .trim();

describe('the samples', () => {
  it('one per reason, in order, with their lights and guests', () => {
    expect(SAMPLES.map((s) => s.reason)).toEqual([...REASONS]);
    expect(SAMPLES.map((s) => s.light)).toEqual(['night', 'night', 'day', 'night', 'day']);
    expect(SAMPLES.map((s) => s.guests)).toEqual(['one', 'two', 'two', 'one', 'one']);
  });

  it.each(SAMPLES.map((s) => [s.reason, s] as const))(
    '%s keeps the caption and story rules',
    (_reason, sample) => {
      // Two paragraphs and one flower (docs/specs/posts/clear-structure).
      const paragraphs = paragraphsOf(sample.caption);
      expect(paragraphs).toHaveLength(2);
      const question = withoutEmoji(paragraphs[0]);
      expect(question.endsWith('?')).toBe(true);
      expect(words(question)).toBeLessThanOrEqual(12);
      for (const n of sentenceWords(paragraphs[1])) expect(n).toBeLessThanOrEqual(12);
      expect(sample.caption.length).toBeGreaterThanOrEqual(80);
      expect(sample.caption.length).toBeLessThanOrEqual(280);
      expect(flowers(sample.caption)).toBe(1);
      expect(emojisIn(sample.caption)).toHaveLength(1);
      expect(words(sample.story)).toBeLessThanOrEqual(10);
      expect(sample.story.length).toBeLessThanOrEqual(60);
      expect(flowers(sample.story)).toBe(1);
    },
  );

  it('every sample holds a phrase or a place code can catch', () => {
    for (const sample of SAMPLES) {
      const text = folded(`${sample.caption}\n${sample.story}`);
      const caught = [...SAMPLE_PHRASES, ...SAMPLE_PLACES].some((p) => text.includes(folded(p)));
      expect(caught).toBe(true);
    }
  });

  it("the prompt's text holds every caption and story text, and no fact", () => {
    const text = samplesText();
    for (const sample of SAMPLES) {
      expect(text).toContain(sample.caption);
      expect(text).toContain(sample.story);
    }
    expect(text).toContain('the two paragraphs');
    expect(text).not.toContain("Maré's facts");
  });

  it("Maré's facts are no longer phrases to catch", () => {
    for (const gone of ['within the hour', 'no payment until', 'until midnight']) {
      expect(SAMPLE_PHRASES).not.toContain(gone);
    }
  });
});

// The amendment of 2026-11-23: two samples open on what the guest feels,
// then "after"; a post sees only the other reasons' samples.
describe('the samples, amended', () => {
  it('two samples open on what the guest feels, then "after"', () => {
    expect(SAMPLES[0].caption.startsWith('Sore calves after all the stairs at Sintra? 🌸')).toBe(
      true,
    );
    expect(
      SAMPLES[3].caption.startsWith('Stiff back after the long-haul flight into Lisbon? 🪷'),
    ).toBe(true);
    expect(SAMPLE_PHRASES).toContain('all the stairs at');
    expect(SAMPLE_PHRASES).not.toContain('calves still burning');
  });

  // docs/specs/posts/answer-wink: each answer ends on a wink of its own kind,
  // and never says what the photo shows.
  it('every answer ends on a wink and describes no photo', () => {
    for (const sample of SAMPLES) {
      const answer = paragraphsOf(sample.caption)[1];
      expect(photoWords(answer)).toEqual([]);
      expect(sentenceWords(answer)).toHaveLength(2);
    }
    expect(SAMPLES.map((s) => paragraphsOf(s.caption)[1])).toEqual([
      'Tonight a therapist comes to your room. This time, someone else climbs the stairs.',
      'We send two therapists to your Alfama apartment for a Couple Massage. Date night, and nobody needs a babysitter.',
      'Two therapists come to your Belém hotel, one for each of you. The only thing left to decide is dinner.',
      "We come to your hotel tonight. The jet lag can stay up late; you won't.",
      'A therapist comes to your Chiado flat this afternoon. Your neck finally gets an out-of-office.',
    ]);
  });

  it('the old answers are gone, their phrases still caught', () => {
    for (const gone of [
      'in bed by ten',
      'You lie side by side',
      'both done at the same time',
      'works the flight out',
      'works your neck and shoulders loose',
    ]) {
      for (const sample of SAMPLES) expect(sample.caption).not.toContain(gone);
    }
    for (const phrase of [
      'someone else climbs',
      'only thing left to decide',
      'jet lag can stay up',
      'out-of-office',
      'in bed by ten',
    ]) {
      expect(SAMPLE_PHRASES).toContain(phrase);
    }
  });

  it("the text shows only the other reasons' samples", () => {
    const text = samplesText(['laptop', 'stayIn']);
    for (const sample of SAMPLES) {
      const shown = !['laptop', 'stayIn'].includes(sample.reason);
      expect(text.includes(sample.caption)).toBe(shown);
      expect(text.includes(sample.story)).toBe(shown);
    }
    expect(text).toContain('one for each of the other reasons');
    for (const sample of SAMPLES) expect(samplesText()).toContain(sample.caption);
  });
});
