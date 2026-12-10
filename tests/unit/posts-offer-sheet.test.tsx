// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { OfferSheet } from '@/components/posts/offer-sheet';
import type { Occasion } from '@/lib/posts/occasions';
import { DEFAULT_ANSWERS, type OfferAnswers } from '@/lib/posts/offer';
import messages from '@/messages/en.json';

// The special offer's sheet (docs/specs/posts/special-offer, "The sheet"),
// on Sunday 25 October 2026, phone time.

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date(2026, 9, 25, 16, 0));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function show(
  over: {
    treatments?: string[];
    answers?: OfferAnswers;
    occasion?: Occasion;
    replaces?: 'special' | Occasion;
  } = {},
): {
  onDone: ReturnType<typeof vi.fn>;
  onAddTreatments: ReturnType<typeof vi.fn>;
} {
  const onDone = vi.fn();
  const onAddTreatments = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <OfferSheet
        open
        onOpenChange={() => {}}
        treatments={over.treatments ?? ['Thai Massage', 'Foot Reflexology']}
        answers={over.answers ?? DEFAULT_ANSWERS}
        onDone={onDone}
        onAddTreatments={onAddTreatments}
        occasion={over.occasion}
        replaces={over.replaces}
      />
    </NextIntlClientProvider>,
  );
  return { onDone, onAddTreatments };
}

const done = () => screen.getByRole('button', { name: 'Done' }) as HTMLButtonElement;
const tick = (name: string) => fireEvent.click(screen.getByRole('checkbox', { name }));

describe('the offer sheet', () => {
  test('opens on a 10% discount, nothing ticked, until today', () => {
    show();
    expect(screen.getByRole('radio', { name: 'A discount' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    expect(screen.getByRole('button', { name: '10%' }).getAttribute('aria-pressed')).toBe('true');
    expect(done().disabled).toBe(true);
    expect(screen.getByText('until Sun 25 Oct')).toBeTruthy();
  });

  test('ticking a treatment enables Done and hands back the answers', () => {
    const { onDone } = show();
    tick('Thai Massage');
    expect(done().disabled).toBe(false);
    fireEvent.click(done());
    expect(onDone).toHaveBeenCalledWith({ ...DEFAULT_ANSWERS, treatments: ['Thai Massage'] });
  });

  test('"Other %" keeps digits only and allows 1 to 90', () => {
    show();
    tick('Thai Massage');
    const other = screen.getByRole('textbox', { name: 'Other %' }) as HTMLInputElement;
    fireEvent.change(other, { target: { value: '100k' } });
    expect(other.value).toBe('100');
    expect(done().disabled).toBe(true);
    fireEvent.change(other, { target: { value: '15' } });
    expect(done().disabled).toBe(false);
    expect(screen.getByRole('button', { name: '10%' }).getAttribute('aria-pressed')).toBe('false');
  });

  test('3 days shows the date two days on', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: '3 days' }));
    expect(screen.getByText('until Tue 27 Oct')).toBeTruthy();
  });

  test('a free extra asks for its gift among the treatments', () => {
    const { onDone } = show();
    fireEvent.click(screen.getByRole('radio', { name: 'A free extra' }));
    expect(screen.queryByRole('button', { name: '10%' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Foot Reflexology' }));
    expect(screen.getByText('Free Foot Reflexology with a 90-minute session')).toBeTruthy();
    tick('Thai Massage');
    fireEvent.click(done());
    expect(onDone).toHaveBeenCalledWith(
      expect.objectContaining({
        kind: 'freeExtra',
        gift: 'Foot Reflexology',
        treatments: ['Thai Massage'],
      }),
    );
  });

  test('the gift is greyed and unticked in the list', () => {
    show();
    tick('Foot Reflexology');
    fireEvent.click(screen.getByRole('radio', { name: 'A free extra' }));
    fireEvent.click(screen.getByRole('button', { name: 'Foot Reflexology' }));
    const box = screen.getByRole('checkbox', { name: 'Foot Reflexology' }) as HTMLInputElement;
    expect(box.checked).toBe(false);
    expect(box.disabled).toBe(true);
  });

  test('no treatments: one line, a button, no Done', () => {
    const { onAddTreatments } = show({ treatments: [] });
    expect(screen.getByText('Add your treatments on Your business first.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Done' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Add treatments' }));
    expect(onAddTreatments).toHaveBeenCalled();
  });

  test('the rule line is always there', () => {
    show();
    expect(screen.getByText('The offer is on 90-minute sessions or longer.')).toBeTruthy();
  });

  test('reopens on the answers given', () => {
    show({ answers: { ...DEFAULT_ANSWERS, percent: 20, treatments: ['Thai Massage'] } });
    expect(screen.getByRole('button', { name: '20%' }).getAttribute('aria-pressed')).toBe('true');
    expect(
      (screen.getByRole('checkbox', { name: 'Thai Massage' }) as HTMLInputElement).checked,
    ).toBe(true);
  });
});

// docs/specs/posts/christmas-offer, "The button": the special offer's first
// two questions, no end date, and what it replaces.
describe('the Christmas offer sheet', () => {
  // docs/specs/posts/christmas-code, "The last day": Saturday 12 December
  // 2026, on the phone.
  beforeEach(() => {
    vi.setSystemTime(new Date(2026, 11, 12, 16, 0));
  });

  test('asks until when, with the code under the choices', () => {
    const { onDone } = show({ occasion: 'christmas' });
    expect(screen.getByRole('dialog', { name: 'Christmas offer' })).toBeTruthy();
    expect(screen.getByText('Until when?')).toBeTruthy();
    expect(screen.getByText('until Sat 12 Dec · code XMAS-1212')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '3 days' }));
    expect(screen.getByText('until Mon 14 Dec · code XMAS-1214')).toBeTruthy();
    tick('Thai Massage');
    fireEvent.click(done());
    expect(onDone).toHaveBeenCalledWith({
      ...DEFAULT_ANSWERS,
      treatments: ['Thai Massage'],
      length: '3days',
    });
  });

  test('"Pick a day" opens the calendar, from today to 7 January', () => {
    const { onDone } = show({ occasion: 'christmas' });
    tick('Thai Massage');
    expect(screen.queryByLabelText('Pick a day')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Pick a day' }));
    const day = screen.getByLabelText('Pick a day') as HTMLInputElement;
    expect(day.type).toBe('date');
    expect(day.min).toBe('2026-12-12');
    expect(day.max).toBe('2027-01-07');
    // No day yet: nothing to end on.
    expect(done().disabled).toBe(true);
    fireEvent.change(day, { target: { value: '2026-12-24' } });
    expect(screen.getByText('until Thu 24 Dec · code XMAS-1224')).toBeTruthy();
    expect(done().disabled).toBe(false);
    fireEvent.click(done());
    expect(onDone).toHaveBeenCalledWith({
      ...DEFAULT_ANSWERS,
      treatments: ['Thai Massage'],
      length: 'day',
      day: '2026-12-24',
    });
  });

  test('a day outside the season keeps Done off', () => {
    show({ occasion: 'christmas' });
    tick('Thai Massage');
    fireEvent.click(screen.getByRole('button', { name: 'Pick a day' }));
    fireEvent.change(screen.getByLabelText('Pick a day'), { target: { value: '2027-01-08' } });
    expect(done().disabled).toBe(true);
  });

  test('a chip never passes 7 January', () => {
    vi.setSystemTime(new Date(2027, 0, 5, 16, 0));
    show({ occasion: 'christmas' });
    fireEvent.click(screen.getByRole('button', { name: '1 week' }));
    expect(screen.getByText('until Thu 7 Jan · code XMAS-0107')).toBeTruthy();
  });

  test('reopens on a picked day', () => {
    show({
      occasion: 'christmas',
      answers: {
        ...DEFAULT_ANSWERS,
        treatments: ['Thai Massage'],
        length: 'day',
        day: '2026-12-24',
      },
    });
    expect((screen.getByLabelText('Pick a day') as HTMLInputElement).value).toBe('2026-12-24');
  });

  test('the special offer has no day to pick, and no code', () => {
    show();
    expect(screen.queryByRole('button', { name: 'Pick a day' })).toBeNull();
    expect(screen.getByText('until Sat 12 Dec')).toBeTruthy();
    expect(screen.queryByText(/code XMAS/)).toBeNull();
  });

  test('says it replaces the special offer', () => {
    show({ occasion: 'christmas', replaces: 'special' });
    expect(screen.getByText('This replaces your special offer.')).toBeTruthy();
  });

  test('the special offer sheet says it replaces the Christmas offer', () => {
    show({ replaces: 'christmas' });
    expect(screen.getByRole('dialog', { name: 'Special offer' })).toBeTruthy();
    expect(screen.getByText('This replaces your Christmas offer.')).toBeTruthy();
  });

  test('says nothing of the kind when nothing is set', () => {
    show({ occasion: 'christmas' });
    expect(screen.queryByText(/This replaces/)).toBeNull();
  });
});
