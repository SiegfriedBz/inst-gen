import { describe, expect, it } from 'vitest';
import type { Profile } from '@/lib/brand/profile';
import { SCENES } from '@/lib/posts/batch';
import type { Offer } from '@/lib/posts/offer';
import {
  BODY_PARTS,
  castLine,
  dealSetups,
  LOOKS,
  localsOf,
  lookOf,
  poseLine,
  QUESTIONS,
  REASONS,
  type Setup,
  seededRandom,
  setupLine,
  setupSchema,
} from '@/lib/posts/setup';
import pinned from '../fixtures/setups/sen-deals.json';
import { senProfile, svargaProfile } from './helpers/brand';

// The image set-ups (docs/specs/posts/varied-images).

const place = (value: string) => ({ value, source: 'https://example.com/' });

function elsewhere(changes: Partial<Profile['location']>, whatsapp: string | null): Profile {
  const profile = svargaProfile();
  return {
    ...profile,
    siteUrl: 'https://example.com/',
    location: { ...profile.location, area: null, serviceArea: null, ...changes },
    contact: { ...profile.contact, whatsapp: whatsapp ? place(whatsapp) : null, phone: null },
  };
}

describe('lookOf', () => {
  it.each([
    ['Four-Hands Massage', 'fourHands'],
    ['4 Hands Massage', 'fourHands'],
    ['Couple Massage', 'couple'],
    ['Thai Massage', 'thai'],
    ['Foot Reflexology', 'foot'],
    ['Hot Stone Therapy', 'stone'],
    ['Head & Scalp Massage', 'head'],
    ['Balinese Facial', 'head'],
    ['Coffee Body Scrub', 'scrub'],
    ['Baby on Board Pregnancy Massage', 'pregnancy'],
    ['Aroma Massage', 'plain'],
    ['Signature Massage', 'plain'],
    ['Mát-xa Thái', 'thai'],
  ])('%s → %s', (name, look) => {
    expect(lookOf(name)).toBe(look);
  });

  it.each([
    'Gift Voucher',
    'Anak Anak Kids Massage',
    'Manicure',
    'Ear Candling',
    'Reiki',
    'Singing Bowl Healing',
    'Yoga Class',
    'Airport Transfer',
  ])('%s is excluded', (name) => {
    expect(lookOf(name)).toBe('excluded');
  });

  it('ignores case and accents', () => {
    expect(lookOf('THAÏ massage')).toBe('thai');
  });
});

describe('localsOf', () => {
  it('Sen is Vietnamese', () => {
    expect(localsOf(senProfile())).toBe('Vietnamese');
  });

  it('Svarga is Balinese', () => {
    expect(localsOf(svargaProfile())).toBe('Balinese');
  });

  it('a Bali town without "Bali" is Balinese', () => {
    expect(localsOf(elsewhere({ town: place('Pererenan') }, '+6281234567890'))).toBe('Balinese');
  });

  it('"bali" only in the host is Balinese', () => {
    const profile = elsewhere({ town: place('Kota') }, '+6281234567890');
    expect(localsOf({ ...profile, siteUrl: 'https://svargabalimassage.com/' })).toBe('Balinese');
  });

  it('elsewhere in Indonesia is Indonesian', () => {
    expect(localsOf(elsewhere({ town: place('Yogyakarta') }, '+6281234567890'))).toBe('Indonesian');
  });

  it('no country is Southeast Asian', () => {
    expect(localsOf(elsewhere({ town: place('Yogyakarta') }, null))).toBe('Southeast Asian');
  });
});

describe('seededRandom', () => {
  it('repeats for one seed and differs between seeds', () => {
    const a = seededRandom('sen');
    const b = seededRandom('sen');
    const c = seededRandom('svarga');
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    expect(c()).not.toBe(xs[0]);
    for (const x of xs) expect(x >= 0 && x < 1).toBe(true);
  });
});

function withOfferings(names: string[]): Profile {
  const profile = svargaProfile();
  return {
    ...profile,
    offerings: names.map((name) => ({ name, lengths: [], source: profile.siteUrl })),
  };
}

const EIGHT = [
  'Aroma Massage',
  'Balinese Massage',
  'Deep Tissue Massage',
  'Sport Massage',
  'Lomi Lomi',
  'Signature Massage',
  'Coconut Oil Massage',
  'Relax Massage',
];

function offerOn(treatments: string[]): Offer {
  return {
    kind: 'discount',
    percent: 10,
    treatments,
    until: '2026-10-28',
    lastDay: 'Wednesday 28 October',
  };
}

const deal = (profile: Profile, offer?: Offer, seed = 't') =>
  dealSetups(profile, offer, seededRandom(seed));

const count = <T>(values: T[], value: T) => values.filter((v) => v === value).length;

describe('dealSetups', () => {
  // Two suggestions an attempt (docs/specs/posts/two-suggestions).
  it('deals two', () => {
    expect(deal(senProfile())).toHaveLength(2);
  });

  it('two different treatments when there are two or more', () => {
    const treatments = deal(withOfferings(EIGHT)).map((s) => s.treatment);
    expect(new Set(treatments).size).toBe(2);
    for (const t of treatments) expect(EIGHT).toContain(t);
  });

  it('each offering once', () => {
    const treatments = deal(senProfile()).map((s) => s.treatment);
    expect(count(treatments, 'Vietnamese Traditional Massage')).toBe(1);
    expect(count(treatments, 'Foot Reflexology')).toBe(1);
  });

  it('one offering: both set-ups on it', () => {
    const treatments = deal(withOfferings(['Aroma Massage'])).map((s) => s.treatment);
    expect(treatments).toEqual(['Aroma Massage', 'Aroma Massage']);
  });

  it('the excluded offerings are never drawn', () => {
    const profile = withOfferings([
      'Kids Massage',
      'Gift Voucher',
      'Aroma Massage',
      'Thai Massage',
    ]);
    for (const seed of ['a', 'b', 'c', 'd']) {
      for (const s of deal(profile, undefined, seed)) {
        expect(['Aroma Massage', 'Thai Massage']).toContain(s.treatment);
      }
    }
  });

  it('no eligible offering: two plain set-ups without a treatment', () => {
    expect(deal(withOfferings(['Gift Voucher']))).toHaveLength(2);
    for (const s of deal(withOfferings(['Gift Voucher']))) {
      expect(s.treatment).toBeUndefined();
      expect(s.look).toBe('plain');
    }
  });

  it('one man and one woman without a couple', () => {
    for (const seed of ['a', 'b', 'c']) {
      const guests = deal(withOfferings(EIGHT), undefined, seed).map((s) => s.guests);
      expect(count(guests, 'man')).toBe(1);
      expect(count(guests, 'woman')).toBe(1);
    }
  });

  it('a couple: two therapists, never the close-up, and a man beside it', () => {
    const profile = withOfferings(['Couple Massage', 'Aroma Massage']);
    for (const seed of ['a', 'b', 'c', 'd']) {
      const setups = deal(profile, undefined, seed);
      const couple = setups.filter((s) => s.guests === 'couple');
      expect(couple).toHaveLength(1);
      expect(couple[0].therapists).toBe(2);
      expect(couple[0].scene).not.toBe('detail');
      expect(setups.find((s) => s.guests !== 'couple')?.guests).toBe('man');
    }
  });

  it('a pregnancy is always a woman and counts as one', () => {
    const profile = withOfferings(['Pregnancy Massage', 'Aroma Massage']);
    for (const seed of ['a', 'b', 'c', 'd']) {
      const setups = deal(profile, undefined, seed);
      const pregnancy = setups.find((s) => s.look === 'pregnancy');
      expect(pregnancy?.guests).toBe('woman');
      const guests = setups.map((s) => s.guests);
      expect(count(guests, 'man')).toBe(1);
      expect(count(guests, 'woman')).toBe(1);
    }
  });

  it('two therapists only for four hands and couple', () => {
    const profile = withOfferings([
      'Four-Hands Massage',
      'Couple Massage',
      'Thai Massage',
      'Foot Reflexology',
      'Hot Stone',
      'Aroma Massage',
    ]);
    for (const s of deal(profile)) {
      expect(s.therapists).toBe(s.look === 'fourHands' || s.look === 'couple' ? 2 : 1);
    }
  });

  it('feet for reflexology, the legs or the back for thai, back for stone, head for a facial', () => {
    const part = (names: string[], look: Setup['look']) =>
      deal(withOfferings(names)).find((s) => s.look === look)?.bodyPart;
    expect(part(['Foot Reflexology', 'Thai Massage'], 'foot')).toBe('feet');
    expect(['legs', 'back']).toContain(part(['Foot Reflexology', 'Thai Massage'], 'thai'));
    expect(part(['Hot Stone', 'Balinese Facial'], 'stone')).toBe('back');
    expect(part(['Hot Stone', 'Balinese Facial'], 'head')).toBe('head');
  });

  it('two plain set-ups work on two different body parts', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e']) {
      const parts = deal(withOfferings(['Aroma Massage']), undefined, seed).map((s) => s.bodyPart);
      expect(new Set(parts).size).toBe(2);
    }
  });

  it('two different scenes', () => {
    for (let i = 0; i < 50; i += 1) {
      const scenes = deal(withOfferings(EIGHT), undefined, `s${i}`).map((s) => s.scene);
      expect(new Set(scenes).size).toBe(2);
      for (const scene of scenes) expect(SCENES).toContain(scene);
    }
  });

  it('offer treatments go to set-ups 1 and 2', () => {
    const profile = withOfferings(['Thai Massage', ...EIGHT]);
    const setups = deal(profile, offerOn(['Thai Massage']));
    expect(setups[0].treatment).toBe('Thai Massage');
    expect(setups[1].treatment).toBe('Thai Massage');
  });

  it('an offer with two treatments shows both, once each, first', () => {
    const profile = withOfferings(['Thai Massage', 'Hot Stone', ...EIGHT]);
    const setups = deal(profile, offerOn(['Thai Massage', 'Hot Stone']));
    expect(new Set([setups[0].treatment, setups[1].treatment])).toEqual(
      new Set(['Thai Massage', 'Hot Stone']),
    );
  });

  it('an offer on an excluded treatment is still dealt, plain look', () => {
    const profile = withOfferings(['Manicure', ...EIGHT]);
    const setups = deal(profile, offerOn(['Manicure']));
    expect(setups[0].treatment).toBe('Manicure');
    expect(setups[0].look).toBe('plain');
  });

  it('the same seed deals the same two', () => {
    expect(deal(withOfferings(EIGHT), undefined, 'x')).toEqual(
      deal(withOfferings(EIGHT), undefined, 'x'),
    );
  });

  it('every set-up carries the profile locals', () => {
    for (const s of deal(senProfile())) expect(s.locals).toBe('Vietnamese');
  });
});

describe('day and night', () => {
  it('one day and one night', () => {
    for (const seed of ['a', 'b', 'c', 'd']) {
      const lights = deal(senProfile(), undefined, seed).map((s) => s.light);
      expect(count(lights, 'day')).toBe(1);
      expect(count(lights, 'night')).toBe(1);
    }
  });

  it('the same seed, the same lights', () => {
    expect(deal(senProfile(), undefined, 'x').map((s) => s.light)).toEqual(
      deal(senProfile(), undefined, 'x').map((s) => s.light),
    );
  });

  it('the schema takes a light, none, and refuses another', () => {
    // A set-up saved before lights were dealt.
    const setup = {
      treatment: 'Vietnamese Traditional Massage',
      look: 'plain',
      guests: 'man',
      therapists: 1,
      bodyPart: 'shoulders and neck',
      scene: 'guest',
      locals: 'Vietnamese',
    };
    expect(setupSchema.safeParse(setup).success).toBe(true);
    expect(setupSchema.safeParse({ ...setup, light: 'night' }).success).toBe(true);
    expect(setupSchema.safeParse({ ...setup, light: 'dusk' }).success).toBe(false);
  });
});

// The two kinds of question, dealt in place of 2.15's hook styles
// (docs/specs/posts/short-captions, amended 2026-11-12).
describe('question kinds', () => {
  it('one of each kind, without an offer', () => {
    const kinds = deal(senProfile()).map((s) => s.question);
    expect([...kinds].sort()).toEqual(['ask', 'sore']);
    for (const kind of kinds) expect(QUESTIONS).toContain(kind);
  });

  it('one of each kind, with an offer', () => {
    const kinds = deal(withOfferings(EIGHT), offerOn(['Aroma Massage'])).map((s) => s.question);
    expect([...kinds].sort()).toEqual(['ask', 'sore']);
  });

  it('the same seed, the same kinds', () => {
    expect(deal(senProfile(), undefined, 'x').map((s) => s.question)).toEqual(
      deal(senProfile(), undefined, 'x').map((s) => s.question),
    );
  });

  it('no hook style any more', () => {
    for (const offer of [undefined, offerOn(['Aroma Massage'])]) {
      expect(deal(withOfferings(EIGHT), offer).map((s) => s.hook)).toEqual([undefined, undefined]);
    }
  });

  it('the kinds come last: the set-ups are as before', () => {
    const bare = ({ question: _, ...setup }: Setup) => setup;
    expect(deal(withOfferings(EIGHT), offerOn(['Aroma Massage'])).map(bare)).toEqual([
      {
        treatment: 'Aroma Massage',
        look: 'plain',
        guests: 'woman',
        therapists: 1,
        bodyPart: 'shoulders and neck',
        scene: 'place',
        locals: 'Balinese',
        light: 'night',
      },
      {
        treatment: 'Aroma Massage',
        look: 'plain',
        guests: 'man',
        therapists: 1,
        bodyPart: 'back',
        scene: 'treatment',
        locals: 'Balinese',
        light: 'day',
      },
    ]);
    expect(deal(senProfile()).map(bare)).toEqual([
      {
        treatment: 'Vietnamese Traditional Massage',
        look: 'plain',
        guests: 'woman',
        therapists: 1,
        bodyPart: 'back',
        scene: 'place',
        locals: 'Vietnamese',
        light: 'night',
      },
      {
        treatment: 'Foot Reflexology',
        look: 'foot',
        guests: 'man',
        therapists: 1,
        bodyPart: 'feet',
        scene: 'guest',
        locals: 'Vietnamese',
        light: 'day',
      },
    ]);
  });

  it('the schema takes a kind, a 2.15 style, none, and refuses another', () => {
    const { question: _, ...setup } = deal(senProfile())[0];
    expect(setupSchema.safeParse({ ...setup, question: 'sore' }).success).toBe(true);
    expect(setupSchema.safeParse({ ...setup, hook: 'scene' }).success).toBe(true);
    expect(setupSchema.safeParse(setup).success).toBe(true);
    expect(setupSchema.safeParse({ ...setup, question: 'scene' }).success).toBe(false);
  });

  it('the image never sees the kind', () => {
    const [setup] = deal(senProfile());
    const { question: _, ...bare } = setup;
    expect(setupLine({ ...bare, question: 'ask' })).toBe(setupLine(bare));
    expect(setupLine({ ...bare, hook: 'scene' })).toBe(setupLine(bare));
  });
});

// A reason to book and a fact (docs/specs/posts/reasons-to-book).
describe('reasons in the set-up', () => {
  it('the schema takes a reason and a fact, and refuses another reason or an empty fact', () => {
    const setup = deal(senProfile())[0];
    const fact = 'No upfront deposit required';
    expect(setupSchema.safeParse({ ...setup, reason: 'laptop', fact }).success).toBe(true);
    expect(setupSchema.safeParse({ ...setup, reason: 'tip' }).success).toBe(false);
    expect(setupSchema.safeParse({ ...setup, fact: '' }).success).toBe(false);
  });

  it('the five reasons, in order', () => {
    expect([...REASONS]).toEqual(['dayOut', 'stayIn', 'twoOfYou', 'firstNight', 'laptop']);
  });
});

describe('the set-up in words', () => {
  const fourHandsMan: Setup = {
    treatment: 'Four-Hands Massage',
    look: 'fourHands',
    guests: 'man',
    therapists: 2,
    bodyPart: 'back',
    scene: 'guest',
    locals: 'Balinese',
  };

  it('setupLine for four hands', () => {
    expect(setupLine(fourHandsMan)).toBe(
      'Four-Hands Massage: one guest, a man, face down on a massage bed; two therapists working in step, one standing on each side of the bed; the back; scene guest, from above; day.',
    );
  });

  // docs/specs/posts/normal-bodies, "What the post plan reads".
  it('setupLine for thai: a leg stretch with the legs, a palm press with the back', () => {
    const thai: Setup = { ...fourHandsMan, look: 'thai', therapists: 1, bodyPart: 'legs' };
    expect(setupLine(thai)).toContain(
      'on a floor mattress, in loose cotton clothes, lying on the back, a towel over the eyes; the therapist kneeling beside, stretching one bent leg, a hand on the knee and one on the foot;',
    );
    expect(setupLine({ ...thai, bodyPart: 'back' })).toContain(
      'on a floor mattress, in loose cotton clothes, lying face down; the therapist kneeling beside the hip, pressing both palms on the back;',
    );
    expect(setupLine({ ...thai, bodyPart: 'whole body' })).toBe(
      setupLine(thai).replace('; the legs;', '; the whole body;'),
    );
  });

  it('setupLine for a couple: one therapist at the outer side of each bed', () => {
    expect(setupLine({ ...fourHandsMan, look: 'couple', guests: 'couple' })).toContain(
      'two guests, a man and a woman, face down on two massage beds side by side, a little apart; one therapist at the outer side of each bed, one for each guest;',
    );
  });

  it('setupLine says face down for plain, stone and scrub', () => {
    for (const look of ['plain', 'stone', 'scrub'] as const) {
      expect(setupLine({ ...fourHandsMan, look, therapists: 1 })).toContain(
        'a man, face down on a massage bed,',
      );
    }
  });

  it('setupLine ends with the light, day when missing', () => {
    expect(setupLine({ ...fourHandsMan, light: 'night' })).toMatch(/; night\.$/);
    expect(setupLine(fourHandsMan)).toMatch(/; day\.$/);
  });

  it('setupLine without a treatment', () => {
    const line = setupLine({ ...fourHandsMan, treatment: undefined, look: 'plain', therapists: 1 });
    expect(line.startsWith('A massage: one guest, a man, ')).toBe(true);
  });

  it('setupLine names every scene with its camera', () => {
    for (const [scene, camera] of [
      ['treatment', 'from the side'],
      ['detail', 'a close view of the hands on the body'],
      ['place', 'the room with the treatment in it'],
      ['guest', 'from above'],
    ] as const) {
      expect(setupLine({ ...fourHandsMan, scene })).toContain(`scene ${scene}, ${camera};`);
    }
  });

  it('castLine, one guest and one therapist', () => {
    expect(
      castLine({
        ...fourHandsMan,
        look: 'plain',
        guests: 'woman',
        therapists: 1,
        locals: 'Vietnamese',
      }),
    ).toBe('One guest, a woman. One therapist, a young Vietnamese woman.');
  });

  it('castLine, two therapists', () => {
    expect(castLine(fourHandsMan)).toBe(
      'One guest, a man. Two therapists, both young Balinese women.',
    );
  });

  it('castLine, a couple', () => {
    expect(castLine({ ...fourHandsMan, look: 'couple', guests: 'couple' })).toBe(
      'Two guests, a man and a woman, on two beds side by side. Two therapists, both young Balinese women.',
    );
  });
});

// The whole-branch review's findings (journal, 2026-10-27).
describe('review fixes', () => {
  it('a couple never gets the close-up scene', () => {
    const profile = withOfferings(['Couple Massage', ...EIGHT.slice(0, 5)]);
    for (let i = 0; i < 200; i += 1) {
      const setups = deal(profile, undefined, `c${i}`);
      expect(setups.find((s) => s.look === 'couple')?.scene).not.toBe('detail');
      const scenes = setups.map((s) => s.scene);
      for (const scene of SCENES) expect(count(scenes, scene)).toBeLessThanOrEqual(2);
    }
  });

  it('six couples: no close-up at all', () => {
    for (const s of deal(withOfferings(['Couple Massage']))) expect(s.scene).not.toBe('detail');
  });

  it('a treatment word keeps "room", "tea" or "night" from excluding a name', () => {
    expect(lookOf('In-Room Massage')).toBe('plain');
    expect(lookOf('Green Tea Body Scrub')).toBe('scrub');
    expect(lookOf('Late Night Massage')).toBe('plain');
    expect(lookOf('Afternoon Tea')).toBe('excluded');
    expect(lookOf('Massage Gift Voucher')).toBe('excluded');
    expect(lookOf('Kids Massage')).toBe('excluded');
  });

  it('the offer treatment is not dealt again before the others', () => {
    const profile = withOfferings(['Thai Massage', 'Aroma Massage', 'Lomi Lomi', 'Relax Massage']);
    for (let i = 0; i < 50; i += 1) {
      const treatments = deal(profile, offerOn(['Thai Massage']), `o${i}`).map((s) => s.treatment);
      expect(count(treatments, 'Thai Massage')).toBe(2);
    }
  });

  it('a name listed twice is one treatment', () => {
    const profile = withOfferings(['Balinese Massage', 'Balinese Massage', ...EIGHT.slice(2, 7)]);
    for (const seed of ['a', 'b', 'c', 'd']) {
      const treatments = deal(profile, undefined, seed).map((s) => s.treatment);
      expect(new Set(treatments).size).toBe(2);
    }
  });

  it('one eligible offering fills both', () => {
    for (const s of deal(withOfferings(['Aroma Massage', 'Gift Voucher']))) {
      expect(s.treatment).toBe('Aroma Massage');
    }
  });
});

// docs/specs/posts/therapists-look, "Every image made from now on".
describe("castLine with the therapists' look", () => {
  const fourHandsMan: Setup = {
    treatment: 'Four-Hands Massage',
    look: 'fourHands',
    guests: 'man',
    therapists: 2,
    bodyPart: 'back',
    scene: 'treatment',
    locals: 'Balinese',
  };
  const look = 'a white tunic, white trousers, dark hair in a neat low bun';

  it('one therapist: her look', () => {
    expect(
      castLine({ ...fourHandsMan, look: 'plain', therapists: 1, locals: 'Vietnamese' }, look),
    ).toBe(
      'One guest, a man. One therapist, a young Vietnamese woman. Her look: a white tunic, white trousers, dark hair in a neat low bun.',
    );
  });

  it('two therapists: dressed alike', () => {
    expect(castLine(fourHandsMan, look)).toBe(
      'One guest, a man. Two therapists, both young Balinese women, dressed alike. Their look: a white tunic, white trousers, dark hair in a neat low bun.',
    );
  });

  it('no look: as before', () => {
    expect(castLine(fourHandsMan, undefined)).toBe(castLine(fourHandsMan));
  });
});

// docs/specs/posts/normal-bodies: code writes each image's pose.
describe('the pose', () => {
  const pose = (look: Setup['look'], bodyPart: Setup['bodyPart'], extra: Partial<Setup> = {}) =>
    poseLine({
      look,
      bodyPart,
      guests: look === 'couple' ? 'couple' : 'woman',
      therapists: look === 'fourHands' || look === 'couple' ? 2 : 1,
      scene: 'treatment',
      locals: 'Vietnamese',
      ...extra,
    });

  it('thai takes the legs or the back, about half each', () => {
    const parts: string[] = [];
    for (let i = 0; i < 400; i += 1) {
      for (const s of deal(withOfferings(['Thai Massage', 'Aroma Massage']), undefined, `p${i}`)) {
        if (s.look === 'thai') parts.push(s.bodyPart);
      }
    }
    expect(parts).toHaveLength(400);
    expect(parts.every((p) => p === 'legs' || p === 'back')).toBe(true);
    const legs = count(parts, 'legs') / parts.length;
    expect(legs).toBeGreaterThan(0.35);
    expect(legs).toBeLessThan(0.65);
  });

  // The deals of posts-18, pinned before Thai's part changed.
  it('a seed keeps its treatments, looks, guests, scenes, lights and questions', () => {
    const profile = withOfferings(pinned.treatments);
    for (const [key, expected] of Object.entries(pinned.deals)) {
      const [kind, seed] = key.split(':');
      const got = deal(profile, kind === 'offer' ? offerOn(pinned.offer) : undefined, seed).map(
        (s) => [s.treatment, s.look, s.guests, s.scene, s.light, s.question],
      );
      expect(got, key).toEqual(expected);
    }
  });

  it.each([
    ['plain', 'back', ['face down', 'stands at the side of the bed', 'massages the back']],
    ['stone', 'back', ['face down', 'smooth dark stones', 'one stone in her hand']],
    ['scrub', 'arms and hands', ['face down', 'scrub on the skin of the arms and hands']],
    [
      'thai',
      'legs',
      ['on their back', 'bent at the knee', 'one hand holds the knee', "clear of the guest's legs"],
    ],
    ['thai', 'back', ['face down on a low mattress', 'both palms flat on the back']],
    ['fourHands', 'back', ['face down', 'one on each side and apart', 'in step']],
    [
      'couple',
      'back',
      [
        'two massage beds side by side',
        "at the outer side of her guest's bed",
        'one for each guest',
      ],
    ],
    ['foot', 'feet', ['reclining chair', 'massages one foot']],
    ['head', 'head', ['face up', 'a folded towel over the eyes']],
    ['pregnancy', 'back', ['on her side', 'one between her knees']],
  ] as const)('poseLine for %s with the %s', (look, part, phrases) => {
    const line = pose(look, part);
    for (const phrase of phrases) expect(line).toContain(phrase);
  });

  it('poseLine names no clothes or colours', () => {
    const clothes =
      /\b(white|cream|beige|ivory|indigo|sage|green|blue|brown|black|navy|grey|gray|cotton|linen|blanket|sheets?|tunic|trousers|clothes)\b/i;
    for (const look of LOOKS) {
      for (const part of BODY_PARTS) expect(pose(look, part)).not.toMatch(clothes);
    }
  });

  it('a Thai set-up saved with the whole body gets the leg stretch', () => {
    expect(pose('thai', 'whole body')).toBe(pose('thai', 'legs'));
  });

  it("a part that doesn't fit its look still gets its look's pose", () => {
    expect(pose('stone', 'legs')).toContain('smooth dark stones');
    expect(pose('plain', 'whole body')).toContain('massages the whole body');
  });

  it('a couple gets two beds whatever the scene', () => {
    for (const scene of SCENES) {
      expect(pose('couple', 'back', { scene })).toContain('two massage beds side by side');
    }
  });
});

// docs/specs/posts/christmas-offer, "Wider photos only": a Christmas offer's
// two images are the two wider scenes, and each set-up carries the occasion.
describe('a Christmas offer', () => {
  const christmas: Offer = {
    kind: 'discount',
    percent: 10,
    treatments: ['Aroma Massage', 'Balinese Massage'],
    occasion: 'christmas',
  };

  it('deals the two wider scenes and marks each set-up', () => {
    for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
      const setups = deal(withOfferings(EIGHT), christmas, seed);
      expect(setups.map((s) => s.scene).sort()).toEqual(['place', 'treatment']);
      expect(setups.every((s) => s.occasion === 'christmas')).toBe(true);
    }
  });

  it('leaves a dated offer as it was, with no occasion', () => {
    const setups = deal(withOfferings(EIGHT), offerOn(['Aroma Massage']), 'a');
    expect(setups.some((s) => 'occasion' in s)).toBe(false);
  });

  it('is a set-up field the image request takes', () => {
    const [setup] = deal(withOfferings(EIGHT), christmas, 'a');
    expect(setupSchema.parse(setup).occasion).toBe('christmas');
  });
});
