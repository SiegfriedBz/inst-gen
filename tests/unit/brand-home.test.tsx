// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { IDBFactory } from 'fake-indexeddb';
import { NextIntlClientProvider } from 'next-intl';
import { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { BrandHome } from '@/components/brand/brand-home';
import { resetAutoReadForTests } from '@/lib/brand/auto-read';
import type { Profile } from '@/lib/brand/profile';
import { loadBrand, openStore, resetStoreForTests, saveBrand } from '@/lib/brand/store';
import { encodeLine, type StreamLine } from '@/lib/brand/stream';
import { messagesFor } from '@/lib/i18n/messages';
import type { PostBatch } from '@/lib/posts/batch';
import { profileHash } from '@/lib/posts/input';
import { saveBatch } from '@/lib/posts/store';
import { newBrandRun } from '@/lib/runs/run-record';
import { saveRun } from '@/lib/runs/store';
import messages from '@/messages/en.json';
import { svargaProfile } from './helpers/brand';
import { post } from './helpers/posts';

// A phone's storage can be slow to say whether a read waits to resume: the
// real lookup, delayed by `slowResume.ms` (0 but in one test).
const slowResume = vi.hoisted(() => ({ ms: 0 }));
vi.mock('@/lib/brand/read-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/brand/read-client')>();
  return {
    ...actual,
    resumeRead: async (...args: Parameters<typeof actual.resumeRead>) => {
      if (slowResume.ms) await new Promise((resolve) => setTimeout(resolve, slowResume.ms));
      return actual.resumeRead(...args);
    },
  };
});

// Already searched, so the read tests see no search request.
const profile: Profile = { ...svargaProfile(), searchedAt: '2026-10-24T09:30:00.000Z' };
const unsearched = svargaProfile();
const INTRO = /What we know about Svarga/;

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  // Each test is a new page load (docs/specs/platform/easier-to-use).
  resetAutoReadForTests();
  globalThis.indexedDB = new IDBFactory();
  resetStoreForTests();
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  slowResume.ms = 0;
});

function ndjson(lines: StreamLine[]): Response {
  return new Response(lines.map(encodeLine).join(''), {
    headers: { 'content-type': 'application/x-ndjson' },
  });
}

// A fetch that waits until released, and fails when aborted.
function deferredFetch() {
  let release: (r: Response) => void = () => {};
  fetchMock.mockImplementation(
    (_url: string, init: RequestInit) =>
      new Promise<Response>((resolve, reject) => {
        release = resolve;
        init.signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError')),
        );
      }),
  );
  return (r: Response) => release(r);
}

// `site`: the spa's website from lib/pilot/sites.ts; `strict` runs the effects
// twice, as React does in development.
function renderHome({ site, strict = false }: { site?: string; strict?: boolean } = {}) {
  const home = (
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <BrandHome ownerId="sen" name="Sen" imagesOn={false} site={site} />
    </NextIntlClientProvider>
  );
  render(strict ? <StrictMode>{home}</StrictMode> : home);
}

const withEdits = (): Profile => ({
  ...profile,
  hours: { value: '9am to midnight', source: 'owner' },
  contact: { ...profile.contact, email: { value: 'book@svarga.com', source: 'owner' } },
});

async function typeAndRead(url: string) {
  fireEvent.change(await screen.findByLabelText('Your website'), { target: { value: url } });
  fireEvent.click(screen.getByRole('button', { name: 'Read my website' }));
}

describe('BrandHome', () => {
  test('the welcome shows only before a business is saved', async () => {
    renderHome();
    expect(await screen.findByRole('heading', { name: 'Welcome, Sen' })).toBeTruthy();
    cleanup();
    await saveBrand('sen', profile);
    renderHome();
    await screen.findByRole('tablist');
    expect(screen.queryByText('Welcome, Sen')).toBeNull();
  });

  test('a first read shows the reading state, then the editable panel, and saves it', async () => {
    const release = deferredFetch();
    renderHome();
    await typeAndRead('svargabalimassage.com');
    expect(await screen.findByText('Reading your website…')).toBeTruthy();
    expect(screen.getByText('Keep this page open for about 20 seconds.')).toBeTruthy();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    release(
      ndjson([
        { type: 'partial', profile: { name: profile.name } },
        { type: 'final', profile },
      ]),
    );
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Edit Your business' })).toBeTruthy();
    expect(await loadBrand('sen')).toMatchObject({ kind: 'saved' });
  });

  test('a saved profile opens on the panel with no request', async () => {
    await saveBrand('sen', profile);
    renderHome();
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(screen.getByText(/^Read from svargabalimassage\.com /)).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('an empty field only focuses it', async () => {
    renderHome();
    const field = await screen.findByLabelText('Your website');
    fireEvent.click(screen.getByRole('button', { name: 'Read my website' }));
    expect(document.activeElement).toBe(field);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('an error answer shows its message above the field, kept as typed', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'unreachable' }, { status: 502 }));
    renderHome();
    await typeAndRead('svarga.example');
    expect(
      await screen.findByText(
        "We couldn't open your website. Check the address, or try again in a few minutes.",
      ),
    ).toBeTruthy();
    expect((screen.getByLabelText('Your website') as HTMLInputElement).value).toBe(
      'svarga.example',
    );
  });

  test('an invalid saved record shows the notice and the empty field', async () => {
    const db = await openStore();
    await db?.put('brands', {
      ownerId: 'sen',
      profile: { schemaVersion: 4 } as never,
      savedAt: '',
    });
    renderHome();
    expect(
      await screen.findByText("We couldn't open your saved business. Read your website again."),
    ).toBeTruthy();
    expect(screen.getByLabelText('Your website')).toBeTruthy();
  });

  test('without IndexedDB the read still shows the panel, with the notice', async () => {
    vi.stubGlobal('indexedDB', undefined);
    resetStoreForTests();
    fetchMock.mockResolvedValue(ndjson([{ type: 'final', profile }]));
    renderHome();
    await typeAndRead('svargabalimassage.com');
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(
      screen.getByText(
        "This browser won't keep your business: you'll need to read your site again next time.",
      ),
    ).toBeTruthy();
  });

  test('re-read with 2 edits asks, and cancel makes no request', async () => {
    await saveBrand('sen', withEdits());
    renderHome();
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Read it again' }));
    expect(await screen.findByText('Read your website again?')).toBeTruthy();
    expect(
      screen.getByText('Your 2 changes will be replaced by what your site says now.'),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByText('Read your website again?')).toBeNull());
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('re-read counts an edit to a field without a source', async () => {
    await saveBrand('sen', profile, new Date(), ['tone']);
    renderHome();
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Read it again' }));
    expect(
      await screen.findByText('Your 1 change will be replaced by what your site says now.'),
    ).toBeTruthy();
  });

  test('editing the tone is remembered as an edit', async () => {
    await saveBrand('sen', profile);
    renderHome();
    await openTab('Your business');
    await openSection('Your feeling');
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Your feeling' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Remove calm' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(async () =>
      expect(await loadBrand('sen')).toMatchObject({ record: { ownerEdited: ['tone'] } }),
    );
  });

  test('re-read without edits starts at once, from the saved site', async () => {
    await saveBrand('sen', profile);
    fetchMock.mockResolvedValue(ndjson([{ type: 'final', profile }]));
    renderHome();
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Read it again' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]?.[1]?.body).toBe(JSON.stringify({ url: profile.siteUrl }));
  });

  test('a failed re-read keeps the saved profile and shows the message', async () => {
    await saveBrand('sen', profile);
    fetchMock.mockResolvedValue(ndjson([{ type: 'error', code: 'model_busy' }]));
    renderHome();
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Read it again' }));
    expect(
      await screen.findByText("Shopfront has used today's free reading. Try again tomorrow."),
    ).toBeTruthy();
    expect(screen.getByText(INTRO)).toBeTruthy();
    expect(await loadBrand('sen')).toMatchObject({ kind: 'saved', record: { profile } });
  });

  test('forget deletes and shows the empty field', async () => {
    await saveBrand('sen', profile);
    renderHome();
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Forget this business' }));
    expect(await screen.findByText('Forget Svarga?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Forget' }));
    const field = (await screen.findByLabelText('Your website')) as HTMLInputElement;
    expect(field.value).toBe('');
    expect(await loadBrand('sen')).toEqual({ kind: 'none' });
  });

  test('going offline lets the screen sleep again', async () => {
    const release = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', {
      ...navigator,
      wakeLock: { request: vi.fn().mockResolvedValue({ release }) },
    });
    fetchMock.mockResolvedValue(ndjson([{ type: 'partial', profile: { name: profile.name } }]));
    renderHome();
    await typeAndRead('svargabalimassage.com');
    expect(
      await screen.findByText("You're offline. We'll carry on when you're back."),
    ).toBeTruthy();
    await waitFor(() => expect(release).toHaveBeenCalled());
  });

  test('stop goes back to the field', async () => {
    deferredFetch();
    renderHome();
    await typeAndRead('svargabalimassage.com');
    fireEvent.click(await screen.findByRole('button', { name: 'Stop' }));
    expect(await screen.findByLabelText('Your website')).toBeTruthy();
    expect(screen.queryByText('Reading your website…')).toBeNull();
  });

  test('a stored running run is resumed on mount', async () => {
    await saveRun(
      newBrandRun(
        { ownerId: 'sen', url: 'svargabalimassage.com', reread: false },
        new Date(),
        'r1',
      ),
    );
    fetchMock.mockResolvedValue(ndjson([{ type: 'final', profile }]));
    renderHome();
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test('an edit saved in a section is kept on the phone', async () => {
    await saveBrand('sen', profile);
    renderHome();
    await openTab('Your business');
    await openSection('Where and when');
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Where and when' }));
    fireEvent.change(await screen.findByLabelText('Opening hours'), {
      target: { value: '9am to midnight' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('9am to midnight')).toBeTruthy();
    const stored = await loadBrand('sen');
    expect(stored.kind === 'saved' && stored.record.profile.hours?.source).toBe('owner');
  });
});

// docs/specs/platform/easier-to-use, "The password opens the business".
describe('a spa with a website', () => {
  const SITE = 'https://svargabalimassage.com/';
  const reads = () => fetchMock.mock.calls.filter((call) => call[0] === '/api/brand/read');
  const bodyOf = (n: number) => reads()[n]?.[1]?.body;

  test('with no business, the read starts by itself', async () => {
    deferredFetch();
    renderHome({ site: SITE });
    expect(await screen.findByText('Reading your website…')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Welcome, Sen' })).toBeTruthy();
    expect(screen.queryByLabelText('Your website')).toBeNull();
    await waitFor(() => expect(reads()).toHaveLength(1));
    expect(bodyOf(0)).toBe(JSON.stringify({ url: SITE }));
  });

  test('it starts once under StrictMode', async () => {
    fetchMock.mockResolvedValue(ndjson([{ type: 'final', profile }]));
    renderHome({ site: SITE, strict: true });
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(reads()).toHaveLength(1);
  });

  test('a saved business: nothing starts', async () => {
    await saveBrand('sen', profile);
    renderHome({ site: SITE });
    expect(await screen.findByRole('tablist')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test('a read to resume is resumed, not started again', async () => {
    await saveRun(newBrandRun({ ownerId: 'sen', url: SITE, reread: false }, new Date(), 'r1'));
    fetchMock.mockResolvedValue(ndjson([{ type: 'final', profile }]));
    renderHome({ site: SITE });
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(reads()).toHaveLength(1);
  });

  test("after Stop: the button and the website's name, no field, and nothing starts", async () => {
    deferredFetch();
    renderHome({ site: SITE });
    const stop = await screen.findByRole('button', { name: 'Stop' });
    // The run is saved before its request leaves: stop once it has.
    await waitFor(() => expect(reads()).toHaveLength(1));
    fireEvent.click(stop);
    const button = await screen.findByRole('button', { name: 'Read my website' });
    expect(screen.getByText('svargabalimassage.com')).toBeTruthy();
    expect(screen.queryByLabelText('Your website')).toBeNull();
    expect(reads()).toHaveLength(1);
    fireEvent.click(button);
    expect(await screen.findByText('Reading your website…')).toBeTruthy();
    await waitFor(() => expect(reads()).toHaveLength(2));
    expect(bodyOf(1)).toBe(JSON.stringify({ url: SITE }));
  });

  test('a failed read leaves the button, and nothing starts again', async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'unreachable' }, { status: 502 }));
    renderHome({ site: SITE });
    expect(
      await screen.findByText(
        "We couldn't open your website. Check the address, or try again in a few minutes.",
      ),
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Read my website' })).toBeTruthy();
    expect(reads()).toHaveLength(1);
  });

  test('forget goes back to the button, and nothing starts', async () => {
    await saveBrand('sen', profile);
    renderHome({ site: SITE });
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Forget this business' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Forget' }));
    expect(await screen.findByRole('button', { name: 'Read my website' })).toBeTruthy();
    expect(screen.queryByLabelText('Your website')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("Read it again reads the table's website", async () => {
    await saveBrand('sen', { ...profile, siteUrl: 'https://old.example/' });
    fetchMock.mockResolvedValue(ndjson([{ type: 'final', profile }]));
    renderHome({ site: SITE });
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Read it again' }));
    await waitFor(() => expect(reads()).toHaveLength(1));
    expect(bodyOf(0)).toBe(JSON.stringify({ url: SITE }));
  });

  test('a remount in the same page load starts no second read', async () => {
    deferredFetch();
    renderHome({ site: SITE });
    await waitFor(() => expect(reads()).toHaveLength(1));
    cleanup();
    // The guide and back: a client-side navigation mounts the home screen again.
    renderHome({ site: SITE });
    expect(await screen.findByRole('button', { name: 'Read my website' })).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(reads()).toHaveLength(1);
    expect(screen.queryByText('Reading your website…')).toBeNull();
  });

  // A button shown before the read starts would let a tap start a second one.
  test('no button shows before the read starts', async () => {
    deferredFetch();
    slowResume.ms = 30;
    let sawButton = false;
    renderHome({ site: SITE });
    await waitFor(() => {
      if (screen.queryByRole('button', { name: 'Read my website' })) sawButton = true;
      expect(screen.queryByText('Reading your website…')).not.toBeNull();
    });
    expect(sawButton).toBe(false);
    await waitFor(() => expect(reads()).toHaveLength(1));
  });

  test('without a website, the field stays and nothing starts', async () => {
    renderHome();
    expect(await screen.findByLabelText('Your website')).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

const tab = (name: string) => screen.getByRole('tab', { name });
const selected = (name: string) => tab(name).getAttribute('aria-selected');
// A section of the panel, closed on the home screen until tapped.
async function openSection(title: string) {
  fireEvent.click(await screen.findByRole('button', { name: new RegExp(`^${title}`) }));
}

async function openTab(name: string) {
  const trigger = await screen.findByRole('tab', { name });
  // Radix Tabs switches on mouse down.
  fireEvent.mouseDown(trigger, { button: 0 });
  await waitFor(() => expect(trigger.getAttribute('aria-selected')).toBe('true'));
}
const urls = () => fetchMock.mock.calls.map((call) => String(call[0]));

describe('Your business, missing first', () => {
  async function business(p: Profile = profile) {
    await saveBrand('sen', p);
    renderHome();
    await openTab('Your business');
  }

  test('title, missing block, sections and footer, in that order', async () => {
    await business();
    const panel = screen.getByRole('tabpanel');
    const order = [
      'What we know about Svarga',
      "things we couldn't find",
      'Your business',
      'Read from svargabalimassage.com',
    ].map((part) => (panel.textContent ?? '').indexOf(part));
    expect(order.every((at) => at >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(screen.getByRole('button', { name: 'Add Address' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Add Phone' })).toBeTruthy();
    expect(screen.queryByText('Not found on your site')).toBeNull();
    expect(screen.getByRole('button', { name: 'Read it again' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Forget this business' })).toBeTruthy();
  });

  test('with no treatments, the offer sheet opens Your business on them', async () => {
    await saveBrand('sen', { ...profile, offerings: [] });
    renderHome();
    await openTab('Create Posts');
    fireEvent.click(await screen.findByRole('button', { name: '+ Special offer' }));
    const sheet = await screen.findByRole('dialog', { name: 'Special offer' });
    fireEvent.click(within(sheet).getByRole('button', { name: 'Add treatments' }));
    await waitFor(() => expect(screen.getByRole('dialog', { name: /Your business/ })).toBeTruthy());
    expect(screen.queryByRole('dialog', { name: 'Special offer' })).toBeNull();
  });

  test('"+ Phone" opens How people reach you with Phone focused', async () => {
    await business();
    fireEvent.click(screen.getByRole('button', { name: 'Add Phone' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('How people reach you')).toBeTruthy();
    await waitFor(() =>
      expect(document.activeElement).toBe(within(dialog).getByLabelText('Phone')),
    );
  });

  test("the box says posts don't need what's below", async () => {
    await business();
    expect(
      screen.getByText(
        'You can make posts without the ones below, but each one you add makes your posts more exact.',
      ),
    ).toBeTruthy();
  });

  test('with only WhatsApp missing, no buttons and no line', async () => {
    const SITE = profile.siteUrl;
    await business({
      ...profile,
      location: { ...profile.location, address: { value: 'Jl. Pantai 1', source: SITE } },
      contact: {
        ...profile.contact,
        whatsapp: null,
        phone: { value: '+6281111111111', source: SITE },
        bookingUrl: { value: 'https://example.com/book', source: SITE },
      },
      essence: {
        ...profile.essence,
        promise: { value: 'Calm hands at your villa', source: SITE },
        moments: [{ value: 'after a surf', source: SITE }],
        placeSymbols: ['rice fields'],
        senses: ['frangipani'],
        searchTerms: ['canggu massage'],
      },
      staffLook: { value: 'a white tunic, white trousers', source: 'model' },
    });
    expect(screen.getByText("1 thing we couldn't find")).toBeTruthy();
    expect(screen.queryByText(/You can make posts without/)).toBeNull();
  });

  test('the WhatsApp warning opens How people reach you with WhatsApp focused', async () => {
    await business({ ...profile, contact: { ...profile.contact, whatsapp: null } });
    expect(screen.queryByRole('button', { name: 'Add WhatsApp' })).toBeNull();
    fireEvent.click(
      screen.getByRole('button', { name: 'Add your WhatsApp number: every post ends with it.' }),
    );
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('How people reach you')).toBeTruthy();
    await waitFor(() =>
      expect(document.activeElement).toBe(within(dialog).getByLabelText('WhatsApp')),
    );
  });

  test('the town warning opens Where and when with Town focused', async () => {
    await business({ ...profile, location: { ...profile.location, town: null } });
    fireEvent.click(
      screen.getByRole('button', { name: 'Add your town: posts and hashtags use it.' }),
    );
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Where and when')).toBeTruthy();
    await waitFor(() => expect(document.activeElement).toBe(within(dialog).getByLabelText('Town')));
  });

  test('nothing missing, no block', async () => {
    const SITE = profile.siteUrl;
    await business({
      ...profile,
      location: { ...profile.location, address: { value: 'Jl. Pantai 1', source: SITE } },
      contact: {
        ...profile.contact,
        phone: { value: '+6281111111111', source: SITE },
        bookingUrl: { value: 'https://example.com/book', source: SITE },
      },
      essence: {
        ...profile.essence,
        promise: { value: 'Calm hands at your villa', source: SITE },
        moments: [{ value: 'after a surf', source: SITE }],
        placeSymbols: ['rice fields'],
        senses: ['frangipani'],
        searchTerms: ['canggu massage'],
      },
      staffLook: { value: 'a white tunic, white trousers', source: 'model' },
    });
    expect(screen.queryByText(/things? we couldn't find/)).toBeNull();
  });

  test('a thin profile: every button wraps, each one tall enough to tap', async () => {
    await business({
      ...profile,
      thin: true,
      location: {
        town: profile.location.town,
        area: null,
        address: null,
        serviceArea: null,
        pinLine: null,
      },
      contact: { ...profile.contact, phone: null, email: null, instagram: null },
      highlights: [],
      hours: null,
    });
    const add = screen.getByRole('button', { name: 'Add Address' });
    expect(add.parentElement?.className).toContain('flex-wrap');
    for (const button of within(add.parentElement as HTMLElement).getAllByRole('button')) {
      expect(button.className).toContain('min-h-11');
    }
  });
});

describe('the home tabs', () => {
  test('no tabs before a read', async () => {
    renderHome();
    await screen.findByLabelText('Your website');
    expect(screen.queryByRole('tablist')).toBeNull();
  });

  test('a first read lands on Your business', async () => {
    const release = deferredFetch();
    renderHome();
    await typeAndRead('svargabalimassage.com');
    await screen.findByText('Reading your website…');
    expect(screen.queryByRole('tablist')).toBeNull();
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    release(ndjson([{ type: 'final', profile }]));
    expect(await screen.findByRole('tablist', { name: 'Home' })).toBeTruthy();
    expect(selected('Your business')).toBe('true');
    expect(selected('Create Posts')).toBe('false');
    expect(screen.getByText(INTRO)).toBeTruthy();
  });

  test('a saved profile opens on Create your posts', async () => {
    await saveBrand('sen', profile);
    renderHome();
    await screen.findByRole('tablist', { name: 'Home' });
    expect(selected('Create Posts')).toBe('true');
    expect(await screen.findByRole('button', { name: 'Make 2 suggestions' })).toBeTruthy();
    expect(screen.getByText(INTRO).closest('[role="tabpanel"]')?.hasAttribute('hidden')).toBe(true);
    await openTab('Your business');
    expect(screen.getByText(INTRO)).toBeTruthy();
  });

  // Questions before Reviews (docs/specs/platform/easier-to-use).
  test('the fourth tab, Reviews, holds the review form', async () => {
    await saveBrand('sen', profile);
    renderHome();
    await screen.findByRole('tablist', { name: 'Home' });
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Your business',
      'Create Posts',
      'Questions',
      'Reviews',
    ]);
    await openTab('Reviews');
    expect(await screen.findByRole('button', { name: 'Write 2 replies' })).toBeTruthy();
  });

  // docs/specs/questions/answer-drafts, "The tabs".
  test('the third tab, Questions, holds the question form', async () => {
    await saveBrand('sen', profile);
    renderHome();
    await screen.findByRole('tablist', { name: 'Home' });
    await openTab('Questions');
    expect(await screen.findByRole('button', { name: 'Write an answer' })).toBeTruthy();
  });

  test('the tabs sit in a bar at the bottom, each with an icon', async () => {
    await saveBrand('sen', profile);
    renderHome();
    const list = await screen.findByRole('tablist', { name: 'Home' });
    const bar = list.closest('[data-tab-bar]');
    expect(bar).not.toBeNull();
    expect(bar?.className).toContain('fixed');
    expect(bar?.className).toContain('bottom-0');
    for (const tab of screen.getAllByRole('tab')) expect(tab.querySelector('svg')).not.toBeNull();
  });

  test('no bar before a business is saved', async () => {
    renderHome();
    await screen.findByLabelText('Your website');
    expect(document.querySelector('[data-tab-bar]')).toBeNull();
  });

  test('the usage line is the first line of each tab', async () => {
    await saveBrand('sen', profile);
    renderHome();
    await screen.findByRole('tablist', { name: 'Home' });
    const panels = document.querySelectorAll('[role="tabpanel"]');
    expect(panels).toHaveLength(4);
    for (const panel of panels) {
      expect(panel.firstElementChild?.getAttribute('data-testid')).toBe('usage-bar');
    }
  });

  // Changed 2026-11-20 (docs/specs/platform/friendlier-home, "It never covers
  // what the owner is typing"): the bar never hides, even while typing.
  test.each([
    ['Reviews', 'The review'],
    ['Questions', "The guest's question"],
  ])('the bar stays while a text field of %s has focus', async (tab, label) => {
    await saveBrand('sen', profile);
    renderHome();
    await screen.findByRole('tablist', { name: 'Home' });
    await openTab(tab);
    const bar = document.querySelector('[data-tab-bar]') as HTMLElement;
    expect(bar.hidden).toBe(false);
    const field = await screen.findByLabelText(label);
    act(() => field.focus());
    // Longer than the 300 ms the bar once waited before coming back.
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(bar.hidden).toBe(false);
    act(() => field.blur());
    expect(bar.hidden).toBe(false);
  });

  test('a focused text field scrolls clear of the bar, and again when the keyboard opens', async () => {
    // jsdom has no scrollIntoView: the page's scroll-padding-bottom keeps the
    // field above the bar, which a phone test checks.
    const scrolled: Element[] = [];
    const scrollIntoView = vi.fn(function (this: Element) {
      scrolled.push(this);
    });
    Element.prototype.scrollIntoView = scrollIntoView;
    try {
      await saveBrand('sen', profile);
      renderHome();
      await screen.findByRole('tablist', { name: 'Home' });
      await openTab('Questions');
      const field = await screen.findByLabelText("The guest's question");
      act(() => field.focus());
      expect(scrollIntoView).toHaveBeenLastCalledWith({ block: 'nearest' });
      expect(scrolled.at(-1)).toBe(field);
      scrollIntoView.mockClear();
      // The keyboard opening shrinks the page.
      act(() => {
        window.dispatchEvent(new Event('resize'));
      });
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest' });
      expect(scrolled.at(-1)).toBe(field);
      scrollIntoView.mockClear();
      act(() => screen.getByRole('checkbox', { name: 'Make it the final answer' }).focus());
      expect(scrollIntoView).not.toHaveBeenCalled();
    } finally {
      Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    }
  });

  test('a re-read lands on Your business and the update waits for the tab', async () => {
    await saveBrand('sen', profile);
    const made: PostBatch = {
      id: 'b1',
      ownerId: 'sen',
      createdAt: new Date().toISOString(),
      profileReadAt: profile.readAt,
      profileHash: profileHash(profile),
      promptVersion: 'posts-1',
      model: 'm',
      posts: [post({ id: 'post-1' })],
      dropped: [],
    };
    await saveBatch(made);
    const reread: Profile = {
      ...profile,
      summary: { value: 'Massage at your villa', source: profile.siteUrl },
    };
    fetchMock.mockImplementation(async (url: string) =>
      url === '/api/brand/read'
        ? ndjson([{ type: 'final', profile: reread }])
        : new Promise<Response>(() => {}),
    );
    renderHome();
    await openTab('Your business');
    fireEvent.click(await screen.findByRole('button', { name: 'Read it again' }));
    await screen.findByText(/Massage at your villa/);
    expect(selected('Your business')).toBe('true');
    expect(urls()).toEqual(['/api/brand/read']);
    await openTab('Create Posts');
    await waitFor(() => expect(urls()).toContain('/api/posts/rewrite'));
  });

  test('switching tabs keeps a running posts request alive', async () => {
    await saveBrand('sen', profile);
    let signal: AbortSignal | undefined;
    fetchMock.mockImplementation((_url: string, init: RequestInit) => {
      signal = init.signal ?? undefined;
      return new Promise<Response>(() => {});
    });
    renderHome();
    const make = (await screen.findByRole('button', {
      name: 'Make 2 suggestions',
    })) as HTMLButtonElement;
    await waitFor(() => expect(make.disabled).toBe(false));
    fireEvent.click(make);
    await waitFor(() => expect(urls()).toContain('/api/posts/plan'));
    await openTab('Your business');
    await openTab('Create Posts');
    expect(signal?.aborted).toBe(false);
  });
});

describe('a language change', () => {
  test('keeps the open tab and neither reloads nor searches again', async () => {
    await saveBrand('sen', unsearched);
    // The search answers "unavailable" at once, as without a key: nothing
    // in flight stops a second one.
    fetchMock.mockImplementation(async () =>
      Response.json({ error: 'search_unavailable' }, { status: 503 }),
    );
    const home = (locale: 'en' | 'vi') => (
      <NextIntlClientProvider locale={locale} messages={messagesFor(locale)} timeZone="UTC">
        <BrandHome ownerId="sen" name="Sen" imagesOn={false} />
      </NextIntlClientProvider>
    );
    const view = render(home('en'));
    await openTab('Your business');
    await waitFor(() => expect(urls()).toContain('/api/brand/search'));
    await new Promise((resolve) => setTimeout(resolve, 50));
    const before = fetchMock.mock.calls.length;
    view.rerender(home('vi'));
    expect(await screen.findByRole('tab', { name: 'Doanh nghiệp' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Doanh nghiệp' }).getAttribute('aria-selected')).toBe(
      'true',
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(fetchMock.mock.calls.length).toBe(before);
  });
});

describe('BrandHome and the essence search', () => {
  const GUIDE = 'https://bali.travel/batur';
  const answer = {
    searchTerms: ['hotel massage canggu'],
    moments: [{ value: 'after a Mount Batur hike', source: GUIDE }],
    placeSymbols: [],
    dropped: [],
    searchedAt: '2026-10-24T12:00:00.000Z',
    searchPromptVersion: 'search-1',
  };
  const searchCalls = () =>
    fetchMock.mock.calls.filter(([url]) => String(url) === '/api/brand/search');

  // Answers the read with a final line and the search with `search`.
  function routes(search: () => Promise<Response>) {
    fetchMock.mockImplementation((url: string) =>
      url === '/api/brand/search'
        ? search()
        : Promise.resolve(ndjson([{ type: 'final', profile: unsearched }])),
    );
  }

  test('searches after a final read and shows the additions', async () => {
    routes(async () => Response.json(answer));
    renderHome();
    await typeAndRead('svargabalimassage.com');
    await openSection('Your feeling');
    expect(await screen.findByRole('link', { name: 'seen on bali.travel' })).toBeTruthy();
    expect(screen.getByText('hotel massage canggu')).toBeTruthy();
    expect(searchCalls()).toHaveLength(1);
    const body = JSON.parse(String(searchCalls()[0]?.[1]?.body));
    expect(body).toMatchObject({ category: 'massage spa', town: 'Canggu', country: 'ID' });
    expect(body).not.toHaveProperty('name');
    await waitFor(async () => {
      const stored = await loadBrand('sen');
      expect(stored.kind === 'saved' && stored.record.profile.searchedAt).toBe(answer.searchedAt);
    });
  });

  test('shows the searching line while search runs', async () => {
    routes(() => new Promise<Response>(() => {}));
    renderHome();
    await typeAndRead('svargabalimassage.com');
    await openSection('Your feeling');
    expect(await screen.findByText('Looking up what people search for…')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Edit Your feeling' })).toBeTruthy();
  });

  test('searches once on load when searchedAt is null, and not when set', async () => {
    routes(async () => Response.json(answer));
    await saveBrand('sen', unsearched);
    renderHome();
    await openTab('Your business');
    await openSection('Your feeling');
    expect(await screen.findByText('hotel massage canggu')).toBeTruthy();
    expect(searchCalls()).toHaveLength(1);
    cleanup();
    fetchMock.mockClear();
    renderHome();
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(searchCalls()).toHaveLength(0);
  });

  test('sends one search when the load and a visibility change both ask', async () => {
    routes(() => new Promise<Response>(() => {}));
    await saveBrand('sen', unsearched);
    renderHome();
    await openTab('Your business');
    await openSection('Your feeling');
    await screen.findByText('Looking up what people search for…');
    document.dispatchEvent(new Event('visibilitychange'));
    window.dispatchEvent(new Event('online'));
    expect(searchCalls()).toHaveLength(1);
  });

  test('waits for the feeling sheet to close before merging', async () => {
    let answerSearch: (r: Response) => void = () => {};
    routes(() => new Promise<Response>((resolve) => (answerSearch = resolve)));
    await saveBrand('sen', unsearched);
    renderHome();
    await openTab('Your business');
    await openSection('Your feeling');
    fireEvent.click(await screen.findByRole('button', { name: 'Edit Your feeling' }));
    await waitFor(() => expect(searchCalls()).toHaveLength(1));
    answerSearch(Response.json(answer));
    const feeling = await screen.findByRole('group', { name: 'How guests should feel' });
    fireEvent.click(within(feeling).getByRole('button', { name: 'Remove relaxing' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('hotel massage canggu')).toBeTruthy();
    const stored = await loadBrand('sen');
    if (stored.kind !== 'saved') throw new Error('not saved');
    expect(stored.record.profile.essence.feeling).toEqual(['warm', 'cared for']);
    expect(stored.record.profile.essence.searchTerms).toEqual(['hotel massage canggu']);
  });

  test('keeps the panel on a failed search and shows the line', async () => {
    routes(async () => Response.json({ error: 'search_busy' }, { status: 503 }));
    await saveBrand('sen', unsearched);
    renderHome();
    await openTab('Your business');
    await openSection('Your feeling');
    expect(
      await screen.findByText("We couldn't look this up today. We'll try again next time."),
    ).toBeTruthy();
    expect(screen.getByText(INTRO)).toBeTruthy();
    const stored = await loadBrand('sen');
    expect(stored.kind === 'saved' && stored.record.profile.searchedAt).toBeNull();
  });

  test('shows nothing about search without a key', async () => {
    routes(async () => Response.json({ error: 'search_unavailable' }, { status: 503 }));
    await saveBrand('sen', unsearched);
    renderHome();
    await waitFor(() => expect(searchCalls()).toHaveLength(1));
    await screen.findByText(INTRO);
    await waitFor(() =>
      expect(screen.queryByText('Looking up what people search for…')).toBeNull(),
    );
    expect(screen.queryByText(/We couldn't look this up/)).toBeNull();
  });

  test('skips search without a town', async () => {
    routes(async () => Response.json(answer));
    const p = svargaProfile();
    p.location.town = null;
    await saveBrand('sen', p);
    renderHome();
    expect(await screen.findByText(INTRO)).toBeTruthy();
    expect(searchCalls()).toHaveLength(0);
  });

  test('a tab that cannot take the search lock sends no search', async () => {
    routes(async () => Response.json(answer));
    vi.stubGlobal('navigator', {
      ...navigator,
      locks: {
        request: (_name: string, _opts: unknown, fn: (lock: null) => Promise<void>) => fn(null),
      },
    });
    await saveBrand('sen', unsearched);
    renderHome();
    expect(await screen.findByText(INTRO)).toBeTruthy();
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(searchCalls()).toHaveLength(0);
    expect(screen.queryByText('Looking up what people search for…')).toBeNull();
  });
});
