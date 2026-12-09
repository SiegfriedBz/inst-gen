import { OCCASION_INFO, type Occasion, withoutOccasionThings } from './occasions';
import { castLine, type Light, type Locals, poseLine, type Setup } from './setup';

// What the image model reads: code's cast line from the post's set-up
// (docs/specs/posts/varied-images), the post's image prompt, then a style
// line from decision 0004's bake-off, plus one rule so the 4:5 post crop
// keeps the subject (docs/specs/posts/generate-images, "The model step"); the
// style line follows the set-up's day or night and the place's own room
// (docs/specs/posts/day-and-night-images); the therapists' look goes with the
// cast and again in the last rules (docs/specs/posts/therapists-look); code's
// pose and two sentences on normal bodies and a professional massage follow
// the cast (docs/specs/posts/normal-bodies); a Christmas offer's touch after
// the flower, and no Christmas thing from the post's own prompt
// (docs/specs/posts/christmas-offer); images-14 puts the touch beside the
// guest, level with the massage, so the post's centred 4:5 crop keeps it,
// and images-15 balances the two on the golden ratio, neither in the centre
// (amended twice on 2026-12-09). The image model still leaves the touch low
// most of the time, so the post of such an image is cut lower
// (lib/posts/image-crop.ts). Bump the version with every change.

export const IMAGE_PROMPT_VERSION = 'images-15';

// The wording of the 2026-11-23 test (docs/specs/posts/normal-bodies), the
// therapists counted as the cast counts them (amended 2026-11-23): one, or a
// post with no set-up, is "the therapist".
export function normalBodies(therapists: 1 | 2 = 1): string {
  const hands =
    therapists === 2
      ? 'the therapists work with their hands'
      : 'the therapist works with her hands';
  return `Every person has a normal human body in a natural, comfortable position: one head, two arms and two legs, each joined to their own body; each arm and leg can be followed from the body to its hand or foot; knees and elbows bend only the natural way. No body lies across, over or under another: ${hands}, the only contact.`;
}

export function professional(therapists: 1 | 2 = 1): string {
  return `It is clearly a professional massage: ${therapists === 2 ? 'each therapist works' : 'the therapist works'} with a trained technique and calm focus.`;
}

// The room a tourist pictures for their stay, the green plants of the place
// seen through its doors, and the place's flower, by the therapists' origin.
export const PLACES: Record<Locals, { room: string; view: string; flower: string }> = {
  Balinese: {
    room: 'a Balinese villa room with carved and natural wood, rattan and a thatched alang-alang roof',
    view: 'a tropical garden of frangipani trees, banana leaves, coconut palms and ferns',
    flower: 'frangipani flowers on the tray',
  },
  Indonesian: {
    room: 'an Indonesian villa room with natural wood and rattan',
    view: 'a tropical garden of banana leaves, palms and ferns',
    flower: 'frangipani flowers on the tray',
  },
  Vietnamese: {
    room: 'a Vietnamese boutique hotel room or villa with warm wood, rattan and bamboo',
    view: 'a garden of areca palms, bamboo, banana leaves and coconut palms',
    flower: 'a pink lotus floating in a bowl of water',
  },
  'Southeast Asian': {
    room: 'a tropical boutique hotel room or villa with warm wood and rattan',
    view: 'tropical greenery: palms, banana leaves and ferns',
    flower: 'orchids in a small vase',
  },
};

// What a Christmas snow globe holds: a thing of the business's country, by
// where its therapists are from; nothing named where code doesn't know it
// (docs/specs/posts/christmas-offer, "What the images show").
const GLOBE: Record<Locals, string | null> = {
  Vietnamese: 'a tiny Vietnamese conical hat',
  Balinese: 'a tiny Balinese temple gate',
  Indonesian: 'a tiny Balinese temple gate',
  'Southeast Asian': null,
};

// Each special time's touch, in code's words.
const TOUCHES: Record<Occasion, (locals?: Locals) => string> = {
  christmas: (locals) => {
    const thing = GLOBE[locals ?? 'Southeast Asian'];
    return (
      'A discreet touch of Christmas on a small table or tray beside the guest, at the height of the bed or mattress: ' +
      `a few red and gold Christmas baubles and a small snow globe with snow and shining glitter inside${thing ? `, holding ${thing}` : ''}. ` +
      'They are small, yet sharp enough to see; never in front of the massage, never covering a guest or a therapist. ' +
      'No other Christmas decoration. '
    );
  },
};

// Where the two sit in the frame: the massage on one golden-section line, the
// touch toward the other, at the same height, so the image is balanced with
// neither in its centre (docs/specs/posts/christmas-offer, amended
// 2026-12-09). Asked in words: the image model follows it roughly, not to the
// pixel, and often keeps the touch on a tray near the bottom.
function balance(occasion: Occasion): string {
  const touch = `the ${OCCASION_INFO[occasion].name} touch`;
  return (
    "Balanced on the golden ratio: the massage, where the therapist's hands work, sits on one golden-section line, a little more than a third in from one side of the frame; " +
    `${touch} sits toward the other side, near the other golden-section line, level with the massage. ` +
    'Neither is in the centre of the frame, and the touch is never at the bottom edge or at the top. '
  );
}

// The touch, then where it sits.
export function occasionTouch(occasion: Occasion, locals?: Locals): string {
  return TOUCHES[occasion](locals) + balance(occasion);
}

// The subject stays where the post's 4:5 cut keeps it: in the middle of the
// frame, or, when a special time's touch shares the frame, at mid-height,
// off its centre.
const FRAMING = {
  centred: 'Keep the subject in the middle of the frame, with calm space above and below it. ',
  balanced: 'Keep the subject at mid-height in the frame, with calm space above and below it. ',
};

// Day at the brightness of Svarga's 27 Oct images, never brighter: the lamps
// are the main light and the garden is in shade; night a warm glow, never
// dark (the maintainer, 2026-10-28).
const LIGHTING: Record<Light, { light: string; whatever: string; view: string }> = {
  day: {
    light:
      'Late afternoon: the lamps lit inside are the main light, and the garden outside, seen through open doors or a wide window, is in soft shade, with no sunlight on it. ' +
      'Warm and calm, never bright: never sunbeams across the room, a sunlit garden, harsh sun or blown-out windows, never a grey sky, mist or rain. ',
    whatever:
      'Whatever the scene says, it is late afternoon: the lamps lit inside are the main light, the garden outside in soft shade. ',
    view: 'in soft shade',
  },
  night: {
    light:
      'Evening: lamps and candles give the room a warm, golden glow, and the garden outside is lit by lanterns under a deep blue sky. ' +
      'Warm and inviting, never dark, dim or gloomy, never a grey sky, mist or rain. ',
    whatever:
      'Whatever the scene says, it is evening: lamps and candles lit, the garden lit by lanterns under a deep blue sky. ',
    view: 'lit by lanterns at night',
  },
};

// With the set-up's locals, the cast line names the therapists' origin, so
// the style line says "local"; a post saved before set-ups has none, so the
// style line names them Southeast Asian and takes that row's place.
export function imageStyle(
  locals?: Locals,
  light: Light = 'day',
  staffLook?: string,
  occasion?: Occasion,
): string {
  const who = locals ? 'local' : 'Southeast Asian';
  const place = PLACES[locals ?? 'Southeast Asian'];
  const lighting = LIGHTING[light];
  return (
    'Vertical photograph for an Instagram story, shot on a full-frame camera with a 50mm lens. ' +
    lighting.light +
    'A warm, happy holiday mood: calm and restful, a treat the guest has earned. ' +
    'Realistic skin and textures, natural anatomy. No face is visible or recognisable. ' +
    'The image contains no text, letters, labels, logos or watermarks; bottles and jars are plain. ' +
    (occasion ? FRAMING.balanced : FRAMING.centred) +
    // The maintainer's verdicts on the first images (journal, 2026-10-25),
    // repeated from 2.2's image rules in case a post prompt drifts.
    "The massage is under way in the frame, with the therapist's hands. " +
    'A guest looks relaxed and alive, never lying still as if asleep. ' +
    'Beds and linens are neatly made; nothing is messy. ' +
    'The room is warm and homely, never clinical or hospital-like. ' +
    'Curtains are open and hang still; there is no wind. ' +
    'Massage oil is golden oil in clear glass, never a small dark bottle. ' +
    lighting.whatever +
    `When the room shows, it is ${place.room}, open onto ${place.view}, ${lighting.view}; ` +
    'only green plants that grow here, never plants from elsewhere. ' +
    `When a tray, a table or the room shows, a touch of the place: ${place.flower}; no other kind of flower. ` +
    (occasion ? occasionTouch(occasion, locals) : '') +
    "Any object from the guest's day is small, far in the background and out of focus. " +
    `Every therapist is a young ${who} woman with warm, golden-tan skin, as women from here have: ` +
    'smooth, healthy and glowing, yet real, with natural texture; never pale or white, never dark. ' +
    'Her hands and arms are perfectly formed and look healthy: five slender fingers on each hand, ' +
    'clean short nails, natural joints and wrists, no extra or missing fingers, hands or arms. ' +
    // The maintainer's verdict on images-5: faces showed in profile.
    'Her face is turned away, lowered or out of frame. ' +
    (staffLook ? `Every therapist's look, whatever the scene says: ${staffLook}. ` : '') +
    "Every guest's face is turned away, resting in the face cradle, covered or out of frame: never a full face."
  );
}

// Each image is a day or a night (docs/specs/posts/day-and-night-images), and
// decision 0004 keeps out grey skies, mist, rain and damp. The post plan's
// model doesn't always listen, posts saved with posts-5 say the light is low
// ("Soft low lighting"), and the brand's own light can still slip in, so code
// swaps words of the other light, and of dark or harsh light, before the image
// model reads them: the day column for a day, the night column for a night,
// null where a word is kept. Rows run top to bottom: "bright sunlight" is
// swapped once, phrases go before their words, and the "low" row sees what the
// sun rows wrote. Whole words only; the first letter's case is kept.
const LIGHT: [RegExp, string | null, string | null][] = [
  [/\bbright (?:sunlight|sunshine|sun)\b/gi, 'soft light', 'lamplight'],
  [/\bbrightly lit\b/gi, 'warmly lit', 'warmly lit'],
  [/\bbright\b/gi, 'warm', 'warm'],
  [/\b(?:sunbeams?|sun rays)\b/gi, 'soft light', 'lamplight'],
  [/\b(?:sunset|sunrise)\b/gi, 'late afternoon', 'evening'],
  [/\b(?:sunlight|sunshine)\b/gi, 'soft light', 'lamplight'],
  [
    /\bsun\b(?! (?:loungers?|deck|hat|beds?|terrace|umbrella|shade|cream|screen)\b)/gi,
    'soft light',
    'lamplight',
  ],
  [/\bdaylight\b/gi, 'soft light', 'lamplight'],
  [/\bsunlit\b/gi, 'softly lit', 'lamp-lit'],
  [/\bsunny\b/gi, 'soft', 'warm'],
  [
    /\b(?:in the (?:morning|afternoon)|at golden[- ]hour)\b/gi,
    'in the late afternoon',
    'in the evening',
  ],
  [/\b(?:in the evening|at (?:dusk|night))\b/gi, 'in the late afternoon', null],
  [/\bgolden[- ]hour\b/gi, 'late afternoon', 'evening'],
  [/\b(?:morning|midday|noon|daytime)\b/gi, 'late afternoon', 'evening'],
  [/\b(?:late )?afternoon\b/gi, null, 'evening'],
  [/\b(?:dusk|evening|night)\b/gi, 'late afternoon', null],
  [/\b(?:dimly|low)[- ]lit\b/gi, 'softly lit', 'warmly lit'],
  [/\b(?:dim|darkened)\b/gi, 'soft', 'warm'],
  [/\blow-light\b/gi, 'soft light', 'warm light'],
  [
    /\blow\b(?=(?:,?\s+(?:and\s+)?(?:soft|warm|golden))*,?\s+(?:light|lighting|daylight|lamp ?light|candlelight)\b)/gi,
    'gentle',
    'glowing',
  ],
  [/\ban? (?:overcast |grey |gray )+sky\b/gi, 'a soft blue sky', 'a deep blue sky'],
  [/\b(?:overcast |grey |gray )+sky\b/gi, 'soft blue sky', 'deep blue sky'],
  [/\bovercast\b/gi, 'calm', 'calm'],
  [/\b(?:misty|foggy)\b/gi, 'quiet', 'quiet'],
  [/\b(?:damp|wet)\b/gi, 'clean', 'clean'],
  [/\b(?:rainy|rain|mist|fog)\b/gi, '', ''],
];

function keepCase(found: string, replacement: string): string {
  if (!replacement || found[0] !== found[0].toUpperCase()) return replacement;
  return replacement[0].toUpperCase() + replacement.slice(1);
}

export function cleanLight(text: string, light: Light = 'day'): string {
  let out = text;
  for (const [pattern, day, night] of LIGHT) {
    const replacement = light === 'day' ? day : night;
    if (replacement === null) continue;
    out = out.replace(pattern, (found) => keepCase(found, replacement));
  }
  return out.replace(/ {2,}/g, ' ').replace(/ ([,.;:])/g, '$1');
}

// The owner's hint for a new image, as one line (docs/specs/posts/editor-download,
// "A new image"); nothing when it's empty.
export function cleanHint(raw: string | undefined): string | undefined {
  const hint = raw
    ?.replace(/\s*[\r\n]+\s*/g, ' ')
    .trim()
    .replace(/\.+$/, '');
  return hint || undefined;
}

// The cast line and code's pose come first, so the image model reads the
// facts before the model's prose; the hint comes before the style line, so
// the style's rules, the therapists' look among them, still come last and
// win. A post saved before set-ups has no cast and no pose: the two sentences
// open its style line.
export function imagePrompt(
  postPrompt: string,
  hint?: string,
  setup?: Setup,
  staffLook?: string,
): string {
  const asks = hint ? ` The owner asks: ${hint}.` : '';
  // A set-up saved before lights were dealt, or none, is a day.
  const light = setup?.light ?? 'day';
  const style = imageStyle(setup?.locals, light, staffLook, setup?.occasion);
  const post = withoutOccasionThings(cleanLight(postPrompt.trim(), light), setup?.occasion);
  const therapists = setup?.therapists ?? 1;
  const bodies = `${normalBodies(therapists)} ${professional(therapists)}`;
  if (!setup) return `${post}${asks} ${bodies} ${style}`;
  return `${castLine(setup, staffLook)} ${poseLine(setup)} ${bodies} ${post}${asks} ${style}`;
}
