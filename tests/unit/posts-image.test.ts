import { describe, expect, test, vi } from 'vitest';
import { IMAGE_ERROR_STATUS, imageBodySchema, imageResponseSchema } from '@/lib/posts/image';
import { imagesOn } from '@/lib/posts/image-access';
import {
  cleanHint,
  cleanLight,
  IMAGE_PROMPT_VERSION,
  imagePrompt,
  imageStyle,
  normalBodies,
  professional,
} from '@/lib/posts/image-prompt';
import { poseLine, type Setup } from '@/lib/posts/setup';
import images10 from '../fixtures/image-prompt/images-10.json';

// The two sentences after every pose (docs/specs/posts/normal-bodies), for
// one therapist (or no set-up) or two.
const TWO = (therapists: 1 | 2 = 1) => `${normalBodies(therapists)} ${professional(therapists)}`;

describe('the image request', () => {
  test('a prompt of 80 words is taken', () => {
    const prompt = Array.from({ length: 80 }, () => 'word').join(' ');
    expect(
      imageBodySchema.safeParse({ postId: 'p', imagePrompt: prompt, scene: 'detail' }).success,
    ).toBe(true);
  });

  test('a prompt over 80 words is refused', () => {
    const long = Array.from({ length: 81 }, () => 'word').join(' ');
    expect(
      imageBodySchema.safeParse({ postId: 'p', imagePrompt: long, scene: 'detail' }).success,
    ).toBe(false);
  });

  test('an unknown scene is refused', () => {
    expect(
      imageBodySchema.safeParse({ postId: 'p', imagePrompt: 'Oil at dusk', scene: 'room' }).success,
    ).toBe(false);
  });

  test('an empty prompt is refused', () => {
    expect(
      imageBodySchema.safeParse({ postId: 'p', imagePrompt: '', scene: 'detail' }).success,
    ).toBe(false);
  });

  test('a response holds base64 story and post', () => {
    const ok = {
      postId: 'p',
      story: 'AAEC',
      post: 'AAEC',
      model: 'm',
      promptVersion: 'images-1',
      ms: 10,
    };
    expect(imageResponseSchema.safeParse(ok).success).toBe(true);
    expect(imageResponseSchema.safeParse({ ...ok, story: 'not base64!' }).success).toBe(false);
  });

  test('error statuses', () => {
    expect(IMAGE_ERROR_STATUS).toEqual({
      invalid_request: 400,
      images_off: 403,
      images_paused: 503,
      image_blocked: 502,
      image_timeout: 504,
      image_failed: 502,
    });
  });
});

describe('who can make images', () => {
  test('every owner, with the key', () => {
    expect(imagesOn({ GOOGLE_IMAGE_API_KEY: 'k' })).toBe(true);
  });

  test('off for everyone without a key, logged once', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(imagesOn({})).toBe(false);
    expect(imagesOn({})).toBe(false);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toContain('GOOGLE_IMAGE_API_KEY');
    error.mockRestore();
  });
});

describe('the image prompt', () => {
  test('the prompt ends with the style line and asks for a centred subject', () => {
    const p = imagePrompt('  Warm oil on shoulders in the late afternoon. ');
    expect(p.startsWith('Warm oil on shoulders in the late afternoon. ')).toBe(true);
    expect(p).toContain(
      'Keep the subject in the middle of the frame, with calm space above and below it.',
    );
    expect(p).toMatch(/no text, letters, labels, logos or watermarks/i);
    expect(IMAGE_PROMPT_VERSION).toBe('images-15');
  });

  test('the two sentences, word for word, for two therapists', () => {
    expect(normalBodies(2)).toBe(
      'Every person has a normal human body in a natural, comfortable position: one head, two arms and two legs, each joined to their own body; each arm and leg can be followed from the body to its hand or foot; knees and elbows bend only the natural way. No body lies across, over or under another: the therapists work with their hands, the only contact.',
    );
    expect(professional(2)).toBe(
      'It is clearly a professional massage: each therapist works with a trained technique and calm focus.',
    );
  });

  // Amended 2026-11-23, at the maintainer's request: one therapist is never
  // "the therapists".
  test('the two sentences, word for word, for one therapist', () => {
    expect(normalBodies(1)).toBe(
      'Every person has a normal human body in a natural, comfortable position: one head, two arms and two legs, each joined to their own body; each arm and leg can be followed from the body to its hand or foot; knees and elbows bend only the natural way. No body lies across, over or under another: the therapist works with her hands, the only contact.',
    );
    expect(professional(1)).toBe(
      'It is clearly a professional massage: the therapist works with a trained technique and calm focus.',
    );
  });

  test('a one-therapist image never says "the therapists" or "each therapist"', () => {
    const one: Setup = {
      treatment: 'Aroma Massage',
      look: 'plain',
      guests: 'woman',
      therapists: 1,
      bodyPart: 'back',
      scene: 'treatment',
      locals: 'Vietnamese',
    };
    for (const p of [imagePrompt('Oil on a back.', undefined, one), imagePrompt('A room.')]) {
      expect(p).toContain('the therapist works with her hands, the only contact.');
      expect(p).not.toMatch(/the therapists work|each therapist works/);
    }
  });

  test('a two-therapist image says "the therapists"', () => {
    const four: Setup = {
      treatment: 'Four-Hands Massage',
      look: 'fourHands',
      guests: 'man',
      therapists: 2,
      bodyPart: 'back',
      scene: 'guest',
      locals: 'Balinese',
    };
    const p = imagePrompt('Oil on a back.', undefined, four);
    expect(p).toContain('the therapists work with their hands, the only contact.');
    expect(p).toContain('each therapist works with a trained technique');
  });
});

describe("the owner's hint", () => {
  test('a hint goes before the style line', () => {
    expect(imagePrompt('A room in the late afternoon.', 'more green')).toBe(
      `A room in the late afternoon. The owner asks: more green. ${TWO()} ${imageStyle()}`,
    );
    expect(imagePrompt('A room in the late afternoon.')).toBe(
      `A room in the late afternoon. ${TWO()} ${imageStyle()}`,
    );
  });

  test('a hint is cleaned', () => {
    expect(cleanHint('  more\ngreen. ')).toBe('more green');
    expect(cleanHint(' a sunset\r\n balcony ')).toBe('a sunset balcony');
    expect(cleanHint('  ')).toBeUndefined();
    expect(cleanHint(undefined)).toBeUndefined();
  });

  test('a hint of 60 characters is taken, 61 is refused', () => {
    const body = { postId: 'p', imagePrompt: 'A room', scene: 'detail' };
    expect(imageBodySchema.safeParse({ ...body, hint: 'a'.repeat(60) }).success).toBe(true);
    expect(imageBodySchema.safeParse({ ...body, hint: 'a'.repeat(61) }).success).toBe(false);
  });
});

// The image prompts of Sen's and Svarga's posts-5 plans, as saved on the
// phones (tests/fixtures/sites/{sen,svarga}/posts.json and posts-offer.json
// before posts-6).
const POSTS_5_PROMPTS = [
  "A tall 9:16 photo showing a man lying relaxed on a massage bed in a hotel room. A female therapist's hands work with warm golden oil on his back. Low, soft and warm lighting, clean and tidy room, still air, no text.",
  "A tall 9:16 photo from the side showing a female therapist working on a man's arm on a massage bed. Warm golden oil is visible. Soft low lighting, clean boutique hotel room, still air, no text.",
  'A tall 9:16 photo showing a man sitting back in a reclining chair in a hotel room, with a female therapist seated at his feet. Soft warm lighting, clean linens, still air, no text.',
  "A tall 9:16 photo from above showing a woman lying on a massage bed. A female therapist's hands work on her shoulders and neck with warm golden oil. Low warm lighting, tidy room, still air, no text.",
  "A tall 9:16 close-up photo showing two female therapists working side by side on a guest's legs in a hotel room. Soft warm light, clean linens, still air, no text.",
  'A tall 9:16 photo showing a woman on a massage bed in a hotel room with a female therapist working on her arm using warm golden oil. Soft warm light, tidy room, still air, no text.',
  "A tall 9:16 photo of a female therapist's hands working with warm golden oil on a woman's back on a massage bed in a villa room, from the side. Soft warm lamp light, clean white linens, still air, no text.",
  'A tall 9:16 photo of a man sitting back in a reclining chair with feet resting on a towel, a female therapist seated at his feet, in a hotel room. Warm low light, clean interior, still air, no text.',
  "A tall 9:16 photo of a female therapist's hands working with warm golden oil on a man's arm on a massage bed, from the side. Soft lamp light, clean room, still air, no text.",
  "A tall 9:16 photo from above of a woman relaxed on a massage bed, a female therapist's hands spreading scrub, a bowl nearby. Warm lighting, clean white linens, still air, no text.",
  'A tall 9:16 photo of a man on a massage bed with two female therapists working in step, one on each side, focusing on the legs, in a villa room. Warm lamp light, clean linens, still air, no text.',
  "A tall 9:16 photo from above of a woman relaxed on a massage bed with warm golden oil, a female therapist's hands working on the shoulders and neck. Warm lighting, clean room, still air, no text.",
  // posts-offer.json, before posts-6.
  "A photo of a woman lying relaxed on a massage bed in a hotel room in Da Nang. A female therapist's hands are working on her legs, using warm golden oil. Low soft warm lighting, clean white linens, still air. No text.",
  'A photo of a man lying relaxed on a floor mattress in a hotel room in Da Nang, wearing loose cotton clothes. A female therapist is stretching his leg using palm pressure. Low soft warm lighting, tidy room, still air. No text.',
  'A photo of a man sitting relaxed in a reclining chair in a hotel room in Da Nang, with his feet resting on a clean towel. A female therapist is seated at his feet performing reflexology. Low soft warm lighting, tidy room. No text.',
  "A photo of a man lying relaxed on a massage bed in a hotel room in Da Nang. A female therapist's hands are working on his back using warm golden oil. Low soft warm lighting, clean linens, still air. No text.",
  "A photo from above of a woman lying relaxed on a massage bed in a hotel room in Da Nang. A female therapist's hands are working on her shoulders and neck with warm golden oil. Low soft warm lighting, tidy room. No text.",
  'A photo of a man and a woman lying relaxed on two massage beds side by side in a hotel room in Da Nang. Two female therapists are working on their arms and hands. Low soft warm lighting, clean linens, still air. No text.',
  "A woman relaxing on a massage bed in a warm, low-lit hotel room in Canggu. A therapist's hands work gently on her shoulders and neck using warm golden oil. Clean white linens, soft lamplight, tropical ambiance. Vertical 9:16 ratio.",
  'A man resting on a massage bed in a warmly lit villa room. Two female therapists work in step, one on each side, focusing on his legs. Soft ambient light, neat linens, serene atmosphere. Vertical 9:16 ratio.',
  "A close view of a female therapist's hands working on a woman's back with warm golden oil on a massage bed. Low soft light, clean room, peaceful mood. Vertical 9:16 ratio.",
  'A woman on a massage bed in a clean, warm villa room receiving a Balinese lulur scrub. A bowl of scrub is nearby, and a female therapist spreads it gently on her arm. Low soft lighting, tidy linens. Vertical 9:16 ratio.',
  'A man sitting back in a reclining chair with his feet on a towel in a warm, dimly lit room. A female therapist is seated at his feet performing reflexology. Soft lamp light, homely feel. Vertical 9:16 ratio.',
  "A man resting on a massage bed in a warm villa room. A female therapist's hands work deeply on his back. Low soft lighting, clean room, peaceful ambiance. Vertical 9:16 ratio.",
];

describe('light and weather in the post prompt', () => {
  // Words of the other light, and of dark or harsh light, are swapped by the
  // set-up's light (docs/specs/posts/day-and-night-images); grey skies, mist,
  // rain and damp stay out (decision 0004's bake-off).
  test.each([
    ['Bright sunlight on the towels', 'Soft light on the towels'],
    ['A bright villa room', 'A warm villa room'],
    ['A brightly lit room', 'A warmly lit room'],
    ['Sunlight on the bed', 'Soft light on the bed'],
    ['Daylight through the window', 'Soft light through the window'],
    ['The sun on the terrace', 'The soft light on the terrace'],
    ['Sunbeams across the bed', 'Soft light across the bed'],
    ['A sunset balcony', 'A late afternoon balcony'],
    ['Golden hour sunlight flooding the room', 'Late afternoon soft light flooding the room'],
    ['low warm golden sun', 'gentle warm golden soft light'],
    ['A sunlit, sunny room', 'A softly lit, soft room'],
    ['A golden-hour glow', 'A late afternoon glow'],
    ['A villa at dusk', 'A villa in the late afternoon'],
    ['A balcony at night', 'A balcony in the late afternoon'],
    ['Evening on the terrace', 'Late afternoon on the terrace'],
    ['A villa in the morning', 'A villa in the late afternoon'],
    ['Midday on the terrace', 'Late afternoon on the terrace'],
    ['A warm, low-lit hotel room', 'A warm, softly lit hotel room'],
    ['A dimly lit room', 'A softly lit room'],
    ['A dimly-lit room', 'A softly lit room'],
    ['A dim, darkened room', 'A soft, soft room'],
    ['Low, soft and warm lighting', 'Gentle, soft and warm lighting'],
    ['Soft low lighting', 'Soft gentle lighting'],
    ['Low warm lamp light', 'Gentle warm lamp light'],
    ['Low-light interior', 'Soft light interior'],
    ['an overcast sky over a misty, wet terrace', 'a soft blue sky over a quiet, clean terrace'],
  ])('day: %s → %s', (input, output) => {
    expect(cleanLight(input, 'day')).toBe(output);
  });

  test.each([
    [
      'Golden hour light streams through a sunlit window',
      'Evening light streams through a lamp-lit window',
    ],
    ['Bright sunlight on the towels', 'Lamplight on the towels'],
    ['A bright villa room', 'A warm villa room'],
    ['A brightly lit room', 'A warmly lit room'],
    ['Sunbeams across the bed', 'Lamplight across the bed'],
    ['Daylight and sunshine', 'Lamplight and lamplight'],
    ['A sunny balcony', 'A warm balcony'],
    ['A villa in the afternoon', 'A villa in the evening'],
    ['Late afternoon on the terrace', 'Evening on the terrace'],
    ['A villa in the morning', 'A villa in the evening'],
    ['Midday on the terrace', 'Evening on the terrace'],
    ['A sunrise view', 'A evening view'],
    ['A warm, low-lit hotel room', 'A warm, warmly lit hotel room'],
    ['A dimly lit room', 'A warmly lit room'],
    ['A dim room', 'A warm room'],
    ['Low, soft and warm lighting', 'Glowing, soft and warm lighting'],
    ['Soft low candlelight', 'Soft glowing candlelight'],
    ['Low-light interior', 'Warm light interior'],
    ['an overcast sky', 'a deep blue sky'],
  ])('night: %s → %s', (input, output) => {
    expect(cleanLight(input, 'night')).toBe(output);
  });

  test.each([
    'A sunflower on a table',
    'Sunday',
    'A sun lounger by the pool',
    'A sun deck',
    'Smooth dark stones along the back',
    'Golden oil in clear glass, never a small dark bottle',
    'A low table beside the bed',
  ])('%s stays as written, day and night', (text) => {
    expect(cleanLight(text, 'day')).toBe(text);
    expect(cleanLight(text, 'night')).toBe(text);
  });

  test.each(['Late afternoon on the balcony'])('%s stays as written by day', (text) => {
    expect(cleanLight(text, 'day')).toBe(text);
  });

  test('a balcony at night stays as written by night', () => {
    expect(cleanLight('A balcony at night', 'night')).toBe('A balcony at night');
  });

  test('the light is day when none is given', () => {
    expect(cleanLight('A villa at dusk')).toBe('A villa in the late afternoon');
  });

  // "New image" on a post saved with posts-5 (no light: a day) must not stay
  // dim, nor turn sunny.
  test.each(POSTS_5_PROMPTS)('a posts-5 prompt, as a day, loses its low light: %s', (prompt) => {
    const out = cleanLight(prompt, 'day');
    expect(out).not.toMatch(/\blow\b[^.]*\blight/i);
    expect(out).not.toMatch(/\blow[- ]lit\b/i);
    expect(out).not.toMatch(/\b(?:dim|dimly|dusk)\b/i);
    expect(out).not.toMatch(/\bsun\b/i);
  });

  test('grey skies, mist, rain and damp are dropped', () => {
    const p = cleanLight('A balcony under an overcast grey sky, misty garden, rain on damp stone.');
    expect(p).not.toMatch(/overcast|grey sky|mist|rain|damp/i);
  });

  test('words that only contain a light word are kept', () => {
    expect(
      imagePrompt('A sunflower on a brainstorming table').startsWith(
        'A sunflower on a brainstorming table ',
      ),
    ).toBe(true);
  });

  test('the style line repeats the image rules as a safety net', () => {
    const p = imagePrompt('x');
    for (const rule of [
      "The massage is under way in the frame, with the therapist's hands.",
      'A guest looks relaxed and alive, never lying still as if asleep.',
      'Beds and linens are neatly made; nothing is messy.',
      'The room is warm and homely, never clinical or hospital-like.',
      'Curtains are open and hang still; there is no wind.',
      'Massage oil is golden oil in clear glass, never a small dark bottle.',
    ]) {
      expect(p).toContain(rule);
    }
  });

  test('the style line says the light wins over the scene', () => {
    expect(imagePrompt('x')).toContain(
      'Whatever the scene says, it is late afternoon: the lamps lit inside are the main light, the garden outside in soft shade.',
    );
  });
});

describe('day, night and the place', () => {
  const setup: Setup = {
    look: 'plain',
    guests: 'woman',
    therapists: 1,
    bodyPart: 'back',
    scene: 'place',
    locals: 'Vietnamese',
  };

  test('a day image: lamps the main light, the garden in soft shade, never bright', () => {
    const style = imageStyle('Vietnamese', 'day');
    expect(style).toContain(
      'Late afternoon: the lamps lit inside are the main light, and the garden outside, seen through open doors or a wide window, is in soft shade, with no sunlight on it.',
    );
    expect(style).toContain(
      'Warm and calm, never bright: never sunbeams across the room, a sunlit garden, harsh sun or blown-out windows, never a grey sky, mist or rain.',
    );
    expect(style).toContain(
      'Whatever the scene says, it is late afternoon: the lamps lit inside are the main light, the garden outside in soft shade.',
    );
    expect(style).toContain(
      'open onto a garden of areca palms, bamboo, banana leaves and coconut palms, in soft shade;',
    );
    expect(style).not.toMatch(/golden hour|evening|daylight/i);
  });

  test('a night image: lamps, candles, lanterns, never dark', () => {
    const style = imageStyle('Balinese', 'night');
    expect(style).toContain(
      'Evening: lamps and candles give the room a warm, golden glow, and the garden outside is lit by lanterns under a deep blue sky.',
    );
    expect(style).toContain('Warm and inviting, never dark, dim or gloomy');
    expect(style).toContain(
      'Whatever the scene says, it is evening: lamps and candles lit, the garden lit by lanterns under a deep blue sky.',
    );
    expect(style).toContain('lit by lanterns at night;');
    expect(style).not.toMatch(/late afternoon|daylight/i);
  });

  test('day and night share the mood, never the old dim one', () => {
    for (const light of ['day', 'night'] as const) {
      const style = imageStyle('Vietnamese', light);
      expect(style).toContain(
        'A warm, happy holiday mood: calm and restful, a treat the guest has earned.',
      );
      expect(style).not.toMatch(/\bdusk\b|dim and intimate|introspection|golden hour/i);
    }
  });

  test('a night set-up swaps its prompt and gets the night line', () => {
    const p = imagePrompt('A sunlit room.', undefined, { ...setup, light: 'night' });
    expect(p).toContain('A lamp-lit room.');
    expect(p.endsWith(imageStyle('Vietnamese', 'night'))).toBe(true);
  });

  test('an old post is a day: no light in its set-up, or no set-up', () => {
    expect(imagePrompt('A warm, low-lit room at dusk.', undefined, setup)).toContain(
      'A warm, softly lit room in the late afternoon.',
    );
    expect(
      imagePrompt('A warm, low-lit room at dusk.', undefined, setup).endsWith(
        imageStyle('Vietnamese', 'day'),
      ),
    ).toBe(true);
    expect(imagePrompt('A room.').endsWith(imageStyle(undefined, 'day'))).toBe(true);
  });

  test("Sen's room: Vietnamese, palms and bamboo, a lotus, never frangipani", () => {
    const style = imageStyle('Vietnamese');
    expect(style).toContain('a Vietnamese boutique hotel room or villa');
    expect(style).toContain('areca palms, bamboo, banana leaves and coconut palms');
    expect(style).toContain('a pink lotus floating in a bowl of water');
    expect(style).not.toMatch(/frangipani/i);
  });

  test("Svarga's room: Balinese villa, frangipani, never a lotus", () => {
    const style = imageStyle('Balinese');
    expect(style).toContain('a Balinese villa room');
    expect(style).toContain('frangipani trees, banana leaves, coconut palms and ferns');
    expect(style).toContain('frangipani flowers on the tray');
    expect(style).not.toMatch(/lotus/i);
  });

  test('no set-up: Southeast Asian row and therapists', () => {
    const p = imagePrompt('A room.');
    expect(p).toBe(`A room. ${TWO()} ${imageStyle()}`);
    expect(p).toContain('tropical greenery: palms, banana leaves and ferns');
    expect(p).toContain('orchids in a small vase');
    expect(p).toContain('Every therapist is a young Southeast Asian woman');
  });

  test('a set-up passes its locals to the style line', () => {
    expect(imagePrompt('A room.', undefined, setup)).toBe(
      `One guest, a woman. One therapist, a young Vietnamese woman. ${poseLine(setup)} ${TWO()} A room. ${imageStyle('Vietnamese')}`,
    );
  });

  test('only plants of the place, a discreet sign of the day', () => {
    const style = imageStyle('Balinese');
    expect(style).toContain('never plants from elsewhere');
    expect(style).toContain(
      "Any object from the guest's day is small, far in the background and out of focus.",
    );
  });
});

describe('the set-up and the therapists', () => {
  const fourHandsMan: Setup = {
    treatment: 'Four-Hands Massage',
    look: 'fourHands',
    guests: 'man',
    therapists: 2,
    bodyPart: 'back',
    scene: 'guest',
    locals: 'Balinese',
  };
  const body = { postId: 'p', imagePrompt: 'A room', scene: 'detail' };

  test('cast line, pose line, the two sentences, then the prompt, the hint, the style', () => {
    expect(imagePrompt('Oil on a back in the late afternoon.', 'more green', fourHandsMan)).toBe(
      `One guest, a man. Two therapists, both young Balinese women. ${poseLine(fourHandsMan)} ${TWO(2)} Oil on a back in the late afternoon. The owner asks: more green. ${imageStyle('Balinese')}`,
    );
  });

  test('the hint comes after the pose', () => {
    const p = imagePrompt('Oil on a back.', 'show her arm', fourHandsMan);
    const pose = p.indexOf(poseLine(fourHandsMan));
    expect(pose).toBeGreaterThan(-1);
    expect(p.indexOf('The owner asks: show her arm.')).toBeGreaterThan(pose);
  });

  test('without a set-up: no cast line, therapists read as Southeast Asian', () => {
    const p = imagePrompt('A room in the late afternoon.');
    expect(p).toBe(`A room in the late afternoon. ${TWO()} ${imageStyle()}`);
    expect(p).toContain('Every therapist is a young Southeast Asian woman');
  });

  test("the style line holds the spec's therapist sentence", () => {
    expect(imageStyle('Balinese')).toContain(
      'Every therapist is a young local woman with warm, golden-tan skin, as women from here have: smooth, healthy and glowing, yet real, with natural texture; never pale or white, never dark. Her hands and arms are perfectly formed and look healthy: five slender fingers on each hand, clean short nails, natural joints and wrists, no extra or missing fingers, hands or arms. Her face is turned away, lowered or out of frame.',
    );
  });

  test('never a full face, therapist or guest', () => {
    expect(imageStyle('Balinese')).toContain(
      "Every guest's face is turned away, resting in the face cradle, covered or out of frame: never a full face.",
    );
  });

  test('the body accepts a set-up and accepts none', () => {
    expect(imageBodySchema.safeParse({ ...body, setup: fourHandsMan }).success).toBe(true);
    expect(imageBodySchema.safeParse(body).success).toBe(true);
  });

  test('the body refuses a set-up with three therapists', () => {
    expect(
      imageBodySchema.safeParse({ ...body, setup: { ...fourHandsMan, therapists: 3 } }).success,
    ).toBe(false);
  });
});

// docs/specs/posts/therapists-look, "Every image made from now on".
describe("the therapists' look", () => {
  const look = 'a white tunic, white trousers, dark hair in a neat low bun';
  const setup: Setup = {
    treatment: 'Aroma Massage',
    look: 'plain',
    guests: 'man',
    therapists: 1,
    bodyPart: 'back',
    scene: 'treatment',
    locals: 'Vietnamese',
    light: 'day',
  };
  const last = `Every therapist's look, whatever the scene says: ${look}.`;

  // images-10's prompts, pinned before docs/specs/posts/normal-bodies: with
  // the pose and the two sentences taken out, nothing else changed.
  test.each(images10.cases)('images-10 with the new lines taken out, word for word: $name', (c) => {
    const setup = c.setup as Setup | undefined;
    const added = setup ? `${poseLine(setup)} ${TWO(setup.therapists)} ` : `${TWO()} `;
    const p = imagePrompt(c.postPrompt, c.hint, setup, c.staffLook);
    expect(p).toContain(added);
    expect(p.replace(added, '')).toBe(c.imagePrompt);
  });

  test('without a set-up, the two sentences open the style line, before the look', () => {
    const p = imagePrompt('Oil on a back.', undefined, undefined, look);
    expect(p.startsWith(`Oil on a back. ${TWO()} `)).toBe(true);
    expect(p.indexOf(last)).toBeGreaterThan(p.indexOf(professional(1)));
  });

  test('the cast line gives the look first, and the last rules again', () => {
    const p = imagePrompt('Oil on a back.', undefined, setup, look);
    expect(
      p.startsWith(
        `One guest, a man. One therapist, a young Vietnamese woman. Her look: ${look}. `,
      ),
    ).toBe(true);
    const face = p.indexOf('Her face is turned away, lowered or out of frame. ');
    const rule = p.indexOf(last);
    expect(face).toBeGreaterThan(-1);
    expect(rule).toBeGreaterThan(face);
    expect(p.indexOf("Every guest's face")).toBeGreaterThan(rule);
  });

  test('the style line holds the look only when one is given', () => {
    expect(imageStyle('Vietnamese', 'day', look)).toContain(last);
    expect(imageStyle('Vietnamese', 'day')).not.toContain("Every therapist's look");
  });

  test('a post with no set-up gets the look in the last rules only', () => {
    const p = imagePrompt('Oil on a back.', undefined, undefined, look);
    expect(p).not.toContain('Her look:');
    expect(p).toContain(last);
  });

  test('the request takes a look of 300 characters, not 301 nor an empty one', () => {
    const base = { postId: 'p', imagePrompt: 'Oil on a back', scene: 'detail' };
    const take = (staffLook: string) => imageBodySchema.safeParse({ ...base, staffLook }).success;
    expect(take('a'.repeat(300))).toBe(true);
    expect(take('a'.repeat(301))).toBe(false);
    expect(take('')).toBe(false);
  });
});

// docs/specs/posts/christmas-offer, "What the images show": code's touch, by
// where the business is, and no Christmas from the plan's image prompt.
describe('the Christmas touch', () => {
  const setup: Setup = {
    look: 'plain',
    guests: 'woman',
    therapists: 1,
    bodyPart: 'back',
    scene: 'place',
    locals: 'Vietnamese',
    light: 'day',
  };
  const christmas = (locals: Setup['locals']): Setup => ({
    ...setup,
    locals,
    occasion: 'christmas',
  });
  const back = 'A therapist works on the back.';

  test('at Sen, the globe holds a conical hat', () => {
    const p = imagePrompt(back, undefined, christmas('Vietnamese'));
    expect(p).toContain(
      'A discreet touch of Christmas on a small table or tray beside the guest, at the height of the bed or mattress: a few red and gold Christmas baubles and a small snow globe with snow and shining glitter inside, holding a tiny Vietnamese conical hat. They are small, yet sharp enough to see; never in front of the massage, never covering a guest or a therapist. No other Christmas decoration.',
    );
  });

  test.each(['Balinese', 'Indonesian'] as const)('%s: a Balinese temple gate', (locals) => {
    expect(imagePrompt(back, undefined, christmas(locals))).toContain(
      'holding a tiny Balinese temple gate.',
    );
  });

  test('anywhere else, the globe holds nothing named', () => {
    const p = imagePrompt(back, undefined, christmas('Southeast Asian'));
    expect(p).toContain('shining glitter inside. They are small');
    expect(p).not.toContain('holding');
  });

  // Amended 2026-12-09, the maintainer: "make the images balanced, the xmas
  // attributes should not be in the center", with "golden number ratio on
  // the main images items".
  test('balanced on the golden ratio, the touch off the centre and in the post crop', () => {
    const p = imagePrompt(back, undefined, christmas('Vietnamese'));
    expect(p).toContain(
      "Balanced on the golden ratio: the massage, where the therapist's hands work, sits on one golden-section line, a little more than a third in from one side of the frame; the Christmas touch sits toward the other side, near the other golden-section line, level with the massage. Neither is in the centre of the frame, and the touch is never at the bottom edge or at the top.",
    );
    // The post is the story's centred 4:5 crop: mid-height keeps both in it.
    expect(p).toContain(
      'Keep the subject at mid-height in the frame, with calm space above and below it.',
    );
    // The balance comes right after the touch it places.
    expect(p.indexOf('Balanced on the golden ratio')).toBeGreaterThan(
      p.indexOf('No other Christmas decoration.'),
    );
    expect(p).not.toContain('Keep the subject in the middle of the frame');
  });

  test('no occasion, no touch', () => {
    expect(imagePrompt(back, undefined, setup)).not.toMatch(/christmas|snow globe|golden ratio/i);
    expect(imagePrompt(back, undefined, setup)).toContain(
      'Keep the subject in the middle of the frame, with calm space above and below it.',
    );
  });

  test("the plan's Christmas sentences go; code's cast and pose lines stay", () => {
    const p = imagePrompt(
      `${back} A Christmas tree glows behind her.`,
      undefined,
      christmas('Vietnamese'),
    );
    expect(p).not.toContain('Christmas tree');
    expect(p).toContain(back);
    expect(p).toContain(poseLine(christmas('Vietnamese')));
  });
});
