import { POSTS_LIMITS } from './batch';
import { emojisIn, FLOWERS } from './emoji';
import { CODE_EMOJI, OCCASION_INFO, type Occasion } from './occasions';
import { mentionsDay, OFFER_LIMITS, type Offer } from './offer';
import { paragraphsOf } from './paragraphs';
import { sentences } from './story';

// An offer post's line, written by code from the offer and the post's
// treatment, put first in its caption, its question after it, and used as its
// story text (docs/specs/posts/offer-line-first; first again since
// docs/specs/posts/short-captions was amended 2026-11-12). An offer for a
// special time opens on its name and has no end date
// (docs/specs/posts/christmas-offer).

const FLOWER = '🌸';

export function offerLine(offer: Offer, treatment: string): string {
  if (offer.occasion) {
    const opener = `${OCCASION_INFO[offer.occasion].name} offer: `;
    const length = `${OFFER_LIMITS.minutes}-minute ${treatment}.`;
    return offer.kind === 'discount'
      ? `${opener}${offer.percent}% off our ${length}`
      : `${opener}free ${offer.gift} with a ${length}`;
  }
  const session = `${OFFER_LIMITS.minutes}-minute ${treatment}, until ${offer.lastDay}.`;
  return offer.kind === 'discount'
    ? `${offer.percent}% off our ${session}`
    : `Free ${offer.gift} with a ${session}`;
}

// The code of an offer for a special time: its code word and its last day's
// month and day, two digits each, so anyone can read when it ends
// (docs/specs/posts/christmas-code, "The code"). None for a dated special
// offer, nor for an offer 2.27 saved with no last day.
export function codeFor(occasion: Occasion, until: string): string {
  const [, month, day] = until.split('-');
  return `${OCCASION_INFO[occasion].code}-${month}${day}`;
}

export function offerCode(offer: Offer): string | null {
  return offer.occasion && offer.until ? codeFor(offer.occasion, offer.until) : null;
}

// The line code writes right under the offer line.
export function codeLine(offer: Offer): string | null {
  const code = offerCode(offer);
  return code && offer.lastDay ? `${CODE_EMOJI} Code ${code}, valid until ${offer.lastDay}` : null;
}

// The story text of an offer with a code, without its emoji and its flower:
// the code right after the offer's name, before the discount, so what shows
// before Instagram cuts a story's caption holds it
// (docs/specs/posts/christmas-code, "The story text"). `short` leaves the
// word "Code" out, for a text that would pass the limit.
export function storyLine(offer: Offer, treatment: string, short = false): string | null {
  const code = offerCode(offer);
  if (!code || !offer.occasion) return null;
  const opener = `${OCCASION_INFO[offer.occasion].name} offer`;
  const rest = offerLine(offer, treatment).slice(opener.length);
  return `${opener} ${CODE_EMOJI} ${short ? '' : 'Code '}${code}${rest}`;
}

// A code of the offer's special time, whatever its day, with the emoji and
// the word "Code" that may go before it.
function codePattern(offer: Offer): RegExp | null {
  if (!offer.occasion) return null;
  const word = OCCASION_INFO[offer.occasion].code;
  return new RegExp(`(?:${CODE_EMOJI}\\s*)?(?:code\\s+)?${word}-\\d{4}`, 'iu');
}

const HAS_WORDS = /[\p{L}\p{N}]/u;

// A caption without code's line, nor any copy of it, recognised by its code
// in whatever form the model wrote it (the final review of 2026-12-09): the
// first line keeps what comes before a code, the offer line merged with it;
// another line loses each sentence that holds a code, and goes when nothing
// is left. A line that holds no code stays, even one that opens on 🎁.
export function withoutCodeLine(text: string, offer: Offer): string {
  const code = codePattern(offer);
  if (!code) return text;
  return text
    .split('\n')
    .flatMap((line, i) => {
      const found = code.exec(line);
      if (!found) return [line];
      const kept =
        i === 0
          ? line.slice(0, found.index).trimEnd()
          : sentences(line)
              .filter((sentence) => !code.test(sentence))
              .join('')
              .trim();
      return HAS_WORDS.test(kept) ? [kept] : [];
    })
    .join('\n');
}

// The story text without its code, as the model is shown it: the app writes
// the code, the model never sees one (docs/specs/posts/christmas-code).
export function withoutStoryCode(text: string, offer: Offer): string {
  const code = codePattern(offer);
  return code ? text.replace(new RegExp(`\\s*${code.source}`, 'iu'), '') : text;
}

// The code line right under the caption's first line, once. Code puts it
// there as its last step, like the occasion's emoji.
export function withCodeLine(caption: string, offer: Offer): string {
  const line = codeLine(offer);
  if (!line) return caption;
  const [first, ...rest] = withoutCodeLine(caption, offer).split('\n');
  return [first, line, ...rest].join('\n');
}

// The occasion's emoji in front of a text, once: code puts it there as its
// last step, so the emoji checks never see it.
export function withOccasionEmoji(text: string, offer: Offer): string {
  if (!offer.occasion) return text;
  const { emoji } = OCCASION_INFO[offer.occasion];
  return text.startsWith(emoji) ? text : `${emoji} ${text}`;
}

// A text the model opened on the occasion's emoji, as the owner sees it on a
// rewrite, without it.
export function withoutOccasionEmoji(text: string, offer: Offer): string {
  if (!offer.occasion) return text;
  const { emoji } = OCCASION_INFO[offer.occasion];
  const start = text.trimStart();
  if (!start.startsWith(emoji)) return text;
  return start
    .slice(emoji.length)
    .replace(/^\uFE0F/, '')
    .trimStart();
}

// The set-up's treatment when it is on offer, else the first on offer that
// the caption names.
export function offerTreatment(
  offer: Offer,
  setupTreatment: string | undefined,
  caption: string,
): string | null {
  if (setupTreatment && offer.treatments.includes(setupTreatment)) return setupTreatment;
  const text = caption.toLowerCase();
  return offer.treatments.find((t) => text.includes(t.toLowerCase())) ?? null;
}

export function statesOffer(sentence: string, offer: Offer): boolean {
  if (offer.until && mentionsDay(sentence, offer.until)) return true;
  if (offer.kind === 'discount') {
    return new RegExp(`(?<!\\d)${offer.percent}\\s?%`).test(sentence);
  }
  return /\bfree\b/i.test(sentence) && sentence.toLowerCase().includes(offer.gift.toLowerCase());
}

function isFlower(text: string): boolean {
  return (FLOWERS as readonly string[]).includes(text);
}

// The flower that opens the text, if any.
function leadingFlower(text: string): string | null {
  const next = text.trimStart();
  const first = emojisIn(next)[0];
  return first && isFlower(first) && next.startsWith(first) ? first : null;
}

const hasWords = (text: string) => /[\p{L}\p{N}]/u.test(text);
const LEADING_EMOJI = /^(?:\s|\p{Extended_Pictographic}|\uFE0F)*/u;

// The line as the caption's first paragraph, word for word. Paragraph by
// paragraph, the sentences that state the offer go; the line comes first,
// then what is left, its question first. No flower is added here: a spa's
// two come after the paragraph limit.
export function putOfferLineFirst(
  caption: string,
  line: string,
  offer: Offer,
): { caption: string; fix: 'put first' | 'added' | null } {
  const text = caption.trim();
  const bare = line.replace(/\.$/, '');
  if (paragraphsOf(text)[0]?.startsWith(bare)) return { caption: text, fix: null };
  let stated = false;
  const kept = paragraphsOf(text)
    .map((paragraph) =>
      sentences(paragraph)
        .map((sentence) => {
          if (!statesOffer(sentence, offer)) return sentence;
          stated = true;
          // The emoji that ended the sentence before stays with it.
          return sentence.match(LEADING_EMOJI)?.[0] ?? '';
        })
        .join('')
        .replace(/[ \t]{2,}/g, ' ')
        .trim(),
    )
    .filter(hasWords);
  const fix = stated ? 'put first' : 'added';
  return { caption: [line, ...kept].join('\n\n'), fix };
}

// The flower right after the line in the caption, if any.
function flowerAfter(line: string, caption: string): string | null {
  return caption.startsWith(line) ? leadingFlower(caption.slice(line.length)) : null;
}

// `reserve` keeps room for what code puts in front of it last: a Christmas
// offer's 🎄 (docs/specs/posts/christmas-offer).
export function offerStory(
  line: string,
  caption: string,
  story: string | undefined,
  spa: boolean,
  reserve = 0,
): { storyText?: string; fix: 'set' | 'too long' | null } {
  const fits = (text: string) => text.length + reserve <= POSTS_LIMITS.storyChars;
  if (story?.startsWith(line) && fits(story)) {
    const after = story.slice(line.length).trim();
    if (spa ? isFlower(after) : after === '') return { storyText: story, fix: null };
  }
  const text = spa ? `${line} ${flowerAfter(line, caption) ?? FLOWER}` : line;
  if (!fits(text)) return { fix: 'too long' };
  return { storyText: text, fix: 'set' };
}

// After its line, a post that carries the offer never gives a price (amended
// 2026-10-29): each sentence that holds one goes, the line's flower stays.
