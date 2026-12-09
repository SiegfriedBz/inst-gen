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
  test('its line has no end', () => {
    shown(<OfferLine offer={christmas} onOpen={() => {}} onRemove={() => {}} />);
    expect(screen.getByRole('button', { name: '🎄 10% off · 1 treatment' })).toBeTruthy();
  });

  test('its badge never says it ended', () => {
    shown(<OfferBadge offer={christmas} until now={new Date(2027, 2, 1)} />);
    expect(screen.getByText('🎄 10% off')).toBeTruthy();
    expect(screen.queryByText('Offer ended')).toBeNull();
  });

  test('a free extra', () => {
    shown(
      <OfferBadge
        offer={{
          kind: 'freeExtra',
          gift: 'Foot Massage',
          treatments: ['Thai Massage'],
          occasion: 'christmas',
        }}
        now={new Date(2027, 2, 1)}
      />,
    );
    expect(screen.getByText('🎄 Free extra')).toBeTruthy();
  });
});
