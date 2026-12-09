import sharp from 'sharp';
import type { ImageFile, ImageModel } from '@/lib/ai/image-model';

// A plain 1536×2752 PNG, the size Nano Banana 2.1 returns.
export async function tallPng(): Promise<Uint8Array> {
  const png = await sharp({
    create: { width: 1536, height: 2752, channels: 3, background: '#b08a60' },
  })
    .png()
    .toBuffer();
  return new Uint8Array(png);
}

// A 1536×2752 PNG, as Nano Banana 2.1 returns: red in the top fifth, blue in
// the bottom fifth, green between.
export async function bandedPng(): Promise<Uint8Array> {
  const width = 1536;
  const height = 2752;
  const band = Math.round(height / 5);
  const solid = (h: number, r: number, g: number, b: number) =>
    sharp({ create: { width, height: h, channels: 3, background: { r, g, b } } })
      .png()
      .toBuffer();
  const [top, bottom] = await Promise.all([solid(band, 255, 0, 0), solid(band, 0, 0, 255)]);
  const out = await sharp({
    create: { width, height, channels: 3, background: { r: 0, g: 255, b: 0 } },
  })
    .composite([
      { input: top, top: 0, left: 0 },
      { input: bottom, top: height - band, left: 0 },
    ])
    .png()
    .toBuffer();
  return new Uint8Array(out);
}

// The colour of the middle pixel of a row of a JPEG.
export async function rowColour(jpeg: Buffer, row: number) {
  const { data, info } = await sharp(jpeg).raw().toBuffer({ resolveWithObject: true });
  const i = (row * info.width + Math.floor(info.width / 2)) * info.channels;
  return { r: data[i], g: data[i + 1], b: data[i + 2] };
}

// An image model that answers what `answer` gives, and remembers each prompt.
export function fakeImageModel(
  answer: (prompt: string, signal: AbortSignal) => Promise<ImageFile | null>,
): ImageModel & { prompts: string[] } {
  const prompts: string[] = [];
  return {
    prompts,
    makeImage(prompt, signal) {
      prompts.push(prompt);
      return answer(prompt, signal);
    },
  };
}
