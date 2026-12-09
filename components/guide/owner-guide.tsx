'use client';

import { useLocale, useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { OWNER_LIMITS } from '@/lib/usage/limits';

// The owner guide (docs/specs/guide/owner-guide): one page, nine sections,
// in the screen's language. Buttons are named with their own strings and the
// daily numbers come from the limits, so the guide follows the app.

export const GUIDE_SECTIONS = [
  'start',
  'business',
  'posts',
  'instagram',
  // docs/specs/questions/answer-drafts, "The owner guide"; before the reviews,
  // as in the bar (docs/specs/platform/easier-to-use).
  'questions',
  'reviews',
  'allowance',
  'languages',
  'trouble',
] as const;
type SectionId = (typeof GUIDE_SECTIONS)[number];

// A section's lines in order: a key is a paragraph, a list of keys is a
// numbered list of steps.
type Block = string | string[];
const BLOCKS: Record<SectionId, Block[]> = {
  start: ['passphrase', 'home', ['iphone', 'android'], 'why', 'onePhone'],
  business: [['read', 'check', 'missing'], 'english', 'reread'],
  // The everyday steps first; the optional offer last
  // (docs/specs/posts/special-offer, "The owner guide").
  posts: [
    'make',
    'open',
    'check',
    'wait',
    'leave',
    'more',
    'edit',
    'update',
    'offer',
    ['offerKind', 'offerTreatments', 'offerUntil', 'offerDone'],
    'offerLine',
    // docs/specs/posts/christmas-offer, "The owner guide".
    'offerChristmas',
  ],
  instagram: [['save', 'copy', 'post', 'story'], 'link', 'alt', 'noImages', 'never'],
  reviews: ['paste', 'pick', 'other'],
  questions: ['paste', 'send', 'again', 'final', 'first', 'remember', 'details', 'sex'],
  allowance: ['free', 'limits', 'bar', 'reset', 'time', 'month'],
  languages: ['switch', 'captions'],
  trouble: ['limit', 'pool', 'paused', 'gone', 'contact'],
};

type Limits = Record<
  'reads' | 'attempts' | 'newImages' | 'newTexts' | 'replies' | 'answers',
  number
>;

export function OwnerGuide({
  contact,
  limits = OWNER_LIMITS,
}: {
  contact: string | null;
  limits?: Limits;
}) {
  const t = useTranslations();
  const locale = useLocale();

  // What each line names: the app's own button and tab names, and the limits.
  const values: Record<string, Record<string, ReactNode>> = {
    'start.passphrase': { button: t('enter.submit') },
    'business.check': { button: t('brand.panel.edit') },
    'business.reread': { button: t('brand.home.reread') },
    'posts.make': { tab: t('home.tabs.posts'), button: t('posts.make') },
    'posts.check': { check: t('posts.checkText') },
    'posts.offer': { button: t('posts.offer.add') },
    'posts.offerDone': {
      done: t('posts.offer.done'),
      badge: t('posts.offer.badgeDiscount', { percent: 10 }),
      free: t('posts.offer.badgeFree'),
    },
    'posts.offerLine': { button: t('posts.make') },
    'posts.offerChristmas': { button: t('posts.offer.christmas.add') },
    'languages.switch': { lang: locale.toUpperCase() },
    'posts.open': { saved: t('posts.saved') },
    'posts.more': { button: t('posts.makeMore') },
    'posts.edit': {
      button: t('posts.editText'),
      newTexts: t('posts.newTexts'),
      image: t('posts.images.newImage'),
    },
    'posts.update': { button: t('posts.rewriteOne') },
    'instagram.save': { button: t('posts.saveImages') },
    'instagram.copy': { button: t('posts.copyText') },
    'instagram.story': { button: t('posts.copyStory') },
    'reviews.paste': { tab: t('home.tabs.reviews'), button: t('reviews.write') },
    'reviews.pick': { short: t('reviews.short'), warm: t('reviews.warm') },
    'reviews.other': { button: t('reviews.again') },
    'questions.paste': { tab: t('home.tabs.questions'), button: t('questions.write') },
    'questions.again': { button: t('questions.again') },
    'questions.final': { final: t('questions.final') },
    'questions.first': { first: t('questions.first') },
    'questions.remember': { next: t('questions.next'), new: t('questions.newConversation') },
    // Suggestions stay one more day, under Yesterday (docs/specs/posts/two-days).
    'allowance.reset': { yesterday: t('posts.yesterday') },
    'allowance.limits': {
      reads: t('usage.reads', { count: limits.reads }),
      attempts: t('usage.attempts', { count: limits.attempts }),
      newImages: t('usage.newImages', { count: limits.newImages }),
      newTexts: t('usage.newTexts', { count: limits.newTexts }),
      replies: t('usage.replies', { count: limits.replies }),
      answers: t('usage.answers', { count: limits.answers }),
    },
    'trouble.gone': { button: t('brand.home.read') },
    'trouble.contact': {
      contact: contact && (
        <a href={`https://wa.me/${contact.replace(/\D/g, '')}`} className="font-medium text-accent">
          {contact}
        </a>
      ),
    },
  };

  const line = (id: SectionId, key: string) =>
    t.rich(`guide.${id}.${key}`, {
      ...values[`${id}.${key}`],
      b: (chunks) => <b className="font-medium">{chunks}</b>,
      code: (chunks) => (
        <code className="rounded bg-field-muted px-1 text-[14px] break-all">{chunks}</code>
      ),
    });

  const blocks = (id: SectionId) =>
    BLOCKS[id]
      .filter((block) => !(id === 'trouble' && block === 'contact' && !contact))
      .map((block) =>
        typeof block === 'string' ? (
          <p key={block}>{line(id, block)}</p>
        ) : (
          <ol key={block.join()} className="list-decimal space-y-2 pl-5">
            {block.map((key) => (
              <li key={key}>{line(id, key)}</li>
            ))}
          </ol>
        ),
      );

  return (
    <article className="mt-8 text-[16px] leading-relaxed print:mt-0">
      <h1 className="text-[26px] leading-[1.15] font-medium tracking-[-0.02em]">
        {t('guide.title')}
      </h1>
      <p className="mt-2 text-ink-secondary">{t('guide.intro')}</p>

      <nav aria-label={t('guide.contents')} className="mt-6 print:hidden">
        <ol className="list-decimal space-y-1 pl-5">
          {GUIDE_SECTIONS.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-11 items-center text-accent underline-offset-4 hover:underline"
              >
                {t(`guide.${id}.title`)}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {GUIDE_SECTIONS.map((id) => (
        <section
          key={id}
          id={id}
          aria-labelledby={`${id}-title`}
          className="mt-10 scroll-mt-4 space-y-3 print:mt-6 print:break-inside-avoid-page"
        >
          <h2 id={`${id}-title`} className="text-[20px] font-medium print:break-after-avoid">
            {t(`guide.${id}.title`)}
          </h2>
          {blocks(id)}
        </section>
      ))}

      <Button type="button" className="mt-10 w-full print:hidden" onClick={() => window.print()}>
        {t('guide.print')}
      </Button>
    </article>
  );
}
