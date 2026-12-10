'use client';

import { X } from '@phosphor-icons/react';
import { useTranslations } from 'next-intl';
import type { Offer } from '@/lib/posts/offer';
import { useOfferDate } from './offer-sheet';

// Today's offer once set (docs/specs/posts/special-offer, "The button"): its
// line reopens the sheet, the cross removes it. A Christmas offer's line opens
// on its 🎄 (docs/specs/posts/christmas-offer) and says until when
// (docs/specs/posts/christmas-code); one saved by 2.27 has no last day.
export function OfferLine({
  offer,
  onOpen,
  onRemove,
}: {
  offer: Offer;
  onOpen: () => void;
  onRemove: () => void;
}) {
  const t = useTranslations('posts.offer');
  const offerDate = useOfferDate();
  const what =
    offer.kind === 'discount'
      ? t('discountShort', { percent: offer.percent })
      : t('freeShort', { gift: offer.gift });
  const count = t('count', { n: offer.treatments.length });
  const lineText = () => {
    if (!offer.until) return t('christmas.line', { what, count });
    const date = offerDate(offer.until);
    return offer.occasion
      ? t('christmas.lineUntil', { what, count, date })
      : t('line', { what, count, date });
  };
  return (
    <div className="flex min-h-11 items-stretch rounded-control bg-accent-tint text-accent-tint-ink">
      <button
        type="button"
        onClick={onOpen}
        className="press min-w-0 flex-1 rounded-control px-4 py-2.5 text-left text-[15px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {lineText()}
      </button>
      <button
        type="button"
        aria-label={t('remove')}
        onClick={onRemove}
        className="flex size-11 shrink-0 items-center justify-center rounded-control outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <X aria-hidden="true" size={20} />
      </button>
    </div>
  );
}
