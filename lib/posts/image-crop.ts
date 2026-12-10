import sharp from 'sharp';
import { IMAGE_SIZES } from './image';

// The model's tall image as Instagram takes it (docs/specs/posts/generate-images,
// "Shrinking and cropping"): a 1080×1920 story, and the post as the story's
// centred 1080×1350. Both JPEG, sRGB, with no metadata.
//
// The post of an image with a special time's touch is cut lower
// (docs/specs/posts/christmas-offer, "The post shows it too"): the image
// model puts the touch on a tray near the bottom of the story, whatever the
// request says, and the centred cut lost it. The low cut leaves the story's
// last 100 rows and its first 470.

const QUALITY = 85;
const SPARE = IMAGE_SIZES.story.height - IMAGE_SIZES.post.height;
const LOW_MARGIN = 100;
export type PostCut = 'centred' | 'low';
const POST_TOPS: Record<PostCut, number> = { centred: SPARE / 2, low: SPARE - LOW_MARGIN };

export async function storyAndPost(
  data: Uint8Array,
  cut: PostCut = 'centred',
): Promise<{ story: Buffer; post: Buffer; inWidth: number; inHeight: number }> {
  const source = sharp(data);
  const meta = await source.metadata();
  const resized = await source
    .rotate()
    .resize(IMAGE_SIZES.story.width, IMAGE_SIZES.story.height, {
      fit: 'cover',
      position: 'centre',
    })
    .toColorspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const raw = {
    raw: {
      width: resized.info.width,
      height: resized.info.height,
      channels: resized.info.channels,
    },
  };
  const [story, post] = await Promise.all([
    sharp(resized.data, raw).jpeg({ quality: QUALITY }).toBuffer(),
    sharp(resized.data, raw)
      .extract({
        left: 0,
        top: POST_TOPS[cut],
        width: IMAGE_SIZES.post.width,
        height: IMAGE_SIZES.post.height,
      })
      .jpeg({ quality: QUALITY })
      .toBuffer(),
  ]);
  return { story, post, inWidth: meta.width ?? 0, inHeight: meta.height ?? 0 };
}
