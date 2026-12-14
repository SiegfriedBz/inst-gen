import { describe, expect, it } from 'vitest';
import { postsModelInput } from '@/lib/posts/input';
import {
  ALT_RULES,
  HASHTAG_RULES,
  IMAGE_RULES,
  newTextsUserText,
  offerRules,
  POSTS_PROMPT_VERSION,
  planPrompt,
  planUserText,
  rewriteUserText,
} from '@/lib/posts/prompt';
import {
  REASONS_PROMPT_VERSION,
  reasonsNewTextsPrompt,
  reasonsPlanPrompt,
  reasonsRewritePrompt,
} from '@/lib/posts/reasons-prompt';
import { SAMPLES, samplesText } from '@/lib/posts/samples';
import { peopleOf } from '@/lib/posts/setup';
import { svargaProfile } from './helpers/brand';
import { post, setupAt } from './helpers/posts';

// The posts-21 prompt for a business that comes to its guests
// (docs/specs/posts/reasons-to-book, "What the model gets";
// docs/specs/posts/clear-structure, "What the model gets").

const REASON_LINES = ['- dayOut:', '- stayIn:', '- twoOfYou:', '- firstNight:', '- laptop:'];

describe('reasonsPlanPrompt', () => {
  const prompt = reasonsPlanPrompt(false, true);

  // posts-24: docs/specs/posts/text-fits-image. The other businesses' prompt
  // took posts-23 with the Christmas offer, and keeps it.
  // posts-25 and posts-26: docs/specs/posts/christmas-code, whose Christmas
  // rules both prompts' requests carry. posts-27: docs/specs/posts/answer-wink;
  // posts-28: its first recordings' verdict (no plain result, read at a glance);
  // posts-29: amended for couple posts and long first sentences.
  it('is posts-29, and the other businesses keep posts-26', () => {
    expect(REASONS_PROMPT_VERSION).toBe('posts-29');
    expect(POSTS_PROMPT_VERSION).toBe('posts-26');
  });

  it('opens on what a post is for, before any rule', () => {
    expect(prompt.startsWith('Who reads these posts:')).toBe(true);
    expect(prompt.indexOf('the guest never leaves their room')).toBeLessThan(
      prompt.indexOf('Captions:'),
    );
  });

  it('gives the five reasons, the samples and the rules that stay', () => {
    for (const line of REASON_LINES) expect(prompt).toContain(line);
    for (const part of [samplesText(), IMAGE_RULES, HASHTAG_RULES, ALT_RULES]) {
      expect(prompt).toContain(part);
    }
    expect(prompt).toContain('Never in the first person');
    expect(prompt).toContain('names only a mood');
    expect(prompt).toContain('Post 1 is an offer post and post 2 a moment post.');
    expect(prompt).not.toContain('### Facts');
  });

  it("drops the type jobs, the kinds of question and 2.18's feeling rule", () => {
    for (const gone of [
      '- tip:',
      '- ritual:',
      '- sore:',
      '- ask:',
      'Never a question about how the guest feels',
      'Never reuse a phrase from these instructions',
    ]) {
      expect(prompt).not.toContain(gone);
    }
  });

  it('with an offer, both posts carry it', () => {
    const offered = reasonsPlanPrompt(true, true);
    expect(offered).toContain('Posts 1 and 2 are both offer posts.');
    expect(offered).toContain(offerRules(true, true));
  });

  // docs/specs/posts/clear-structure, "What the model gets".
  it('asks for two paragraphs, the app adding 🛵, 😊 and its lines', () => {
    const offered = reasonsPlanPrompt(true, true, []);
    for (const sentence of [
      '- Two paragraphs, with a blank line between them: never more. A post that carries the special offer has three: its offer line, its question, its answer. The app puts 🛵 before the answer and 😊 after it, and adds its 📍, 🕑 and WhatsApp lines after the caption: write none of them.',
      'A post that carries the special offer opens on its offer line instead, alone on its first line; its question follows, alone on its line.',
      '- The paragraph after the question answers it in two short sentences',
      'Emoji: one flower, from 🌸 🌺 🌼 🌷 🪷, right after the question (on a post that carries the special offer, one right after its offer line too), and exactly 1 in the story text, at its end. No other emoji.',
      "before the app's lines.",
      '- Facts only from the profile:',
      "- Never the opening hours or the free travel: the app's lines give them.",
      'then its question, alone on its line; then the answer',
    ]) {
      expect(offered).toContain(sentence);
    }
    for (const gone of [
      'Three paragraphs',
      'The third paragraph',
      '### Facts',
      "the post's fact",
      'exactly 2 in the caption',
      "Maré's facts",
      'opens the second paragraph',
    ]) {
      expect(offered).not.toContain(gone);
    }
  });

  it("any other business keeps posts-19's offer wording", () => {
    expect(planPrompt(true, true)).toContain('its question opens the second paragraph');
  });
});

describe('reasonsRewritePrompt and reasonsNewTextsPrompt', () => {
  for (const [name, prompt] of [
    ['rewrite', reasonsRewritePrompt(false, true)],
    ['new texts', reasonsNewTextsPrompt(false, true)],
  ] as const) {
    it(`the ${name} prompt reads each post's reason, and no fact`, () => {
      for (const line of REASON_LINES) expect(prompt).toContain(line);
      expect(prompt).toContain(samplesText());
      expect(prompt).toContain('its "light"');
      expect(prompt).not.toContain('its "fact"');
      expect(prompt).toContain('A post without a "reason" takes stayIn.');
    });
  }

  it('neither asks the model to keep a type or a topic: the reason decides', () => {
    expect(reasonsRewritePrompt(false, true)).toContain(
      "Keep each post's scene and image prompt: they don't change.",
    );
    expect(reasonsNewTextsPrompt(false, true)).toContain(
      "Keep its scene, light and image prompt: they don't change.",
    );
    expect(reasonsRewritePrompt(false, true)).not.toContain('type, topic');
    expect(reasonsNewTextsPrompt(false, true)).not.toContain('type, topic');
  });

  it('new texts ask a different question for the same reason', () => {
    expect(reasonsNewTextsPrompt(false, true)).toContain('a different question for its reason');
  });

  // docs/specs/posts/clear-structure, "What the model gets".
  it('new texts ask for no new fact', () => {
    const prompt = reasonsNewTextsPrompt(false, true, []);
    expect(prompt).not.toContain('Its "fact" is new');
    expect(prompt).toContain('Never the opening or the ending of the post under "### Other post"');
  });
});

describe('the user texts', () => {
  const input = postsModelInput(svargaProfile());
  const fact = 'No upfront deposit required';
  const laptop = setupAt('night', { reason: 'laptop', fact });
  const stayIn = setupAt('day', { reason: 'stayIn' });

  it('the plan lists each reason, then each fact, after the image set-ups', () => {
    const text = planUserText(input, [], undefined, [laptop, stayIn]);
    expect(text).toContain(
      '### Reasons\n1. laptop: one guest, one therapist; the massage is on the back\n2. stayIn: one guest, one therapist; the massage is on the back',
    );
    expect(text.endsWith(`### Facts\n1. ${fact}`)).toBe(true);
    expect(text.indexOf('### Image set-ups')).toBeLessThan(text.indexOf('### Reasons'));
    expect(text.indexOf('### Reasons')).toBeLessThan(text.indexOf('### Facts'));
    expect(text).not.toContain('### Questions');
  });

  // Amended 2026-11-23, after the second recordings: who is in each image.
  const fourHands = setupAt('night', {
    reason: 'firstNight',
    look: 'fourHands',
    guests: 'woman',
    therapists: 2,
  });
  const couple = setupAt('day', {
    reason: 'twoOfYou',
    look: 'couple',
    guests: 'couple',
    therapists: 2,
  });

  it('each reason line says its guests and therapists', () => {
    expect(peopleOf(laptop)).toBe('one guest, one therapist');
    expect(peopleOf(fourHands)).toBe('one guest, two therapists');
    expect(peopleOf(couple)).toBe('two guests, two therapists');
    const text = planUserText(input, [], undefined, [fourHands, couple]);
    expect(text).toContain(
      '### Reasons\n1. firstNight: one guest, two therapists; the massage is on the back\n2. twoOfYou: two guests, two therapists; the massage is on the back',
    );
  });

  // docs/specs/posts/text-fits-image, "What the model is told": each post's
  // part of the body, in plain words, on its own line.
  it('each reason line says where the massage is', () => {
    const surf = setupAt('night', { reason: 'dayOut', bodyPart: 'back' });
    const screens = setupAt('day', { reason: 'laptop', bodyPart: 'arms and hands' });
    const text = planUserText(input, [], undefined, [surf, screens]);
    expect(text).toContain('1. dayOut: one guest, one therapist; the massage is on the back');
    expect(text).toContain(
      '2. laptop: one guest, one therapist; the massage is on the arms and hands',
    );
  });

  it('a plan without reasons says nothing of its guests and therapists', () => {
    const { reason: _, ...plain } = laptop;
    const text = planUserText(input, [], undefined, [plain]);
    expect(text).not.toContain('### Reasons');
    expect(text).not.toContain('one therapist');
    expect(text).not.toContain('the massage is on');
  });

  const sent = (text: string, heading: string) => {
    const start = text.indexOf(`${heading}\n`) + heading.length + 1;
    const end = text.indexOf('\n\n###', start);
    return JSON.parse(text.slice(start, end === -1 ? undefined : end));
  };

  it('a caption update gives each post its reason and fact, and none to a post without', () => {
    const posts = [post({ id: 'a', setup: laptop }), post({ id: 'b', setup: stayIn })];
    const [a, b] = sent(rewriteUserText(input, posts), '### Posts');
    expect(a).toMatchObject({ light: 'night', reason: 'laptop', fact });
    expect(b.reason).toBe('stayIn');
    expect('fact' in b).toBe(false);
    const [bare] = sent(rewriteUserText(input, [post({ id: 'c' })]), '### Posts');
    expect('reason' in bare).toBe(false);
  });

  it('a caption update and new texts give each post with a reason its therapists', () => {
    const { reason: _, ...reasonless } = laptop;
    const posts = [
      post({ id: 'a', setup: { ...laptop, treatment: 'Balinese Massage' } }),
      post({ id: 'b', setup: fourHands }),
      post({ id: 'c', setup: reasonless }),
      post({ id: 'd' }),
    ];
    const [a, b, c, d] = sent(rewriteUserText(input, posts), '### Posts');
    expect(a.therapists).toBe(1);
    expect(b.therapists).toBe(2);
    expect('therapists' in c).toBe(false);
    expect('therapists' in d).toBe(false);
    const one = sent(
      newTextsUserText(input, post({ id: 'b', setup: fourHands }), undefined),
      '### Post',
    );
    expect(one.therapists).toBe(2);
    // The set-up's treatment and part, for "names only what its image shows"
    // (the third recordings, 2026-11-23).
    expect(a).toMatchObject({ treatment: 'Balinese Massage', bodyPart: laptop.bodyPart });
    expect(one).toMatchObject({ bodyPart: fourHands.bodyPart });
    expect('bodyPart' in c).toBe(false);
    expect('treatment' in d).toBe(false);
  });

  it('new texts give the post its reason and fact', () => {
    const one = sent(
      newTextsUserText(input, post({ id: 'a', setup: laptop }), undefined),
      '### Post',
    );
    expect(one).toMatchObject({ light: 'night', reason: 'laptop', fact });
  });
});

describe("the prompts show only the other reasons' samples", () => {
  const laptop = SAMPLES.find((s) => s.reason === 'laptop');
  it('a plan, a caption update and new texts leave out the reasons given', () => {
    for (const prompt of [
      reasonsPlanPrompt(false, true, ['laptop']),
      reasonsRewritePrompt(false, true, ['laptop']),
      reasonsNewTextsPrompt(false, true, ['laptop']),
    ]) {
      expect(prompt).not.toContain(laptop?.caption);
      expect(prompt).not.toContain(laptop?.story);
      expect(prompt).toContain(samplesText(['laptop']));
    }
  });
});

// Amended 2026-11-23, after the second recordings: the caption names only
// what its image shows, the hours come in words, and twoOfYou names a moment.
describe("the second amendment's rules", () => {
  // The third recordings (2026-11-23): a question built like dayOut's, for
  // both of them; no abstract words for the model to copy ("another moment
  // the two of you share…").
  const twoOfYou = (part: string) =>
    `- twoOfYou: two guests, a couple or friends, both massaged at the same time, side by side, each with their own therapist. Its question speaks to both of them, as "both of you" or "the two of you", and names the part of the body its ${part} and the day out they had together: one of the essence's moments about a day out, or one of the business's real places, never the other post's; or, on a night post, their evening in.`;
  // docs/specs/posts/text-fits-image: the part comes from the post's own line
  // or field, for every reason, and no other part is named anywhere.
  const onlyWhatItShows = (treatment: string, people: string, part: string) =>
    `- The caption names only what its image shows: ${treatment}, never another of the business's treatments; as many therapists as ${people} says, "two therapists" only when it says two, otherwise "a therapist", "your therapist" or "she"; and the part of the body its ${part}. Whatever its reason, a caption or a story text that names a part of the guest's body names that one, never another.`;
  const LINE = 'line under "### Reasons" gives';
  const FIELD = '"bodyPart" gives';
  const plan = onlyWhatItShows("its set-up's treatment", 'its line under "### Reasons"', LINE);
  const update = onlyWhatItShows('its "treatment"', 'its "therapists"', FIELD);
  const prompts = [
    ['plan', reasonsPlanPrompt(false, true), LINE, plan],
    ['rewrite', reasonsRewritePrompt(false, true), FIELD, update],
    ['new texts', reasonsNewTextsPrompt(false, true), FIELD, update],
  ] as const;
  for (const [name, prompt, part, shows] of prompts) {
    it(`the ${name} prompt: twoOfYou's question, only what the image shows, facts from the profile`, () => {
      expect(prompt).toContain(twoOfYou(part));
      expect(prompt).toContain(shows);
      expect(prompt).toContain(
        '- Facts only from the profile: a duration, a number of years, a place name, a quality (signature, expert, best) or a claim appears only if the profile holds it, written as it is written there.',
      );
      expect(prompt).not.toContain('Hours: …');
      expect(prompt).not.toContain('until when the business comes');
      expect(prompt).not.toContain('moment they share');
      expect(prompt).not.toContain('another moment');
    });
  }

  // docs/specs/posts/text-fits-image, "What the model is told".
  for (const [name, prompt, part] of prompts) {
    it(`the ${name} prompt: every reason takes its part from the post's own ${part}`, () => {
      expect(prompt).toContain(
        `- firstNight: the guest has just landed after a long flight. Its question names the flight in the part of the body its ${part}, in its own word.`,
      );
      expect(prompt).toContain(
        `- laptop: days of work on a laptop. Its question names the screen days in the part of the body its ${part}, in its own word: the neck, the shoulders, the back, the arms or the hands; the head on a head massage.`,
      );
      expect(prompt).toContain(
        `- The samples name parts of their own: a post takes its part from its own ${part.replace(' gives', '')}, never from a sample.`,
      );
      expect(prompt).toContain("It names no other part of the body than its post's.");
      for (const gone of [
        'neck, shoulders or back',
        'a stiff back, neck or legs',
        'for dayOut, twoOfYou and laptop',
        'the part of the body its image prompt shows',
        'the part of the body its set-up gives',
      ]) {
        expect(prompt).not.toContain(gone);
      }
    });
  }

  it('the plan prompt says what each line under "### Reasons" holds', () => {
    expect(reasonsPlanPrompt(false, true)).toContain(
      'The reasons: code gives each post its reason to book today, under "### Reasons": post 1 takes reason 1, and so on. Each line also says who is in its image and which part of the body the massage is on.',
    );
  });

  it('new texts keep the part of the body, whatever the reason', () => {
    const prompt = reasonsNewTextsPrompt(false, true);
    expect(prompt).toContain(
      'The part of the body stays its "bodyPart", whatever its reason: ask in other words, or, for dayOut and twoOfYou, after another day out.',
    );
    expect(prompt).not.toContain('For dayOut and twoOfYou, the part of the body stays');
  });
});

// docs/specs/posts/answer-wink, "What the model is told": the answer's
// second sentence is a wink, said in words, with no sentence quoted; never
// what the photo shows.
describe("the answer's wink", () => {
  const ANSWER =
    "- The paragraph after the question answers it in two short sentences of at most 12 words each. The first says a therapist comes to the guest's own hotel room, apartment or villa, as the profile writes it; it may say when, and name the post's treatment when the sentence stays within 12 words. The second is a wink: a short, friendly twist on the guest's own day that makes them smile, taken from the question's moment: their laptop, their flight, their climb or surf, the rain, the kids asleep, the two of them. It may give that thing, or the guest's part of the body, a little life of its own, or turn their day around. A plain result, the body resting or loosening, is no wink. It reads right at a glance, and smiles with the guest, never at them, in plain words a tourist reads in their second language: no pun on a name, no slang, nothing about the body beyond its part. Each post's wink is its own: never the other post's, never a sample's. Nothing else in the caption is a question.";
  const PHOTO =
    "Never describe what the photo shows: what the therapist does, her hands, the pose, the mattress or massage bed, the towels, the oil, the stones; the image shows them, and the image prompt's light, room and garden are for the image only.";
  const STAY_IN =
    "- stayIn: the guest would rather not go out: it's late, it's raining, or the kids are asleep. Its question names that moment.\n";
  const prompts = [
    ['plan', reasonsPlanPrompt(false, true)],
    ['plan with an offer', reasonsPlanPrompt(true, true)],
    ['rewrite', reasonsRewritePrompt(false, true)],
    ['new texts', reasonsNewTextsPrompt(false, true)],
  ] as const;

  for (const [name, prompt] of prompts) {
    it(`the ${name} prompt asks for a wink, and never for the photo`, () => {
      expect(prompt).toContain(ANSWER);
      expect(prompt).toContain(PHOTO);
      expect(prompt).toContain(STAY_IN);
    });

    // Amended for couple posts: 3 of the 4 recorded couple answers ended on
    // a plain result.
    it(`the ${name} prompt says a couple post's wink is about the two of them`, () => {
      expect(prompt).toContain(
        'their evening in. Its wink is about the two of them together, never one part of the body.',
      );
    });

    it(`the ${name} prompt drops the old answer and quotes no wink`, () => {
      for (const gone of [
        'A person does the acting',
        'what changes for the rest of their day or evening',
        "the answer says they don't have to go anywhere",
        'gets the night off',
        'lands in Da Nang',
        'so the spa comes to them',
        'wait their turn',
      ]) {
        expect(prompt).not.toContain(gone);
      }
    });
  }
});
