import { describe, expect, it } from 'vitest';
import { hoursInWords, hoursLine } from '@/lib/posts/hours';

// The opening hours as a night post's fact, in words code writes
// (docs/specs/posts/reasons-to-book, "The fact, dealt by code", amended
// 2026-11-23 after the second recordings).

describe('hoursInWords', () => {
  it.each([
    ['Mo-Su 08:30-23:00', 'Open every day until 11 pm'],
    ['Mo-Su 09:00-22:30', 'Open every day until 10:30 pm'],
    ['Mo-Su 10:00-01:00', 'Open every day until 1 am'],
    ['Mo-Su 10:00-00:00', 'Open every day until midnight'],
    ['Mo-Su 10:00-24:00', 'Open every day until midnight'],
    ['Mo-Su 10:00-23:59', 'Open every day until midnight'],
    ['Mon-Sun 08:00-12:00', 'Open every day until noon'],
    ['Mo-Su 00:00-24:00', 'Open 24 hours, every day'],
    ['Mo-Su 00:00-23:59', 'Open 24 hours, every day'],
    ['Mo-Fr 09:00-22:00; Sa-Su 10:00-22:00', 'Open every day until 10 pm'],
    ['Mo,Tu,We,Th,Fr,Sa,Su 09:00-21:00', 'Open every day until 9 pm'],
    ['Daily 9am - 11pm', 'Open every day until 11 pm'],
    ['Every day, 9:00 AM – 10:30 PM', 'Open every day until 10:30 pm'],
    ['Monday to Sunday: 08:00 - 22:00', 'Open every day until 10 pm'],
    ['08:30-23:00 daily', 'Open every day until 11 pm'],
    ['Every day, 9am to midnight', 'Open every day until midnight'],
    ['Opening hours: Mo-Su 08:30-23:00', 'Open every day until 11 pm'],
    // Times with seconds, as JSON-LD may give them (the review of 2026-11-23).
    ['Mo-Su 10:00:00-00:00:00', 'Open every day until midnight'],
    ['Mo-Su 09:00:00-23:59:00', 'Open every day until midnight'],
    ['Mo-Su 08:30:00-23:00:00', 'Open every day until 11 pm'],
    ['Mo-Su 00:00:00-23:59:59', 'Open 24 hours, every day'],
  ])('%s → %s', (hours, words) => {
    expect(hoursInWords(hours)).toBe(words);
  });

  it.each([
    'Mo-Fr 09:00-18:00; Sa 10:00-14:00',
    'Mo-Sa 09:00-22:00',
    'Mo-Fr 09:00-22:00; Sa-Su 10:00-23:00',
    'By appointment',
    'Mo-Su',
    '08:30-23:00',
    '9am to midnight',
    'Mo-Su 25:00-26:00',
    '',
    // Hours that skip a day in words (the review of 2026-11-23).
    'Mon-Sat 9am-10pm, Sun off',
    'Daily except Sunday 9am-10pm',
    'Daily 9am-11pm (Tuesday off)',
    'Mon-Sat 9am-10pm, Sun on request',
    'Mo-Fr 09:00-22:00, Sa 10:00-22:00, Su tutup',
    "Thu-Tue 09:00-22:00, we're off on Wednesdays",
    'Mo-We, Fr-Su 09:00-22:00; 24th Dec 09:00-22:00',
  ])('%s gives no fact', (hours) => {
    expect(hoursInWords(hours)).toBeNull();
  });
});

// The 🕑 line under a caption (docs/specs/posts/clear-structure, "🕑 The
// opening hours"): the maintainer's own form, then 2.24's words.
describe('hoursLine', () => {
  it.each([
    ['08:30-23:00 daily', '08h30 - 23h00 every day'], // Sen
    ['Mo-Su 08:30-23:00', '08h30 - 23h00 every day'], // Svarga
    ['Every day, 9am to 10pm', '09h00 - 22h00 every day'],
    ['Mo-Fr 09:00-22:00; Sa-Su 09:00-22:00', '09h00 - 22h00 every day'],
    ['Mo-Su 08:30:00-23:00:00', '08h30 - 23h00 every day'],
    ['Mo-Su 10:00-24:00', '10h00 - 00h00 every day'],
    ['Mo-Su 10:00-00:00', '10h00 - 00h00 every day'],
    ['Mo-Su 10:00-23:59', '10h00 - 00h00 every day'],
    ['Every day, 9am to midnight', '09h00 - 00h00 every day'],
    ['Mo-Su 00:00-24:00', 'Open 24 hours, every day'],
    ['Mo-Fr 09:00-22:00; Sa-Su 10:00-22:00', 'Open every day until 10 pm'],
  ])('%s → %s', (hours, line) => {
    expect(hoursLine(hours)).toBe(line);
  });

  it.each([
    'Mo-Fr 09:00-21:00',
    'Mo-Fr 09:00-22:00; Sa-Su 10:00-23:00',
    'Mon-Sat 9am-10pm, Sun off',
    'By appointment',
    '',
  ])('%s gives no line', (hours) => {
    expect(hoursLine(hours)).toBeNull();
  });
});
