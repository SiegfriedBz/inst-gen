import { z } from 'zod';
import { type Profile, profileSchema, upgradeProfile } from '@/lib/brand/profile';
import { type Offer, offerFits, offerSchema } from './offer';
import { SCENES } from './scene';
import { REASONS, setupSchema } from './setup';

// A batch of posts made from the brand profile
// (docs/specs/posts/generate-copy/spec.md). One set of schemas serves the
// model's answer, the routes' bodies and lines, and the phone's store.

export const POST_TYPES = ['offer', 'moment', 'local', 'ritual', 'tip', 'proof'] as const;
export type PostType = (typeof POST_TYPES)[number];

export { SCENES, type Scene } from './scene';

export const POSTS_LIMITS = {
  // Two suggestions an attempt (docs/specs/posts/two-suggestions).
  posts: 2,
  // An attempt saved before that holds six: it still loads and updates.
  savedPosts: 6,
  perType: 2,
  perScene: 2,
  firstLineChars: 125,
  // At most three short paragraphs, the hook counted, and what the model is
  // asked for (docs/specs/posts/short-captions).
  paragraphs: 3,
  sentenceWords: 15,
  // The answer's two sentences, asked shorter than the 15 code records: the
  // first posts-18 run wrote up to 19 (amended 2026-11-12).
  sentenceAsked: 12,
  captionMin: 80,
  captionAsked: 280,
  // Code's cut, at the last full sentence before it.
  captionMax: 400,
  hashtagsMin: 3,
  hashtags: 5,
  altTextChars: 125,
  imagePromptWords: 80,
  topicWords: 12,
  recent: 12,
  // The story text (docs/specs/posts/story-text): code's limit, counted with
  // `.length`, and what the model is asked for.
  storyChars: 120,
  storyAsked: 60,
  // At most, a story text's words, an offer post's aside: more is recorded
  // (docs/specs/posts/short-captions, amended 2026-11-12).
  storyWords: 10,
  // A spa's flowers, exactly; any other business's emoji, at most
  // (docs/specs/posts/short-captions, amended 2026-11-10).
  captionFlowers: 2,
  storyFlowers: 1,
  otherEmoji: 2,
  otherStoryEmoji: 1,
} as const;

const text = z.string().min(1);

// What code flagged in a caption, for the owner to check before posting;
// `part` when a text names another part of the body than its image shows
// (docs/specs/posts/text-fits-image, "The note").
export const FLAG_KINDS = ['price', 'duration', 'banned', 'firstLine', 'offer', 'part'] as const;
const flagSchema = z.object({ kind: z.enum(FLAG_KINDS), text: z.string() });
export type Flag = z.infer<typeof flagSchema>;

const droppedSchema = z.object({ field: text, reason: text });
export type Dropped = z.infer<typeof droppedSchema>;

// A cleaned hashtag: letters with their accents and digits, no `#`.
export const HASHTAG = /^[\p{L}\p{M}\p{N}]+$/u;

export const postSchema = z.object({
  id: text,
  type: z.enum(POST_TYPES),
  topic: text,
  scene: z.enum(SCENES),
  caption: text,
  cta: z.string(),
  hashtags: z.array(z.string().regex(HASHTAG)).max(POSTS_LIMITS.hashtags),
  altText: z.string().max(POSTS_LIMITS.altTextChars),
  imagePrompt: text,
  unchecked: z.array(flagSchema),
  // The owner's editor (docs/specs/posts/editor-download). Absent on posts
  // saved before it: not edited, nothing to check, the batch's profileHash.
  edited: z.boolean().optional(),
  altToCheck: z.boolean().optional(),
  profileHash: z.string().optional(),
  // When the owner saved its two images and copied its text, today
  // (docs/specs/platform/friendlier-home, "Saved and copied"). Absent on
  // posts saved before it.
  savedAt: z.iso.datetime().optional(),
  copiedAt: z.iso.datetime().optional(),
  // One of the two posts that carry the batch's special offer
  // (docs/specs/posts/special-offer). Absent on every other post.
  offer: z.literal(true).optional(),
  // What code set up for its image (docs/specs/posts/varied-images). Absent
  // on posts saved before it.
  setup: setupSchema.optional(),
  // A short version of the caption for the story, and its flags
  // (docs/specs/posts/story-text). Absent on posts saved before it, and when
  // code's checks left none.
  // `.length`, as code cuts it: zod's max counts code points, an emoji as 1.
  storyText: z
    .string()
    .min(1)
    .refine((text) => text.length <= POSTS_LIMITS.storyChars)
    .optional(),
  storyUnchecked: z.array(flagSchema).optional(),
});
export type Post = z.infer<typeof postSchema>;

// What a route's final line carries.
export const planResultSchema = z.object({
  posts: z.array(postSchema).max(POSTS_LIMITS.savedPosts),
  dropped: z.array(droppedSchema),
  promptVersion: text,
  model: text,
  profileHash: text,
  // The special offer the batch was made with, if any.
  offer: offerSchema.optional(),
});
export type PlanResult = z.infer<typeof planResultSchema>;

export const batchSchema = planResultSchema.extend({
  id: text,
  ownerId: text,
  createdAt: z.iso.datetime(),
  profileReadAt: z.iso.datetime(),
});
export type PostBatch = z.infer<typeof batchSchema>;

// What the model fills in: no limits, as for the brand read; code checks it
// (lib/posts/checks.ts).
const loose = z.string();

export const modelPostPlanSchema = z.object({
  posts: z.array(
    z.object({
      type: loose,
      topic: loose,
      scene: loose,
      caption: loose,
      hashtags: z.array(loose),
      altText: loose,
      imagePrompt: loose,
      storyText: loose,
    }),
  ),
});
export type ModelPostPlan = z.infer<typeof modelPostPlanSchema>;
export type ModelPost = ModelPostPlan['posts'][number];

export const modelRewriteSchema = z.object({
  posts: z.array(
    z.object({
      id: loose,
      caption: loose,
      hashtags: z.array(loose),
      altText: loose,
      storyText: loose,
    }),
  ),
});
export type ModelRewrite = z.infer<typeof modelRewriteSchema>;

// A recent post's reason to book, when it had one, so the next attempts move
// on to others (docs/specs/posts/reasons-to-book).
const recentSchema = z.object({
  type: z.enum(POST_TYPES),
  topic: text,
  reason: z.enum(REASONS).optional(),
});
export type RecentPost = z.infer<typeof recentSchema>;

// The profile a page sends: one loaded before a schema change sends an older
// version, read as today's (docs/specs/questions/first-answer, final review).
const sentProfile = z.preprocess(upgradeProfile, profileSchema);

// An offer names only the profile's treatments (docs/specs/posts/special-offer).
const offerFitsProfile = (body: { profile: Profile; offer?: Offer }) =>
  !body.offer || offerFits(body.offer, body.profile);
const OFFER_UNKNOWN = { message: 'the offer names an unknown treatment', path: ['offer'] };

export const planBodySchema = z
  .object({
    profile: sentProfile,
    recent: z.array(recentSchema).max(POSTS_LIMITS.recent),
    offer: offerSchema.optional(),
  })
  .refine(offerFitsProfile, OFFER_UNKNOWN);
export type PlanBody = z.infer<typeof planBodySchema>;

// Whole posts, so a post the model leaves out keeps what it had.
export const rewriteBodySchema = z
  .object({
    profile: sentProfile,
    posts: z.array(postSchema).min(1).max(POSTS_LIMITS.savedPosts),
    offer: offerSchema.optional(),
  })
  .refine(offerFitsProfile, OFFER_UNKNOWN);
export type RewriteBody = z.infer<typeof rewriteBodySchema>;

// One post and the attempt's other, whose words the new ones mustn't repeat
// (docs/specs/platform/easier-to-use, "New texts for a suggestion").
export const newTextsBodySchema = z
  .object({
    profile: sentProfile,
    post: postSchema,
    other: postSchema.optional(),
    offer: offerSchema.optional(),
  })
  .refine(offerFitsProfile, OFFER_UNKNOWN);
export type NewTextsBody = z.infer<typeof newTextsBodySchema>;

export const POSTS_ERROR_CODES = [
  'invalid_profile',
  'model_busy',
  'model_timeout',
  'model_failed',
] as const;
export type PostsErrorCode = (typeof POSTS_ERROR_CODES)[number];

export const POSTS_ERROR_STATUS: Record<PostsErrorCode, number> = {
  invalid_profile: 400,
  model_busy: 503,
  model_timeout: 504,
  model_failed: 502,
};
