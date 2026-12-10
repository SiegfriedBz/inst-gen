import sharp from 'sharp';
import { describe, expect, test } from 'vitest';
import { storyAndPost } from '@/lib/posts/image-crop';
import { bandedPng, rowColour } from './helpers/images';

describe('storyAndPost', () => {
  test('a 1536×2752 PNG becomes a 1080×1920 story and a 1080×1350 post', async () => {
    const out = await storyAndPost(await bandedPng());
    expect(await sharp(out.story).metadata()).toMatchObject({
      format: 'jpeg',
      width: 1080,
      height: 1920,
    });
    expect(await sharp(out.post).metadata()).toMatchObject({
      format: 'jpeg',
      width: 1080,
      height: 1350,
    });
    expect([out.inWidth, out.inHeight]).toEqual([1536, 2752]);
  });

  test('the post is the story centre', async () => {
    const out = await storyAndPost(await bandedPng());
    // The story keeps the red and blue bands; the post's 285-row trim drops
    // most of them, so its first and last rows are still red and blue only
    // if the crop is centred: a top-aligned crop would end in green.
    const storyTop = await rowColour(out.story, 0);
    expect(storyTop.r).toBeGreaterThan(200);
    const postTop = await rowColour(out.post, 0);
    const postBottom = await rowColour(out.post, 1349);
    const postMiddle = await rowColour(out.post, 675);
    // Bands are 384 story rows high (1920 / 5); 285 trimmed leaves 99 of each.
    expect(postTop.r).toBeGreaterThan(200);
    expect(postBottom.b).toBeGreaterThan(200);
    expect(postMiddle.g).toBeGreaterThan(200);
    const justInside = await rowColour(out.post, 120);
    expect(justInside.g).toBeGreaterThan(200);
  });

  // docs/specs/posts/christmas-offer, "The post shows it too": the post of an
  // image with a Christmas touch is cut lower, 470 rows down the story, so it
  // keeps the tray near the bottom, and leaves the story's last 100 rows.
  test('a low post starts 470 rows down the story', async () => {
    const out = await storyAndPost(await bandedPng(), 'low');
    expect(await sharp(out.post).metadata()).toMatchObject({ width: 1080, height: 1350 });
    // The story is the same, whatever the post's cut.
    expect((await rowColour(out.story, 0)).r).toBeGreaterThan(200);
    // The red band ends at story row 384: the post starts below it, in green.
    const top = await rowColour(out.post, 0);
    expect(top.g).toBeGreaterThan(200);
    expect(top.r).toBeLessThan(80);
    // The blue band starts at story row 1536, the post's row 1066.
    expect((await rowColour(out.post, 1050)).g).toBeGreaterThan(200);
    expect((await rowColour(out.post, 1082)).b).toBeGreaterThan(200);
    expect((await rowColour(out.post, 1349)).b).toBeGreaterThan(200);
  });

  test('metadata is stripped', async () => {
    const withExif = await sharp(await bandedPng())
      .withMetadata({ exif: { IFD0: { Copyright: 'someone' } } })
      .jpeg()
      .toBuffer();
    const out = await storyAndPost(new Uint8Array(withExif));
    expect((await sharp(out.story).metadata()).exif).toBeUndefined();
    expect((await sharp(out.post).metadata()).exif).toBeUndefined();
  });

  test('an off-ratio JPEG input', async () => {
    const square = await sharp({
      create: { width: 1024, height: 1024, channels: 3, background: '#a08060' },
    })
      .jpeg()
      .toBuffer();
    const out = await storyAndPost(new Uint8Array(square));
    expect(await sharp(out.story).metadata()).toMatchObject({ width: 1080, height: 1920 });
    expect(await sharp(out.post).metadata()).toMatchObject({ width: 1080, height: 1350 });
    expect([out.inWidth, out.inHeight]).toEqual([1024, 1024]);
  });

  test('a non-image throws', async () => {
    await expect(storyAndPost(new Uint8Array([1, 2, 3]))).rejects.toThrow();
  });
});
