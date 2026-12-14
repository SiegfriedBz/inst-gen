import { describe, expect, it } from 'vitest';
import { BANNED_WORDS } from '@/lib/posts/banned';
import { POST_TYPES, SCENES } from '@/lib/posts/batch';
import { hashText, postsModelInput } from '@/lib/posts/input';
import type { Offer } from '@/lib/posts/offer';
import {
  newTextsPrompt,
  newTextsUserText,
  POSTS_PROMPT_VERSION,
  planPrompt,
  planUserText,
  rewritePrompt,
  rewriteUserText,
} from '@/lib/posts/prompt';
import { dealSetups, type Setup, seededRandom, setupLine } from '@/lib/posts/setup';
import { svargaProfile } from './helpers/brand';
import { post } from './helpers/posts';

describe('planPrompt', () => {
  it('holds every rule of the spec', () => {
    const prompt = planPrompt();
    for (const word of [...POST_TYPES, ...SCENES, ...BANNED_WORDS]) expect(prompt).toContain(word);
    for (const rule of [
      '125',
      '280',
      '80 words',
      'never from behind',
      'No text',
      'late afternoon',
      'lanterns',
      'No call to action',
    ]) {
      expect(prompt).toContain(rule);
    }
  });

  // The maintainer's verdicts on the first images (generate-images journal).
  it('asks for the massage in every image, from what the business offers', () => {
    const prompt = planPrompt();
    for (const rule of [
      "The massage is in every image: a therapist's hands working on a guest, or oil or towels being used for a treatment.",
      'Only what the business offers',
      'Never a guest alone, never an empty room, never a drink or a prop on its own.',
      'relaxed and alive',
      'neatly made',
      'never clinical or hospital-like',
      'curtains open and hanging still',
      'golden oil in a clear glass bottle',
      'never a small dark bottle',
    ]) {
      expect(prompt).toContain(rule);
    }
  });

  it('says every scene shows the massage, and no longer offers stones by default', () => {
    const prompt = planPrompt();
    expect(prompt).toContain('every scene shows the massage');
    expect(prompt).not.toMatch(/stones/);
  });

  // docs/specs/posts/two-suggestions
  it('plans two posts: an offer post and one of another type', () => {
    const prompt = planPrompt();
    expect(prompt).toContain('You plan two Instagram posts');
    expect(prompt).toContain(
      'Post 1 is an offer post. Post 2 is one of the other types: moment, local, ritual, tip or proof. Never repeat the topic of a recent post.',
    );
    expect(prompt).not.toMatch(/six|At least 2 offer posts|at least 4 different types/);
  });

  it('with an offer, both posts are offer posts', () => {
    const prompt = planPrompt(true);
    expect(prompt).toContain(
      'Posts 1 and 2 are both offer posts. Never repeat the topic of a recent post.',
    );
    expect(prompt).not.toContain('Post 2 is one of the other types');
  });

  it('never a price, in a plan or a caption update', () => {
    for (const prompt of [
      planPrompt(),
      planPrompt(true, true),
      rewritePrompt(),
      rewritePrompt(true),
    ]) {
      expect(prompt).toContain('- Never a price, in a caption or a story text.');
      expect(prompt).not.toMatch(/its price|with its price|a price, a duration/);
    }
    expect(planPrompt()).toContain(
      '- offer: makes the guest want one treatment or package now: the sore spot it answers and what changes after; its duration when the profile gives it.',
    );
  });

  it('has a version', () => {
    expect(POSTS_PROMPT_VERSION).toBe('posts-26');
  });
});

// docs/specs/posts/day-and-night-images
describe('day, night and the place', () => {
  it('the light follows the set-up', () => {
    const prompt = planPrompt();
    expect(prompt).toContain("Light follows the set-up's last word.");
    expect(prompt).toContain(
      'Day: late afternoon, the lamps lit inside the main light, the garden outside, through open doors or a wide window, in soft shade with no sunlight on it; warm and calm, never sunbeams across the room, a sunlit garden or harsh sun.',
    );
    expect(prompt).toContain(
      'Never a grey sky, mist, rain or damp. Never call a room or its light bright.',
    );
    expect(prompt).toContain(
      'Night: evening, lamps and candles giving the room a warm, golden glow, the garden outside lit by lanterns under a deep blue sky; warm and inviting, never dark or gloomy.',
    );
    expect(prompt).toContain('Never a grey sky, mist, rain or damp.');
    expect(prompt).toContain('scene, camera and light');
    expect(prompt).not.toMatch(/golden hour|\bdusk\b/i);
  });

  it('the visual style gives palette and textures, not light', () => {
    expect(planPrompt()).toContain("Use the visual style's palette and textures");
    const profile = svargaProfile();
    const light = profile.visualStyle?.light as string;
    const text = planUserText(postsModelInput(profile), []);
    expect(light).toBeTruthy();
    expect(text).not.toContain(light);
    expect(text).toContain(profile.visualStyle?.palette as string);
    expect(postsModelInput(profile).visualStyle?.light).toBe(light);
  });

  it('a profile with no visual style still plans', () => {
    const input = { ...postsModelInput(svargaProfile()), visualStyle: null };
    expect(planUserText(input, [])).toContain('"visualStyle": null');
  });

  it('the rewrite still reads the whole visual style', () => {
    const profile = svargaProfile();
    expect(rewriteUserText(postsModelInput(profile), [post()])).toContain(
      profile.visualStyle?.light as string,
    );
  });

  it('opens the room onto the place', () => {
    expect(planPrompt()).toContain(
      'The room opens onto the outside: open doors, a wide window or a balcony onto green plants that grow in that place, and the sea or a pool where the place has one.',
    );
  });

  it("allows a sign of the guest's day only in a moment post", () => {
    const prompt = planPrompt();
    expect(prompt).toContain(
      "Only in a moment post's image, one small, plain object from that moment may show",
    );
    expect(prompt).toContain('far in the background, half hidden and out of focus');
    expect(prompt).toContain('Most images have none.');
  });
});

describe('the image set-ups', () => {
  it('planPrompt says post n uses set-up n and never changes it', () => {
    const prompt = planPrompt();
    for (const rule of [
      '### Image set-ups',
      'Post 1 uses set-up 1',
      'never changes them, and never adds a guest or a therapist',
      '"a man" or "a woman"',
      '"two therapists"',
      "An offer post leads on its set-up's treatment",
      "copy the set-up's scene",
    ]) {
      expect(prompt).toContain(rule);
    }
    expect(prompt).not.toContain('At most 2 posts of any scene');
    expect(prompt).toContain('never writes "scene" or "set-up" in it');
  });

  it('the user text lists the set-ups in order, before the offer', () => {
    const setups = dealSetups(svargaProfile(), undefined, seededRandom('t'));
    const text = planUserText(postsModelInput(svargaProfile()), [], undefined, setups);
    const lines = setups.map((s, i) => `${i + 1}. ${setupLine(s)}`).join('\n');
    // No hook styles follow them (docs/specs/posts/short-captions, amended
    // 2026-11-10).
    expect(text).toContain(`### Image set-ups\n${lines}`);
    expect(text).not.toContain('### Hooks');
  });

  it('no set-ups, no section', () => {
    expect(planUserText(postsModelInput(svargaProfile()), [])).not.toContain('Image set-ups');
    expect(planUserText(postsModelInput(svargaProfile()), [])).not.toContain('### Hooks');
    expect(planUserText(postsModelInput(svargaProfile()), [])).not.toContain('### Questions');
  });
});

describe('planUserText', () => {
  it('lists recent topics', () => {
    const text = planUserText(postsModelInput(svargaProfile()), [
      { type: 'offer', topic: 'Balinese massage at sunset' },
    ]);
    expect(text).toContain('offer: Balinese massage at sunset');
  });

  it('says none when there are no recent posts', () => {
    expect(planUserText(postsModelInput(svargaProfile()), [])).toContain('### Recent posts\nNone');
  });

  it('holds no WhatsApp number', () => {
    const text = planUserText(postsModelInput(svargaProfile()), []);
    expect(text.toLowerCase()).not.toContain('whatsapp');
    expect(text).not.toContain('+6281234567890');
  });
});

describe('rewritePrompt', () => {
  it('keeps type, topic, scene and image prompt', () => {
    expect(rewritePrompt()).toContain("Keep each post's type, topic, scene and image prompt");
  });

  it('gives the model each post with its id', () => {
    const text = rewriteUserText(postsModelInput(svargaProfile()), [post({ id: 'abc' })]);
    expect(text).toContain('"id": "abc"');
    expect(text).not.toContain('Book on WhatsApp');
  });
});

// docs/specs/platform/easier-to-use, "New texts for a suggestion".
describe('newTextsPrompt', () => {
  const offer: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    until: '2026-10-27',
    lastDay: 'Tuesday 27 October',
  };
  const setup: Setup = {
    treatment: 'Balinese massage',
    look: 'plain',
    guests: 'woman',
    therapists: 1,
    bodyPart: 'legs',
    scene: 'treatment',
    locals: 'Balinese',
    light: 'night',
    question: 'sore',
  };
  const input = postsModelInput(svargaProfile());

  it('asks for a different question of the same kind and other words', () => {
    const prompt = newTextsPrompt();
    expect(prompt).toContain('a different question of the kind its "question" names');
    expect(prompt).toContain('reuse no sentence of its caption now');
    // The first real calls (2026-11-13): Sen's answer was its post word for
    // word, and Svarga's moved the sore spot off the image.
    expect(prompt).toContain('An answer that repeats its question is refused.');
    expect(prompt).toContain('the sore spot stays the part of the body its image prompt shows');
    expect(prompt).toContain('Keep its type, topic, scene, light and image prompt');
    expect(prompt).toContain('### Other post');
    expect(prompt).toContain('Give "hashtags" as [] and "altText" as ""');
    expect(prompt).not.toContain('as they are');
    expect(prompt).toContain('- sore: ');
    expect(prompt).toContain('- ask: ');
    expect(prompt).toContain('- offer: makes the guest want one treatment');
    expect(prompt).toContain('Never a price, in a caption or a story text.');
    expect(prompt).not.toContain('special offer');
    expect(newTextsPrompt(true, true)).toContain('A post marked offer: true keeps the offer');
  });

  it('gives the post with its kind of question, and the other post', () => {
    const text = newTextsUserText(
      input,
      post({ id: 'post-1', caption: 'Sore legs? We come to you.', storyText: 'Old story.', setup }),
      post({ id: 'post-2', caption: 'Other caption.', storyText: 'Other story.' }),
    );
    expect(text).toContain('### Post');
    expect(text).toContain('"id": "post-1"');
    expect(text).toContain('"question": "sore"');
    expect(text).toContain('"light": "night"');
    // The words now, named so they aren't taken for the answer.
    expect(text).toContain('"captionNow": "Sore legs? We come to you."');
    expect(text).toContain('"storyTextNow": "Old story."');
    expect(text).not.toContain('"caption":');
    expect(text).not.toContain('"hashtags"');
    expect(text).toContain('### Other post\nCaption: Other caption.\nStory text: Other story.');
    expect(text).not.toContain('Book on WhatsApp');
    expect(newTextsUserText(input, post({ id: 'post-1' }), undefined)).not.toContain('Other post');
  });

  // docs/specs/posts/answer-wink, amended after the posts-29 recordings.
  it('asks a couple post again for a wink about the two of them', () => {
    const text = newTextsUserText(input, post({ id: 'post-1', setup }), undefined, undefined, {
      plain: 'Your shoulders finally drop',
      onePart: 'Your shoulders finally drop',
    });
    expect(text).toContain(
      '### Asked again\nIts second sentence is about one part of the body: "Your shoulders finally drop". Its new answer ends on a wink about the two of them together.',
    );
    expect(text).not.toContain('a plain result, no wink');
  });

  // docs/specs/posts/answer-wink, amended after the second posts-29 recordings.
  // After a line that asks for a new wink, the words line keeps its first
  // form: there is no wink to keep, and nothing to say again.
  it('asks again for an answer with a sentence past 12 words, after the other lines', () => {
    const text = newTextsUserText(input, post({ id: 'post-1', setup }), undefined, undefined, {
      plain: 'Your shoulders finally drop',
      long: {
        words: 15,
        sentence: 'Your board takes a well-earned break on the rack while your muscles do the same',
      },
    });
    expect(text).toContain(
      '### Asked again\nIts second sentence is a plain result, no wink: "Your shoulders finally drop". Its new answer ends on a wink.\nIts answer has a sentence of 15 words: "Your board takes a well-earned break on the rack while your muscles do the same". Each sentence of its new answer has at most 12 words.',
    );
  });

  // Amended after the first of the four requests: asked for shorter
  // sentences only, the model dropped the wink.
  it('asks again for a long sentence alone, and for its wink to stay', () => {
    // Svarga's recorded laptop answer, two sentences and its wink.
    const caption =
      'Long hours on the laptop in Seminyak typing away? 🌺\n\n🛵 A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight. The screen stays closed as your arms and hands finally slow down 😊';
    const text = newTextsUserText(
      input,
      post({ id: 'post-1', setup, caption }),
      undefined,
      undefined,
      {
        long: {
          words: 13,
          sentence:
            'A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight',
        },
      },
    );
    expect(text).toContain(
      '### Asked again\nIts answer has a sentence of 13 words: "A therapist brings a Balinese Lulur Scrub & Massage to your hotel room tonight". Its new answer says the same in sentences of at most 12 words, and still ends on a wink.',
    );
  });

  // The final review of 2026-12-14: an answer of one sentence has no wink to
  // keep.
  it('asks an answer of one sentence to end on a wink, not to keep one', () => {
    const LONG =
      'A therapist comes to your Canggu villa tonight while your board takes a well-earned break on the rack';
    const text = newTextsUserText(
      input,
      post({ id: 'post-1', setup, caption: `Stiff back after the surf? 🌸\n\n🛵 ${LONG} 😊` }),
      undefined,
      undefined,
      { long: { words: 18, sentence: LONG } },
    );
    expect(text).toContain(
      `### Asked again\nIts answer has a sentence of 18 words: "${LONG}". Its new answer says the same in sentences of at most 12 words, and ends on a wink.`,
    );
  });

  // docs/specs/posts/answer-wink, amended for questions past 12 words.
  const LONG_QUESTION = 'Stiff arms and hands after days of work on your laptop in Da Nang?';
  it('asks again for a question past 12 words, its answer kept', () => {
    const text = newTextsUserText(input, post({ id: 'post-1', setup }), undefined, undefined, {
      question: { words: 14, question: LONG_QUESTION },
    });
    expect(text).toContain(
      `### Asked again\nIts question has 14 words: "${LONG_QUESTION}". Its new question asks the same in at most 12 words, and its answer stays as it is.`,
    );
  });

  it('asks for a long question last, after a line that asks for a new answer', () => {
    const text = newTextsUserText(input, post({ id: 'post-1', setup }), undefined, undefined, {
      plain: 'Your shoulders finally drop',
      question: { words: 14, question: LONG_QUESTION },
    });
    expect(text).toContain(
      `Its new answer ends on a wink.\nIts question has 14 words: "${LONG_QUESTION}". Its new question asks the same in at most 12 words.`,
    );
  });

  it('asks for a long sentence, then a long question, its answer not kept', () => {
    // Svarga's recorded surf answer: two sentences, the second of 15 words.
    const WINK = 'Your board takes a well-earned break on the rack while your muscles do the same';
    const caption = `Tight back from surfing the waves off Pererenan today? 🌸\n\n🛵 A therapist comes directly to your Canggu villa. ${WINK} 😊`;
    const text = newTextsUserText(
      input,
      post({ id: 'post-1', setup, caption }),
      undefined,
      undefined,
      {
        long: { words: 15, sentence: WINK },
        question: { words: 14, question: LONG_QUESTION },
      },
    );
    expect(text).toContain(
      `### Asked again\nIts answer has a sentence of 15 words: "${WINK}". Its new answer says the same in sentences of at most 12 words, and still ends on a wink.\nIts question has 14 words: "${LONG_QUESTION}". Its new question asks the same in at most 12 words.`,
    );
    expect(text).not.toContain('its answer stays as it is');
  });

  it("gives an offer post's line", () => {
    const text = newTextsUserText(
      input,
      post({ id: 'post-1', offer: true, caption: 'Our Balinese massage.' }),
      undefined,
      offer,
    );
    expect(text).toContain('"offer": true');
    expect(text).toContain(
      "- post-1's offer line: 10% off our 90-minute Balinese massage, until Tuesday 27 October.",
    );
  });
});

// docs/specs/posts/christmas-code: the app writes the code; the model never
// sees it, in a caption update, new texts or the other post (the final review
// of 2026-12-09).
describe('a Christmas post shown to the model', () => {
  const christmas: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    occasion: 'christmas',
    until: '2026-12-14',
    lastDay: 'Monday 14 December',
  };
  const withCode = post({
    id: 'post-1',
    offer: true,
    caption:
      '🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸\n🎁 Code XMAS-1214, valid until Monday 14 December\n\nTired legs today? 🌸\n\n🛵 A therapist comes to your villa 😊',
    storyText: '🎄 Christmas offer 🎁 Code XMAS-1214: 10% off our 90-minute Balinese massage 🌸',
  });
  const input = postsModelInput(svargaProfile());

  it('shows no code in new texts, for the post or the other one', () => {
    const text = newTextsUserText(input, withCode, { ...withCode, id: 'post-2' }, christmas);
    expect(text).not.toMatch(/XMAS-|🎁/u);
    expect(text).toContain('Tired legs today?');
    expect(text).toContain('🎄 Christmas offer: 10% off our 90-minute Balinese massage 🌸');
  });

  it('shows no code in a caption update', () => {
    const text = rewriteUserText(input, [withCode], christmas);
    expect(text).not.toMatch(/XMAS-|🎁/u);
    expect(text).toContain('Tired legs today?');
  });
});

describe('the special offer', () => {
  const offer: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    until: '2026-10-27',
    lastDay: 'Tuesday 27 October',
  };
  const free: Offer = {
    kind: 'freeExtra',
    gift: 'Foot Reflexology',
    treatments: ['Balinese massage'],
    until: '2026-10-27',
    lastDay: 'Tuesday 27 October',
  };

  it('is not in the prompts without an offer', () => {
    expect(planPrompt()).not.toContain('special offer');
    expect(rewritePrompt()).not.toContain('special offer');
  });

  it("says the plan's offer rules with an offer", () => {
    const prompt = planPrompt(true);
    for (const rule of [
      'Both carry the special offer',
      'never a price',
      'Posts 1 and 2 are the two offer posts.',
    ]) {
      expect(prompt).toContain(rule);
    }
  });

  // Amended 2026-11-12: the offer line first again, its question after it
  // (docs/specs/posts/short-captions).
  it('says the order: the offer line, then the question', () => {
    const prompt = planPrompt(true, true);
    expect(prompt).toContain(
      'so its caption is three blocks: its offer line, its question with the answer, its fact.',
    );
    expect(prompt).toContain(
      'A post that carries the special offer opens on its offer line instead, alone on its first line; its question opens the second paragraph.',
    );
    expect(prompt).toContain(
      `Each offer post's caption opens on its offer line, given under "### Special offer", word for word, alone on its first line; its question opens the second paragraph, and the answer follows it.`,
    );
    expect(prompt).not.toContain('<percentage>');
    // posts-9 dropped 2.11's "as given" sentence, and 4 of 6 offer posts then
    // quoted a price (docs/specs/posts/offer-line-first, journal); since
    // posts-12, no post gives one (docs/specs/posts/two-suggestions).
    expect(prompt).toContain(
      'Never a bigger discount, never other terms, never a price, never another session length, never "today only" or "this week", anywhere in an offer post.',
    );
    expect(prompt).not.toContain('first line states the offer');
    expect(planPrompt(false, true)).not.toContain('offer line');
  });

  it('ends the plan text with the offer and its two lines, from set-ups 1 and 2', () => {
    const setups = dealSetups(svargaProfile(), offer, seededRandom('t'));
    const text = planUserText(postsModelInput(svargaProfile()), [], offer, setups);
    expect(text).toContain('### Image set-ups');
    expect(
      text.endsWith(
        "### Special offer\n- 10% off\n- On: Balinese massage\n- Sessions: 90 minutes or longer\n- Until: Tuesday 27 October\n- Post 1's offer line: 10% off our 90-minute Balinese massage, until Tuesday 27 October.\n- Post 2's offer line: 10% off our 90-minute Balinese massage, until Tuesday 27 October.",
      ),
    ).toBe(true);
    expect(planUserText(postsModelInput(svargaProfile()), [], free)).toContain(
      '- Free: Foot Reflexology, with a paid session',
    );
    expect(planUserText(postsModelInput(svargaProfile()), [])).not.toContain('Special offer');
  });

  // docs/specs/posts/christmas-offer, "What the posts say".
  it('a Christmas offer: its rules and its lines, with no date', () => {
    const christmas: Offer = {
      kind: 'discount',
      percent: 10,
      treatments: ['Balinese massage'],
      occasion: 'christmas',
      until: '2026-12-14',
      lastDay: 'Monday 14 December',
    };
    const setups = dealSetups(svargaProfile(), christmas, seededRandom('t'));
    const text = planUserText(postsModelInput(svargaProfile()), [], christmas, setups);
    expect(
      text.endsWith(
        "### Special offer\n- 10% off\n- On: Balinese massage\n- Sessions: 90 minutes or longer\n- For: Christmas. The app writes its code and its last day: never write a code, a date or a day of the week.\n- Never name Christmas: not in a question, an answer, a story text or a hashtag. Each question is its post's usual one.\n- The image prompts never name Christmas or a Christmas thing: the app adds its own.\n- Post 1's offer line: Christmas offer: 10% off our 90-minute Balinese massage.\n- Post 2's offer line: Christmas offer: 10% off our 90-minute Balinese massage.",
      ),
    ).toBe(true);
    // The model never sees the last day: the app writes it, with the code.
    expect(text).not.toContain('- Until:');
    expect(text).not.toContain('14 December');
    expect(text).not.toContain('XMAS');
    expect(planUserText(postsModelInput(svargaProfile()), [], offer, setups)).not.toContain(
      'Christmas',
    );
  });

  it("gives a rewrite each carrying post's line, by id", () => {
    const text = rewriteUserText(
      postsModelInput(svargaProfile()),
      [
        post({ id: 'post-1', offer: true, caption: 'Our Balinese massage.' }),
        post({ id: 'post-3' }),
      ],
      offer,
    );
    expect(text).toContain(
      "- post-1's offer line: 10% off our 90-minute Balinese massage, until Tuesday 27 October.",
    );
    expect(text).not.toContain("post-3's offer line");
    expect(rewritePrompt(true, true)).toContain(
      'A post marked offer: true keeps the offer: its caption opens on its offer line, given under "### Special offer", word for word, alone on its first line, its question opening the second paragraph, and its story text is that line, followed by one flower; the other posts never mention it.',
    );
  });

  it('keeps the offer in the posts that carry it on a rewrite', () => {
    expect(rewritePrompt(true)).toContain('A post marked offer: true keeps the offer');
    const text = rewriteUserText(
      postsModelInput(svargaProfile()),
      [post({ id: 'a', offer: true })],
      offer,
    );
    expect(text).toContain('"offer": true');
    expect(text).toContain('### Special offer');
  });
});

// Hooks, positive endings, the story text and flowers (docs/specs/posts/story-text).
describe('the story text and the captions that sell', () => {
  it('asks for a story text with every post', () => {
    expect(planPrompt()).toContain(
      'Each post has a type, a topic, a scene, a caption, a story text, hashtags, alt text and an image prompt.',
    );
    expect(planPrompt()).toContain('Story text: its own line');
    expect(planPrompt()).toContain('at most 10 words and 60 characters, emoji included');
    expect(planPrompt()).toContain('no call to action, and never the words');
    expect(planPrompt()).toContain('the sticker asks');
  });

  it('gives each type its job', () => {
    const prompt = planPrompt();
    for (const part of [
      'The mix, each type with its own job:',
      'Only offer posts sell a treatment',
      'says what the massage does for the guest, plainly',
      'The caption ends on its fact, warm and plain',
    ]) {
      expect(prompt).toContain(part);
    }
  });

  it("gives a spa flowers only, and another business today's rule", () => {
    expect(planPrompt(false, true)).toContain(
      'Emoji: flowers only, from 🌸 🌺 🌼 🌷 🪷: exactly 2 in the caption, one right after its first line and one at its very end, and exactly 1 in the story text, at its end. No other emoji.',
    );
    expect(planPrompt(false, false)).toContain(
      'At most 2 emoji in the caption and at most 1 in the story text.',
    );
    expect(planPrompt(false, false)).not.toContain('🌸');
    expect(planPrompt(false, true)).not.toContain('at most 2 emoji');
  });

  it("makes an offer post's story text its offer line", () => {
    expect(planPrompt(true, true)).toContain(
      "Each offer post's story text is its offer line, word for word, followed by one flower.",
    );
    expect(planPrompt(true, false)).toContain(
      "Each offer post's story text is its offer line, word for word.",
    );
    expect(planPrompt(true, true)).not.toContain('other four');
  });

  it('rewrites the story texts too', () => {
    expect(rewritePrompt(false, true)).toContain(
      'You rewrite the captions, story texts, hashtags and alt text',
    );
    expect(rewritePrompt(false, true)).toContain('flowers only');
    expect(rewritePrompt(true, false)).toContain(
      'and its story text is that line; the other posts',
    );
  });
});

// docs/specs/posts/day-and-night-copy
describe('day and night copy', () => {
  const prompts = [
    ['plan', planPrompt(false, true)],
    ['plan with an offer', planPrompt(true, true)],
    ['rewrite', rewritePrompt(false, true)],
    ['rewrite with an offer', rewritePrompt(true, true)],
  ] as const;

  it.each(prompts)('the %s prompt quotes no example and asks for different posts', (_, prompt) => {
    expect(prompt).not.toContain('Wake up light');
    expect(prompt).not.toContain('Long flight?');
    expect(prompt).toContain(
      'Never reuse a phrase from these instructions or from the image set-ups',
    );
    expect(prompt).toContain('never the same first sentence, never the same last sentence');
  });

  it('the plan says the copy follows the set-up', () => {
    expect(planPrompt()).toContain(
      "A caption or story text that says when follows its post's light, the last word of its set-up",
    );
  });

  it('the rewrite says the copy follows the post\'s "light"', () => {
    expect(rewritePrompt()).toContain(
      'A caption or story text that says when follows its post\'s light, its "light"',
    );
  });

  it('the rewrite gives each post its light, a day without a set-up', () => {
    const [setup] = dealSetups(svargaProfile(), undefined, seededRandom('t'));
    const text = rewriteUserText(postsModelInput(svargaProfile()), [
      post({ id: 'a', setup: { ...setup, light: 'night' } }),
      post({ id: 'b' }),
    ]);
    const posts = JSON.parse(text.split('### Posts\n')[1]);
    expect(posts.map((p: { light: string }) => p.light)).toEqual(['night', 'day']);
  });

  it('keeps the moments to post about in the mix', () => {
    expect(planPrompt()).toContain('(after a surf, a hike, a long flight)');
  });
});

// docs/specs/posts/marketing-copy
describe('marketing copy', () => {
  const prompts = [
    ['plan', planPrompt(false, true)],
    ['plan with an offer', planPrompt(true, true)],
    ['rewrite', rewritePrompt(false, true)],
    ['rewrite with an offer', rewritePrompt(true, true)],
  ] as const;
  const styles = [
    "- question: asks about the guest's own day.",
    '- scene: names a moment the guest is living, in a few plain words, in the present tense, with no question.',
    "- place: opens on one of the business's real places: its town or area, a place it serves, or a landmark.",
    "- number: opens on a number that isn't a price: a duration, a time of day, a count.",
    '- fact: opens on a plain fact from the profile: a highlight, or its promise.',
    "- promise: opens on what the guest's body will feel after.",
  ];
  const jobs = [
    '- offer: makes the guest want one treatment or package now',
    '- moment: a reason people come (after a surf, a hike, a long flight)',
    "- local: the town or area and something it's known for",
    '- ritual: the steps of one treatment, in plain words',
    '- tip: one piece of care advice a guest can use today, worth saving',
    '- proof: what the profile says about the business',
  ];
  const offer: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    until: '2026-10-27',
    lastDay: 'Tuesday 27 October',
  };

  // Amended 2026-11-10: no hook styles, every hook a question.
  it.each(prompts)('the %s prompt gives the jobs and the rules, no hook styles', (_, prompt) => {
    for (const line of jobs) expect(prompt).toContain(line);
    for (const line of styles) expect(prompt).not.toContain(line);
    for (const rule of [
      'Only offer posts sell a treatment',
      'alone on its line',
      '- Never a price, in a caption or a story text.',
      "Each caption names one of the business's real places, as its profile writes it",
      'A flower, a plant, an oil or an object is never a place',
      'never asks the guest to book or message',
      'the sticker asks',
    ]) {
      expect(prompt).toContain(rule);
    }
  });

  // Amended 2026-11-10: one shape for every caption, plan and rewrite
  // (docs/specs/posts/short-captions).
  it.each(prompts)('the %s prompt gives every caption three paragraphs', (_, prompt) => {
    expect(prompt).toContain(
      'Then two more paragraphs, with a blank line between them: three in all, never more.',
    );
    expect(prompt).toContain(
      "The third is one fact from the profile's highlights, stated plainly in one short sentence: never the same highlight in both captions.",
    );
    expect(prompt).not.toContain('Shapes:');
  });

  it.each(prompts)('the %s prompt drops the words the model copied, and prices', (_, prompt) => {
    for (const gone of [
      'after the beach',
      'a walk round town',
      'a sunset, dinner',
      'canggu, danang',
      'massagedanang',
      'its price or duration',
      'Each caption sells',
      'a short version of its own caption',
    ]) {
      expect(prompt).not.toContain(gone);
    }
  });

  it('names the offer line only with an offer', () => {
    expect(planPrompt(true)).toContain(
      'A post that carries the special offer opens on its offer line instead',
    );
    expect(planPrompt()).not.toContain('special offer');
    expect(rewritePrompt()).not.toContain('special offer');
  });

  it('gives the model no hook styles, the offer still last', () => {
    const setups = dealSetups(svargaProfile(), offer, seededRandom('t'));
    const text = planUserText(postsModelInput(svargaProfile()), [], offer, setups);
    expect(text).not.toContain('### Hooks');
    expect(text.indexOf('### Special offer')).toBeGreaterThan(text.indexOf('### Image set-ups'));
  });

  it('gives a rewrite no hook style, even from a set-up that has one', () => {
    const [setup] = dealSetups(svargaProfile(), undefined, seededRandom('t'));
    const text = rewriteUserText(postsModelInput(svargaProfile()), [
      post({ id: 'a', setup: { ...setup, hook: 'place' } }),
    ]);
    const posts = JSON.parse(text.split('### Posts\n')[1]);
    expect('hook' in posts[0]).toBe(false);
  });
});

// docs/specs/posts/short-captions
describe('short captions', () => {
  const prompts = [
    ['plan', planPrompt(false, true)],
    ['plan with an offer', planPrompt(true, true)],
    ['rewrite', rewritePrompt(false, true)],
    ['rewrite with an offer', rewritePrompt(true, true)],
  ] as const;

  it.each(prompts)('the %s prompt asks for three short paragraphs, no setting', (_, prompt) => {
    for (const rule of [
      'a short question that ends with "?"',
      'three in all, never more',
      'two short sentences of at most 12 words each',
      'one idea each',
      '80 to 280 characters in all',
      'Never describe the setting',
      'Never describe what the photo shows',
      'No call to action and no contact details, ever: the app adds its own booking line with the number after the caption, so the caption never writes one. Its last paragraph is its fact.',
      'Feelings and place symbols are yours to use, in a few words.',
      'It need not say when, and never describes the light.',
      'in its hook or the paragraph right after it',
      'characters in all, the hook included',
    ]) {
      expect(prompt).toContain(rule);
    }
  });

  it.each(prompts)('the %s prompt drops what made captions long', (_, prompt) => {
    for (const gone of [
      'what the guest will feel, rather than what the business does',
      'through the senses',
      'how it feels',
      'puts the guest back',
      'senses and place symbols are yours to use freely',
      '250 to 700',
      'as it may a sense',
      "draw on the profile's senses",
      'hook style',
      'Book on WhatsApp',
    ]) {
      expect(prompt).not.toContain(gone);
    }
  });
});

// docs/specs/posts/short-captions, amended 2026-11-12: two kinds of question,
// answered plainly; the offer line first; story texts of ten words.
describe('two kinds of question', () => {
  const prompts = [
    ['plan', planPrompt(false, true)],
    ['plan with an offer', planPrompt(true, true)],
    ['rewrite', rewritePrompt(false, true)],
    ['rewrite with an offer', rewritePrompt(true, true)],
  ] as const;
  const offer: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Balinese massage'],
    until: '2026-10-27',
    lastDay: 'Tuesday 27 October',
  };

  it.each(prompts)('the %s prompt describes both kinds and the answer', (_, prompt) => {
    for (const rule of [
      '- sore: asks the guest about their own sore spot, with "your", and opens on it, named as a part of the body in its own word (legs, feet, shoulders, neck, back, arms, hands, head), the one its',
      'for "whole body" or "head", one its treatment\'s description names',
      "one of the essence's moments that fits it, never the same moment in both posts",
      'with a real place of the business when the moment holds none',
      '- ask: the question a tourist would ask or type before booking, in the first person (I, my) and their own words, that this business answers',
      'Never a question about how the guest feels, and never one that names only a mood',
      'The second is the answer: it says what the massage does for the guest, plainly',
      'nothing else in the caption is a question',
      'a person does the acting: "we", the therapist or "you"; never the pressure, the strokes, the massage, the oil or the towels',
      'The result is physical and soon',
      "one sentence of the answer says a therapist comes to the guest's own hotel room, apartment or villa",
      'It stands alone in its paragraph, on every post.',
      'Each sentence holds something a guest could check',
      'Never "Imagine…"',
      'unwind, indulge, pamper, oasis, escape, melt away, soothe',
      'at most 10 words and 60 characters, emoji included',
      "names the post's sore spot or moment in a few words and what the business does about it",
    ]) {
      expect(prompt).toContain(rule);
    }
  });

  it.each(prompts)(
    'the %s prompt drops the question-first order and its old story text',
    (_, prompt) => {
      for (const gone of [
        'its offer line comes right after it',
        'as its second paragraph',
        'a reason to message now',
        'Mount Batur',
        'We come to you',
      ]) {
        expect(prompt).not.toContain(gone);
      }
    },
  );

  it('the plan reads the part of the body from the set-up, the rewrite from the image prompt', () => {
    expect(planPrompt()).toContain('head), the one its set-up gives');
    expect(rewritePrompt()).toContain('head), the one its image prompt shows');
  });

  it('the plan reads the kinds under "### Questions", the rewrite from each post', () => {
    expect(planPrompt()).toContain(
      'The questions: code gives each post its kind of question, in order, under "### Questions": post 1 takes question 1, and so on.',
    );
    expect(rewritePrompt()).toContain(
      'The questions: each post\'s "question" names its kind; a post without one keeps the kind of question it has.',
    );
  });

  it('lists the kinds after the set-ups, before the offer', () => {
    const setups = dealSetups(svargaProfile(), offer, seededRandom('t'));
    const text = planUserText(postsModelInput(svargaProfile()), [], offer, setups);
    const kinds = setups.map((s, i) => `${i + 1}. ${s.question}`).join('\n');
    expect(text).toContain(`### Questions\n${kinds}`);
    expect(text.indexOf('### Questions')).toBeGreaterThan(text.indexOf('### Image set-ups'));
    expect(text.indexOf('### Special offer')).toBeGreaterThan(text.indexOf('### Questions'));
  });

  it('gives a rewrite each post its kind, and none to a post without one', () => {
    const [setup] = dealSetups(svargaProfile(), undefined, seededRandom('t'));
    const { question: _, ...kindless } = setup;
    const text = rewriteUserText(postsModelInput(svargaProfile()), [
      post({ id: 'a', setup: { ...setup, question: 'ask' } }),
      post({ id: 'b', setup: { ...kindless, hook: 'place' } }),
      post({ id: 'c' }),
    ]);
    const posts = JSON.parse(text.split('### Posts\n')[1]);
    expect(posts[0].question).toBe('ask');
    expect('question' in posts[1]).toBe(false);
    expect('question' in posts[2]).toBe(false);
  });
});

// Every other business keeps posts-18's words byte for byte
// (docs/specs/posts/reasons-to-book, "What doesn't change"): the hash of each
// prompt, taken before the reasons prompt was added.
describe('posts-18, pinned', () => {
  const PINNED: Record<string, string> = {
    'plan:false:false': '73975291',
    'plan:false:true': '5e1296e3',
    'plan:true:false': '68eeed14',
    'plan:true:true': '620c92ca',
    'rewrite:false:false': '84e28fe9',
    'rewrite:false:true': '5a8b066f',
    'rewrite:true:false': '7bbf67c7',
    'rewrite:true:true': '5db2c099',
    'newTexts:false:false': '28054439',
    'newTexts:false:true': 'ddaff6bf',
    'newTexts:true:false': 'c772a437',
    'newTexts:true:true': '45573b49',
  };
  const PROMPTS = { plan: planPrompt, rewrite: rewritePrompt, newTexts: newTextsPrompt };

  it('each of the 12 prompts is as it was', () => {
    const now: Record<string, string> = {};
    for (const [name, prompt] of Object.entries(PROMPTS)) {
      for (const offer of [false, true]) {
        for (const spa of [false, true])
          now[`${name}:${offer}:${spa}`] = hashText(prompt(offer, spa));
      }
    }
    expect(now).toEqual(PINNED);
  });
});
