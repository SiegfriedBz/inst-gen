import { sentences } from './sentences';

// The special times an offer can be for (docs/specs/posts/christmas-offer,
// "Later special times"): each with its emoji, its English name, the days its
// button shows on the phone's calendar, the rules the post plan reads under
// "### Special offer", and the words of its things, which never come from the
// plan's image prompt, since code adds its own touch. Christmas is the only
// one; New Year or Tết would be a new entry, in its own spec. Each has its
// code word: an offer's code is that word and its last day
// (docs/specs/posts/christmas-code).

export const OCCASIONS = ['christmas'] as const;
export type Occasion = (typeof OCCASIONS)[number];

type MonthDay = { month: number; day: number };

export const OCCASION_INFO: Record<
  Occasion,
  {
    emoji: string;
    name: string;
    code: string;
    from: MonthDay;
    to: MonthDay;
    rules: string[];
    // How a text names the special time, apart from code's own words.
    names: RegExp;
    things: RegExp;
  }
> = {
  christmas: {
    emoji: '🎄',
    name: 'Christmas',
    code: 'XMAS',
    // To 7 January: Christmas for Russian and other Orthodox guests.
    from: { month: 12, day: 1 },
    to: { month: 1, day: 7 },
    // The app writes Christmas, the code and the last day; the model writes
    // none of them (docs/specs/posts/christmas-code, "Christmas only at the
    // top").
    rules: [
      'For: Christmas. The app writes its code and its last day: never write a code, a date or a day of the week.',
      "Never name Christmas: not in a question, an answer, a story text or a hashtag. Each question is its post's usual one.",
      'The image prompts never name Christmas or a Christmas thing: the app adds its own.',
    ],
    names: /\b(?:christmas|xmas)\b/i,
    things:
      /\b(?:christmas|xmas|santa|baubles?|ornaments?|tinsel|wreaths?|reindeer|mistletoe|holly|poinsettias?|snow\w*|fairy lights|string lights|festive|gingerbread|candy canes?)\b/i,
  },
};

// A month and its day as one number: 1 December is 1201.
const asNumber = ({ month, day }: MonthDay) => month * 100 + day;

// On the phone's own calendar, both days included; a season that runs over
// the new year wraps.
export function inSeason(occasion: Occasion, today: Date): boolean {
  const { from, to } = OCCASION_INFO[occasion];
  const now = asNumber({ month: today.getMonth() + 1, day: today.getDate() });
  const start = asNumber(from);
  const end = asNumber(to);
  return start <= end ? now >= start && now <= end : now >= start || now <= end;
}

// The season's last day on or after today, as an ISO date: 7 January of next
// year from December, of this year in January. No offer of the season ends
// after it (docs/specs/posts/christmas-code, "The last day").
export function seasonEnd(occasion: Occasion, today: Date): string {
  const { to } = OCCASION_INFO[occasion];
  const now = asNumber({ month: today.getMonth() + 1, day: today.getDate() });
  const year = today.getFullYear() + (now > asNumber(to) ? 1 : 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${year}-${pad(to.month)}-${pad(to.day)}`;
}

// The emoji that opens the line code writes under an offer line, with the
// offer's code.
export const CODE_EMOJI = '🎁';

// The special time whose button shows today, if any.
export function occasionInSeason(today: Date): Occasion | null {
  return OCCASIONS.find((occasion) => inSeason(occasion, today)) ?? null;
}

// Each sentence of the plan's image prompt that names one of the occasion's
// things goes; nothing goes without an occasion.
export function withoutOccasionThings(text: string, occasion: Occasion | undefined): string {
  if (!occasion) return text;
  const { things } = OCCASION_INFO[occasion];
  return sentences(text)
    .filter((sentence) => !things.test(sentence))
    .join('')
    .trim();
}
