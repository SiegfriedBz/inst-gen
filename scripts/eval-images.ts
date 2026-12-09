// Makes the six images of saved fixtures with the real image model, and
// writes each story and post crop under .superpowers/eval-images/<slug>/,
// outside git, for the developer to judge against the spec's rubric
// (docs/specs/posts/generate-images, "Tests and evaluation"). The posts come
// from the fixture's recorded plan, so no text call is made; the set-ups are
// dealt with the slug's seed, as eval:posts recorded them.
// ⚠️ It spends about $0.30 of the prepaid image balance per fixture. A slug
// is required, so it never spends by accident.
//
// With --christmas, the posts are posts-christmas.json's, replayed with the
// fixture's Christmas offer, its recent posts and the seed "<slug>:christmas",
// as eval:posts --christmas made them: two images, about $0.10 a fixture
// (docs/specs/posts/christmas-offer, "Testing it"). --dry prints each image
// request in full and spends nothing; it needs no key.
//
// Usage: pnpm eval:images <slug…> [--christmas] [--dry]
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { geminiImageModel, IMAGE_MODEL, IMAGE_USD } from '@/lib/ai/image-model';
import { replayTextModel } from '@/lib/ai/replay';
import {
  CACHE_DIR,
  FIXTURES_DIR,
  fixtureChristmasOffer,
  fixtureProfile,
  fixtureRecent,
  loadFixture,
  replayOf,
} from '@/lib/brand/fixtures';
import type { Post } from '@/lib/posts/batch';
import type { ImageLog } from '@/lib/posts/image-log';
import { IMAGE_PROMPT_VERSION, imagePrompt } from '@/lib/posts/image-prompt';
import { makePostImage } from '@/lib/posts/image-run';
import { streamPlan } from '@/lib/posts/run';
import { castLine, seededRandom } from '@/lib/posts/setup';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const args = process.argv.slice(2);
const christmas = args.includes('--christmas');
const dry = args.includes('--dry');
const slugs = args.filter((a) => !a.startsWith('--'));
if (slugs.length === 0) {
  console.error(
    'Usage: pnpm eval:images <slug…> [--christmas] [--dry] (about $0.30 per slug, $0.10 with --christmas)',
  );
  process.exit(1);
}
const apiKey = process.env.GOOGLE_IMAGE_API_KEY;
if (!dry && !apiKey) {
  console.error('GOOGLE_IMAGE_API_KEY is not set (.env.local)');
  process.exit(1);
}
const model = dry || !apiKey ? null : geminiImageModel(apiKey);
const FILE = christmas ? 'posts-christmas.json' : 'posts.json';
const OUT = join('.superpowers', 'eval-images');

async function recordedPosts(slug: string): Promise<{ posts: Post[]; staffLook?: string }> {
  const dir = join(FIXTURES_DIR, slug);
  const fixture = loadFixture(dir);
  const recorded = christmas ? fixture.postsChristmas : fixture.posts;
  if (!recorded) throw new Error(`no ${FILE} for ${slug}`);
  // With the cached photos, so the therapists' look the read saw is kept.
  const profile = await fixtureProfile(dir, { imageCache: join(CACHE_DIR, slug) });
  const text = replayTextModel(recorded.recording, replayOf(recorded));
  const body = christmas
    ? { profile, recent: fixtureRecent(slug, true), offer: fixtureChristmasOffer(profile) }
    : { profile, recent: [] };
  for await (const line of streamPlan(
    body,
    { model: text, random: seededRandom(christmas ? `${slug}:christmas` : slug) },
    new AbortController().signal,
  )) {
    if (line.type === 'error') throw new Error(line.code);
    if (line.type === 'final') {
      return { posts: line.result.posts, staffLook: profile.staffLook?.value };
    }
  }
  throw new Error('no final line');
}

let spent = 0;
for (const slug of slugs) {
  try {
    // Without the saved site photos the replayed read drops what it saw in
    // them, the therapists' look among them: no image is made so, since its
    // clothes would be the model's (docs/specs/posts/christmas-offer, journal).
    if (!existsSync(join(CACHE_DIR, slug))) {
      const missing = `${CACHE_DIR}/${slug} is missing: the therapists' look would be dropped; copy it from another checkout`;
      if (model) throw new Error(missing);
      console.log(`\n${slug} · ⚠️ ${missing}`);
    }
    const { posts, staffLook } = await recordedPosts(slug);
    if (!model) {
      console.log(`\n${slug} · ${posts.length} image requests, none sent`);
      for (const [i, post] of posts.entries()) {
        console.log(`  ${i + 1}. ${post.scene} · ${post.setup?.light ?? 'day'}`);
        console.log(`     ${imagePrompt(post.imagePrompt, undefined, post.setup, staffLook)}`);
      }
      continue;
    }
    const dir = join(OUT, slug);
    mkdirSync(dir, { recursive: true });
    const started = Date.now();
    const logs: ImageLog[] = [];
    const outcomes = await Promise.all(
      posts.map((post) =>
        makePostImage(
          {
            postId: post.id,
            imagePrompt: post.imagePrompt,
            scene: post.scene,
            first: true,
            ...(post.setup ? { setup: post.setup } : {}),
            ...(staffLook ? { staffLook } : {}),
          },
          'eval',
          { model, log: (entry) => logs.push(entry) },
          new AbortController().signal,
        ),
      ),
    );
    console.log(`\n${slug} · ${Date.now() - started} ms for ${posts.length} images`);
    for (const [i, out] of outcomes.entries()) {
      const log = logs.find((l) => l.postId === posts[i].id);
      spent += log?.usd ?? 0;
      if (out.ok) {
        writeFileSync(join(dir, `${i + 1}-story.jpg`), Buffer.from(out.response.story, 'base64'));
        writeFileSync(join(dir, `${i + 1}-post.jpg`), Buffer.from(out.response.post, 'base64'));
      }
      console.log(
        `  ${i + 1}. ${posts[i].scene.padEnd(9)} ${String(log?.modelMs ?? '-').padStart(6)} ms  ` +
          `in ${log?.size ?? '-'}  story ${log?.storyBytes ?? '-'} B  post ${log?.postBytes ?? '-'} B  ` +
          `${out.ok ? 'ok' : out.code}`,
      );
      const setup = posts[i].setup;
      if (setup) {
        console.log(`     ${setup.treatment ?? 'A massage'} · ${castLine(setup, staffLook)}`);
      }
      console.log(`     ${posts[i].imagePrompt}`);
    }
  } catch (error) {
    console.log(
      `${slug.padEnd(24)}ERROR ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

console.log(
  `\nimages eval: ${slugs.length} fixture(s) · ${FILE} · prompt ${IMAGE_PROMPT_VERSION} · model ${IMAGE_MODEL} · ${model ? `about $${spent.toFixed(2)} spent ($${IMAGE_USD} an image)` : 'dry run, nothing spent'}`,
);
