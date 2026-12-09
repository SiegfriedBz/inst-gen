import { describe, expect, it } from 'vitest';
import { ctaFor, postCta, postsModelInput, profileHash } from '@/lib/posts/input';
import type { Offer } from '@/lib/posts/offer';
import { spaProfile, svargaProfile } from './helpers/brand';

function withContact() {
  const profile = svargaProfile();
  profile.contact.phone = { value: '+62361555123', source: profile.siteUrl };
  profile.location.address = { value: 'Jl. Pantai Batu Bolong 12', source: profile.siteUrl };
  profile.essence.searchTerms = ['massage canggu'];
  return profile;
}

const OFFER: Offer = {
  kind: 'discount',
  percent: 10,
  treatments: ['Balinese massage'],
  until: '2026-10-27',
  lastDay: 'Tuesday 27 October',
};

describe('postsModelInput', () => {
  it('holds no contact field and no address', () => {
    const profile = withContact();
    const text = JSON.stringify(postsModelInput(profile));
    expect(text).not.toContain('+6281234567890');
    expect(text).not.toContain('+62361555123');
    expect(text).not.toContain('hello@svargabalimassage.com');
    expect(text).not.toContain('svarga.bali');
    expect(text).not.toContain('Batu Bolong');
    expect(text).toContain('Svarga');
    expect(text).toContain('IDR 450,000');
    expect(text).toContain('massage canggu');
  });
});

describe('profileHash', () => {
  it('changes on a summary edit, not on a WhatsApp edit', () => {
    const base = svargaProfile();
    const hash = profileHash(base);
    const whatsapp = svargaProfile();
    whatsapp.contact.whatsapp = { value: '+6289999999999', source: 'owner' };
    expect(profileHash(whatsapp)).toBe(hash);
    const summary = svargaProfile();
    summary.summary = { value: 'Massage at your villa', source: 'owner' };
    expect(profileHash(summary)).not.toBe(hash);
  });

  it('is stable across key order', () => {
    const a = svargaProfile();
    const { name, ...rest } = a;
    const b = { ...rest, name } as typeof a;
    expect(profileHash(b)).toBe(profileHash(a));
    expect(profileHash(a)).toMatch(/^[0-9a-f]{8}$/);
  });
});

describe('ctaFor', () => {
  it('ends every post with the WhatsApp number', () => {
    const profile = spaProfile();
    profile.contact.whatsapp = { value: '+84 905 123 456', source: profile.siteUrl };
    // Amended 2026-11-20: the maintainer's own line.
    expect(ctaFor(profile)).toBe('👉 Book Your Wellness on WhatsApp today: +84 905 123 456');
  });

  it('is null without WhatsApp', () => {
    const profile = spaProfile();
    profile.contact.whatsapp = null;
    expect(ctaFor(profile)).toBeNull();
    expect(ctaFor(profile, OFFER)).toBeNull();
  });

  // docs/specs/posts/marketing-copy, "The offer's end, by the WhatsApp line".
  it("puts the offer's end on the line above, with no stop before the 👉", () => {
    const profile = spaProfile();
    profile.contact.whatsapp = { value: '+84 905 123 456', source: profile.siteUrl };
    expect(ctaFor(profile, OFFER)).toBe(
      'Offer ends Tuesday 27 October\n👉 Book Your Wellness on WhatsApp today: +84 905 123 456',
    );
  });
});

// docs/specs/posts/christmas-offer: a Christmas offer has no end date.
describe('a Christmas offer', () => {
  it('has no "Offer ends" line', () => {
    const profile = spaProfile();
    profile.contact.whatsapp = { value: '+84 905 123 456', source: profile.siteUrl };
    expect(
      ctaFor(profile, {
        kind: 'discount',
        percent: 10,
        treatments: ['Thai Massage'],
        occasion: 'christmas',
        // Its code line gives the last day (docs/specs/posts/christmas-code).
        until: '2026-12-14',
        lastDay: 'Monday 14 December',
      }),
    ).toBe('👉 Book Your Wellness on WhatsApp today: +84 905 123 456');
  });
});

describe('postCta', () => {
  it("gives the offer's end only to a post that carries the offer", () => {
    const profile = spaProfile();
    expect(postCta(profile, { offer: true }, OFFER)).toBe(
      'Offer ends Tuesday 27 October\n👉 Book Your Wellness on WhatsApp today: +6281234567890',
    );
    expect(postCta(profile, {}, OFFER)).toBe(
      '👉 Book Your Wellness on WhatsApp today: +6281234567890',
    );
    expect(postCta(profile, { offer: true })).toBe(
      '👉 Book Your Wellness on WhatsApp today: +6281234567890',
    );
  });
});

// docs/specs/posts/therapists-look: the look never reaches the post plan.
describe("the therapists' look", () => {
  it('changes neither the model input nor the hash', () => {
    const base = svargaProfile();
    const dressed = { ...base, staffLook: { value: 'a white tunic', source: 'model' } };
    expect(postsModelInput(dressed)).toEqual(postsModelInput(base));
    expect(profileHash(dressed)).toBe(profileHash(base));
  });
});

// docs/specs/posts/clear-structure, "The website read writes it".
describe('the 📍 line', () => {
  it("never reaches the posts' AI or their hash", () => {
    const profile = svargaProfile();
    const pinned = {
      ...profile,
      location: { ...profile.location, pinLine: { value: 'Canggu & Seminyak', source: 'owner' } },
    };
    expect(postsModelInput(pinned)).toEqual(postsModelInput(profile));
    expect(profileHash(pinned)).toBe(profileHash(profile));
  });
});
