// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, test } from 'vitest';
import { OfferBadge } from '@/components/posts/offer-badge';
import { OfferLine } from '@/components/posts/offer-line';
import type { Offer } from '@/lib/posts/offer';
import messages from '@/messages/en.json';

// A Christmas offer on screen (docs/specs/posts/christmas-offer): its line
// on "Create Posts" and its badge, with no end.

afterEach(cleanup);

const christmas: Offer = {
  kind: 'discount',
  percent: 10,
  treatments: ['Thai Massage'],
  occasion: 'christmas',
};

function shown(node: React.ReactNode) {
  render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      {node}
    </NextIntlClientProvider>,
  );
}

describe('a Christmas offer on screen', () => {
  // docs/specs/posts/christmas-code: with its last day.
  const until14: Offer = { ...christmas, until: '2026-12-14', lastDay: 'Monday 14 December' };

  test('its line says until when', () => {
    shown(<OfferLine offer={until14} onOpen={() => {}} onRemove={() => {}} />);
    expect(
      screen.getByRole('button', { name: '🎄 10% off · 1 treatment · until Mon 14 Dec' }),
    ).toBeTruthy();
  });

  test('its badge, then "Offer ended" after its last day', () => {
    shown(<OfferBadge offer={until14} now={new Date(2026, 11, 14, 12)} />);
    expect(screen.getByText('🎄 10% off')).toBeTruthy();
    cleanup();
    shown(<OfferBadge offer={until14} now={new Date(2026, 11, 15, 12)} />);
    expect(screen.getByText('Offer ended')).toBeTruthy();
  });

  test('a free extra', () => {
    shown(
      <OfferBadge
        offer={{
          kind: 'freeExtra',
          gift: 'Foot Massage',
          treatments: ['Thai Massage'],
          occasion: 'christmas',
          until: '2026-12-14',
          lastDay: 'Monday 14 December',
        }}
        now={new Date(2026, 11, 12)}
      />,
    );
    expect(screen.getByText('🎄 Free extra')).toBeTruthy();
  });

  // One that 2.27 saved with no last day still draws, on a suggestion kept
  // from before.
  test('a badge with no last day never says it ended', () => {
    shown(<OfferBadge offer={christmas} until now={new Date(2027, 2, 1)} />);
    expect(screen.getByText('🎄 10% off')).toBeTruthy();
    expect(screen.queryByText('Offer ended')).toBeNull();
  });
});
