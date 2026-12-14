// Plans posts for saved fixtures with the real Gemini, and prints each batch
// with code's checks, for the developer to judge against the spec's rubric
// (docs/specs/posts/generate-copy, "Tests and evaluation"). The profile comes
// from the fixture's recorded brand read and search, so only the plan spends
// quota: 1 Gemini request per fixture, from the app's daily pool, and 1 more
// for each post asked again because its text named another part of the body
// than its image (docs/specs/posts/text-fits-image), or its answer described
// its photo, ended on no wink or held a sentence past 12 words
// (docs/specs/posts/answer-wink). A few slugs at a time; never on a pilot
// day.
//
// --record keeps every posts call of the step, in order: the first is the
// recording, the rest its second requests, so a replay makes no request. A
// step with a call that was cut is not saved: run it again.
//
// With --offer, each plan carries the fixture's offer (fixtureOffer: 10% off
// its first two treatments) and --record saves it as posts-offer.json
// (docs/specs/posts/special-offer, "Checked with the real model").
//
// The image set-ups are dealt with a seed from the slug ("<slug>:offer" with
// --offer), so a replay of the recording deals the same ones
// (docs/specs/posts/varied-images).
//
// With --replay, the plan recorded for each fixture (posts.json, or
// posts-offer.json with --offer) goes through today's checks and is printed,
// with no request (docs/specs/posts/marketing-copy); --record with it is an
// error.
//
// With --new-texts, the plan recorded for each fixture (posts.json) is
// replayed to its two checked posts, and the first gets new texts from the
// real Gemini, the second as the other post: 1 Flash-Lite request per fixture
// (docs/specs/platform/easier-to-use). --record saves the call as
// new-texts.json; --replay prints it through today's checks, with no request.
//
// With --christmas, each plan carries the fixture's Christmas offer
// (fixtureChristmasOffer: 10% off its first two treatments, until 14 December),
// with the seed "<slug>:christmas", and --record saves it as
// posts-christmas.json (docs/specs/posts/christmas-offer, "Testing it").
//
// With --second, the fixture's recorded first call (its plan, or its new
// texts with --new-texts) is replayed, and the real Gemini is asked for its
// second requests alone: 1 request for each post asked again, none for the
// plan (docs/specs/posts/answer-wink, amended after the second posts-29
// recordings). --record saves the recording with the new second requests
// after it; when no second request is needed, it saves the first call alone,
// and a replay needs none. Refused with --replay, and for a recording of
// another prompt version or model.
//
// Usage: pnpm eval:posts [slug…] [--record | --replay] [--second] [--offer | --christmas | --new-texts] [--model=<id>]
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  type Recording,
  recordingTextModel,
  replayFirstPosts,
  replayTextModel,
} from '@/lib/ai/replay';
import { geminiTextModel, TEXT_MODELS, type TextModel } from '@/lib/ai/text-model';
import {
  FIXTURES_DIR,
  fixtureChristmasOffer,
  fixtureOffer,
  fixtureProfile,
  fixtureRecent,
  loadFixture,
  type PostsFixture,
  postsFixture,
  replayOf,
} from '@/lib/brand/fixtures';
import type { PlanResult } from '@/lib/posts/batch';
import { paragraphsOf } from '@/lib/posts/paragraphs';
import { promptVersionFor, streamNewTexts, streamPlan } from '@/lib/posts/run';
import { seededRandom, setupLine } from '@/lib/posts/setup';
import { sentenceWords } from '@/lib/posts/variety';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');

const DEFAULT_SLUGS = ['sen', 'svarga'];
const args = process.argv.slice(2);
const record = args.includes('--record');
const withOffer = args.includes('--offer');
const replay = args.includes('--replay');
const newTexts = args.includes('--new-texts');
const christmas = args.includes('--christmas');
const second = args.includes('--second');
if (christmas && (withOffer || newTexts)) {
  console.error('--christmas is a plan of its own: not with --offer or --new-texts.');
  process.exit(1);
}
// The plan's offer, its recording and its seed.
const variant = withOffer ? 'offer' : christmas ? 'christmas' : null;
const FILE = variant ? `posts-${variant}.json` : 'posts.json';
if (replay && record) {
  console.error('--replay makes no request: there is nothing to record.');
  process.exit(1);
}
if (replay && second) {
  console.error('--replay makes no request: --second asks the second requests.');
  process.exit(1);
}
if (newTexts && withOffer) {
  console.error('--new-texts starts from posts.json, a plan without the offer.');
  process.exit(1);
}
// A replay never reads a site: the brand read's recording is empty.
const NO_BRAND_READ: Recording = {
  modelId: 'replay',
  promptVersion: 'replay',
  partials: [],
  final: {},
};
const modelId =
  args.find((a) => a.startsWith('--model='))?.slice('--model='.length) ?? TEXT_MODELS.posts;
const wanted = args.filter((a) => !a.startsWith('--'));
const slugs = wanted.length > 0 ? wanted : DEFAULT_SLUGS;

function print(result: PlanResult): void {
  for (const [i, post] of result.posts.entries()) {
    console.log(
      `\n  ${i + 1}. ${post.type} · ${post.scene} · ${post.topic}${post.offer ? ' · OFFER' : ''}`,
    );
    console.log(post.caption.replace(/^/gm, '     '));
    // What docs/specs/posts/short-captions scores: paragraphs, length, the
    // longest sentence.
    const longest = Math.max(0, ...sentenceWords(post.caption));
    console.log(
      `     shape: ${paragraphsOf(post.caption).length} paragraphs · ${post.caption.length} chars · longest sentence ${longest} words`,
    );
    // The lines under the caption, each on its own line (docs/specs/posts/clear-structure).
    console.log(post.cta.replace(/^/gm, '     '));
    console.log(`     ${post.hashtags.map((t) => `#${t}`).join(' ')}`);
    console.log(`     alt: ${post.altText}`);
    if (post.setup) console.log(`     set-up: ${setupLine(post.setup)}`);
    if (post.setup?.hook) console.log(`     hook: ${post.setup.hook}`);
    if (post.setup?.question) console.log(`     question: ${post.setup.question}`);
    // Its reason to book and its fact (docs/specs/posts/reasons-to-book).
    if (post.setup?.reason) console.log(`     reason: ${post.setup.reason}`);
    if (post.setup?.fact) console.log(`     fact: ${post.setup.fact}`);
    console.log(`     image: ${post.imagePrompt}`);
    for (const flag of post.unchecked) console.log(`     ⚠ ${flag.kind}: ${flag.text}`);
    // The story text and its length as code counts it (docs/specs/posts/story-text).
    if (post.storyText) console.log(`     story (${post.storyText.length}): ${post.storyText}`);
    else console.log('     story: none');
    for (const flag of post.storyUnchecked ?? []) {
      console.log(`     ⚠ story ${flag.kind}: ${flag.text}`);
    }
  }
  for (const d of result.dropped) console.log(`  dropped ${d.field}: ${d.reason}`);
}

// The requests made to the real model, second requests and cut calls included.
let requests = 0;

// With --second, the recorded first call to replay: one of today's prompt
// and model, or its second requests would follow another first answer.
function firstCall(
  recorded: PostsFixture | null | undefined,
  file: string,
  profile: Awaited<ReturnType<typeof fixtureProfile>>,
): Recording | undefined {
  if (!second) return undefined;
  if (!recorded) throw new Error(`no ${file} to start from`);
  if (recorded.promptVersion !== promptVersionFor(profile) || recorded.modelId !== modelId) {
    throw new Error(
      `${file} was recorded with ${recorded.promptVersion} by ${recorded.modelId}: record it whole`,
    );
  }
  return recorded.recording;
}

// The real model, every posts call kept in order and every one started
// counted: a call that was cut is started and never kept. With `first`, that
// recording answers the first posts call, with no request, and is kept first.
function recorder(profile: Awaited<ReturnType<typeof fixtureProfile>>, first?: Recording) {
  const calls: Recording[] = [];
  let started = 0;
  const inner = recordingTextModel(
    geminiTextModel({ postsModelId: modelId }),
    { modelId, promptVersion: promptVersionFor(profile) },
    () => {},
    () => {},
    (r) => {
      calls.push(r);
    },
  );
  // Why a call was cut: a second request that fails never fails its step,
  // so the run doesn't say.
  const watched = <S extends { final: Promise<unknown> }>(stream: S): S => {
    stream.final.catch((error: unknown) => {
      const cause = error instanceof Error && error.cause instanceof Error ? error.cause : null;
      console.log(
        `  ⚠ posts call cut: ${error instanceof Error ? error.message : String(error)}${cause ? ` (${cause.message})` : ''}`,
      );
    });
    return stream;
  };
  const model: TextModel = {
    ...inner,
    streamPostPlan(input, signal) {
      started += 1;
      requests += 1;
      return watched(inner.streamPostPlan(input, signal));
    },
    streamPostRewrite(input, signal) {
      started += 1;
      requests += 1;
      return watched(inner.streamPostRewrite(input, signal));
    },
  };
  // The fixture to save: none when a call was cut.
  const fixture = () => {
    if (started !== calls.length) {
      throw new Error(`${started - calls.length} posts call(s) cut: not saved, run it again`);
    }
    return postsFixture(modelId, promptVersionFor(profile), first ? [first, ...calls] : calls);
  };
  return { model: first ? replayFirstPosts(first, model) : model, fixture };
}

// The recorded plan's posts, as an attempt keeps them, with no request.
async function replayedPlan(
  dir: string,
  slug: string,
  profile: Awaited<ReturnType<typeof fixtureProfile>>,
): Promise<PlanResult> {
  const recorded = loadFixture(dir).posts;
  if (!recorded) throw new Error('no posts.json to start from');
  let result: PlanResult | null = null;
  for await (const line of streamPlan(
    { profile, recent: fixtureRecent(slug, false) },
    {
      model: replayTextModel(NO_BRAND_READ, replayOf(recorded)),
      modelId: recorded.modelId,
      random: seededRandom(slug),
    },
    new AbortController().signal,
  )) {
    if (line.type === 'final') result = line.result;
  }
  if (!result || result.posts.length < 2)
    throw new Error('posts.json replays to fewer than 2 posts');
  return result;
}

// New texts for the recorded plan's first post, the second as the other.
async function writeNewTexts(slug: string, dir: string): Promise<void> {
  const started = Date.now();
  const profile = await fixtureProfile(dir);
  versions.add(promptVersionFor(profile));
  const plan = await replayedPlan(dir, slug, profile);
  const [post, other] = plan.posts;
  const recorded = replay || second ? loadFixture(dir).newTexts : null;
  const replayed = replay ? recorded : null;
  if (replay && !replayed) throw new Error('no new-texts.json to replay');
  const real = replayed ? null : recorder(profile, firstCall(recorded, 'new-texts.json', profile));
  const model = replayed ? replayTextModel(NO_BRAND_READ, replayOf(replayed)) : real?.model;
  if (!model) throw new Error('no model');
  let result: PlanResult | null = null;
  let failed = '';
  let cause = '';
  for await (const line of streamNewTexts(
    { profile, post, other },
    {
      model,
      modelId: replayed?.modelId ?? modelId,
      // The new fact, the same on a replay.
      random: seededRandom(`${slug}:texts`),
      log: (entry) => {
        cause = entry.error ?? '';
      },
    },
    new AbortController().signal,
  )) {
    if (line.type === 'error') failed = line.code;
    if (line.type === 'final') result = line.result;
  }
  if (failed) throw new Error(cause ? `${failed}: ${cause}` : failed);
  if (!result) throw new Error('no final line');
  console.log(`\n${slug} · new texts · before`);
  print({ ...plan, posts: [post], dropped: [] });
  console.log(`\n${slug} · new texts · after, ${Date.now() - started} ms`);
  print(result);
  if (record && real) {
    writeFileSync(join(dir, 'new-texts.json'), `${JSON.stringify(real.fixture(), null, 2)}\n`);
  }
}

let made = 0;
// posts-20 for a business that comes to its guests, posts-19 for any other.
const versions = new Set<string>();
for (const slug of slugs) {
  const dir = join(FIXTURES_DIR, slug);
  const started = Date.now();
  try {
    if (newTexts) {
      await writeNewTexts(slug, dir);
      made++;
      continue;
    }
    const profile = await fixtureProfile(dir);
    versions.add(promptVersionFor(profile));
    const fixture = replay || second ? loadFixture(dir) : null;
    const recorded = withOffer
      ? fixture?.postsOffer
      : christmas
        ? fixture?.postsChristmas
        : fixture?.posts;
    const replayed = replay ? recorded : null;
    if (replay && !replayed) throw new Error(`no ${FILE} to replay`);
    const real = replayed ? null : recorder(profile, firstCall(recorded, FILE, profile));
    const model = replayed ? replayTextModel(NO_BRAND_READ, replayOf(replayed)) : real?.model;
    if (!model) throw new Error('no model');
    let result: PlanResult | null = null;
    let failed = '';
    let cause = '';
    const offer = withOffer
      ? fixtureOffer(profile)
      : christmas
        ? fixtureChristmasOffer(profile)
        : undefined;
    if (offer) console.log(`\n${slug} · offer: ${JSON.stringify(offer)}`);
    for await (const line of streamPlan(
      { profile, recent: fixtureRecent(slug, variant !== null), offer },
      {
        model,
        modelId: replayed?.modelId ?? modelId,
        random: seededRandom(variant ? `${slug}:${variant}` : slug),
        // The run's log says why a plan failed.
        log: (entry) => {
          cause = entry.error ?? '';
        },
      },
      new AbortController().signal,
    )) {
      if (line.type === 'error') failed = line.code;
      if (line.type === 'final') result = line.result;
    }
    // The run logs once its stream is done, after the error line.
    if (failed) throw new Error(cause ? `${failed}: ${cause}` : failed);
    if (!result) throw new Error('no final line');
    made++;
    console.log(`\n${slug} · ${Date.now() - started} ms · ${result.posts.length} posts`);
    print(result);
    if (record && real) {
      writeFileSync(join(dir, FILE), `${JSON.stringify(real.fixture(), null, 2)}\n`);
    }
  } catch (error) {
    console.log(
      `${slug.padEnd(24)}ERROR ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

console.log(
  `\nposts eval: ${made}/${slugs.length} made · prompt ${[...versions].join(', ')} · model ${modelId}${replay ? ' · replayed, no request' : ` · ${requests} request(s)`}`,
);
