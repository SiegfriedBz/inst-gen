import { BANNED_WORDS } from './banned';
import { POSTS_LIMITS } from './batch';
import { FLOWERS } from './emoji';
import {
  ALT_RULES,
  emojiRule,
  HASHTAG_RULES,
  IMAGE_RULES,
  offerRules,
  rewriteOfferRules,
} from './prompt';
import { samplesText } from './samples';
import type { Reason } from './setup';

// The posts' prompts for a business that comes to its guests
// (docs/specs/posts/reasons-to-book, "What the model gets"): what a post is
// for before any rule, the five reasons to book code deals, the caption, fact
// and story rules, five sample posts of a made-up business, and the image
// rules unchanged. Every other business keeps lib/posts/prompt.ts's prompt,
// posts-19 since docs/specs/posts/normal-bodies. Bump the version with every
// change, so eval verdicts trace back to it: posts-21 since
// docs/specs/posts/clear-structure (two paragraphs, no fact, the app's lines);
// posts-22 since docs/specs/posts/christmas-offer (a Christmas offer's rules,
// in the user text); posts-24 since docs/specs/posts/text-fits-image (each
// post's part of the body in plain words, for every reason and for the story
// text), the other businesses' prompt having taken posts-23; posts-25 since
// docs/specs/posts/christmas-code (the Christmas rules of the user text: never
// Christmas, a code or the last day from the model); posts-27 since
// docs/specs/posts/answer-wink (the answer ends on a wink, never on what the
// photo shows; stayIn's answer rule goes), the other businesses' prompt
// having taken posts-26; posts-28 after its first recordings (a plain result
// is no wink, and a wink reads right at a glance; a second request for the
// photo names the words to leave out); posts-29 amended for couple posts and
// long first sentences (a couple post's wink is about the two of them; the
// treatment named only within 12 words).
export const REASONS_PROMPT_VERSION = 'posts-29';

const GOAL = `Who reads these posts: a tourist or expat near the business, on their phone, often in their hotel room, apartment or villa. What a post is for: it makes them want a massage today from this business, which comes to them, so they message it. Its edge over any spa: the guest never leaves their room, with no taxi there and back and nothing to get dressed for afterwards.`;

// `partFrom` says where a post finds the part of the body its image shows:
// its line under "### Reasons" in a plan, its "bodyPart" in a caption update
// and new texts. Every reason whose question names a part takes it from
// there (docs/specs/posts/text-fits-image, "What the model is told").
// firstNight lost its own list; laptop still names the parts code can deal
// it, the arms and the hands among them, as the words to use and not as a
// choice: its three posts-24 questions named the arms and hands, 3 of 3.
const reasonRules = (
  intro: string,
  partFrom: string,
) => `${intro} Each post sells its reason, to the guests its set-up shows:
- dayOut: the guest's body after a day out: a walk, a climb, a hike, a surf. Its question names the part of the body its ${partFrom} gives, in its own word (legs, feet, shoulders, neck, back, arms, hands, head; for "whole body", one its treatment's description names), and the day out it comes from: one of the essence's moments about a day out, or one of the business's real places, never the same moment in both posts.
- stayIn: the guest would rather not go out: it's late, it's raining, or the kids are asleep. Its question names that moment.
- twoOfYou: two guests, a couple or friends, both massaged at the same time, side by side, each with their own therapist. Its question speaks to both of them, as "both of you" or "the two of you", and names the part of the body its ${partFrom} gives and the day out they had together: one of the essence's moments about a day out, or one of the business's real places, never the other post's; or, on a night post, their evening in. Its wink is about the two of them together, never one part of the body.
- firstNight: the guest has just landed after a long flight. Its question names the flight in the part of the body its ${partFrom} gives, in its own word.
- laptop: days of work on a laptop. Its question names the screen days in the part of the body its ${partFrom} gives, in its own word: the neck, the shoulders, the back, the arms or the hands; the head on a head massage.
A moment of the essence about a flight is firstNight's, one about a laptop or work is laptop's, the others are dayOut's.`;

type Shows = { treatment: string; people: string; partFrom: string };

// The plan reads them in its set-up and "### Reasons"; a caption update and
// new texts, in each post's own fields.
const PLAN_SHOWS: Shows = {
  treatment: "its set-up's treatment",
  people: 'its line under "### Reasons"',
  partFrom: 'line under "### Reasons"',
};
const UPDATE_SHOWS: Shows = {
  treatment: 'its "treatment"',
  people: 'its "therapists"',
  partFrom: '"bodyPart"',
};

// One flower after the question, and after an offer post's line; the app
// puts 🛵 and 😊 around the answer (docs/specs/posts/clear-structure).
const guestEmojiRule = (withOffer: boolean) =>
  `Emoji: one flower, from ${FLOWERS.join(' ')}, right after the question${withOffer ? ' (on a post that carries the special offer, one right after its offer line too)' : ''}, and exactly ${POSTS_LIMITS.storyFlowers} in the story text, at its end. No other emoji.`;

const captionRules = (
  spa: boolean,
  withOffer: boolean,
  lightFrom: string,
  // Where the post finds what its image shows: its treatment, therapists and
  // part of the body (amended 2026-11-23, after the second recordings).
  shows: Shows,
) => `Captions:
- English, in the business's tone words, written as its owner would, to tourists and expats nearby.
- Two paragraphs, with a blank line between them: never more.${withOffer ? ' A post that carries the special offer has three: its offer line, its question, its answer.' : ''} The app puts 🛵 before the answer and 😊 after it, and adds its 📍, 🕑 and WhatsApp lines after the caption: write none of them.
- The first line is the question, alone on its line: the post's reason, asked to the guest with "you" or "your", in a tourist's own words, about the moment they are living. It ends with "?", at most 12 words and 125 characters: it is all Instagram shows before "more". Never in the first person (I, my, me, we, our, us): the business writes the post, and the question is about the guest. Never a question that names only a mood: a long day, a break, unwinding, stress.${withOffer ? ' A post that carries the special offer opens on its offer line instead, alone on its first line; its question follows, alone on its line.' : ''}
- The paragraph after the question answers it in two short sentences of at most ${POSTS_LIMITS.sentenceAsked} words each. The first says a therapist comes to the guest's own hotel room, apartment or villa, as the profile writes it; it may say when, and name the post's treatment when the sentence stays within ${POSTS_LIMITS.sentenceAsked} words. The second is a wink: a short, friendly twist on the guest's own day that makes them smile, taken from the question's moment: their laptop, their flight, their climb or surf, the rain, the kids asleep, the two of them. It may give that thing, or the guest's part of the body, a little life of its own, or turn their day around. A plain result, the body resting or loosening, is no wink. It reads right at a glance, and smiles with the guest, never at them, in plain words a tourist reads in their second language: no pun on a name, no slang, nothing about the body beyond its part. Each post's wink is its own: never the other post's, never a sample's. Nothing else in the caption is a question.
- The caption speaks to the guests its set-up shows: two guests on a couple massage are both massaged at once, side by side, each with a therapist; one guest is massaged alone.
- The caption names only what its image shows: ${shows.treatment}, never another of the business's treatments; as many therapists as ${shows.people} says, "two therapists" only when it says two, otherwise "a therapist", "your therapist" or "she"; and the part of the body its ${shows.partFrom} gives. Whatever its reason, a caption or a story text that names a part of the guest's body names that one, never another.
- The samples name parts of their own: a post takes its part from its own ${shows.partFrom}, never from a sample.
- Never describe the setting: the light, the sky, the sunset, the garden, the room, the lamps, candles or linens, the oil's colour, or how quiet, calm or peaceful it is. Never describe what the photo shows: what the therapist does, her hands, the pose, the mattress or massage bed, the towels, the oil, the stones; the image shows them, and the image prompt's light, room and garden are for the image only. The story text follows the same rule.
- Each caption names one of the business's real places, as its profile writes it, in its question or the paragraph right after it: its town or area, a place it serves, or a landmark among its place symbols. A flower, a plant, an oil or an object is never a place.
- A caption or story text that says when follows its post's light, ${lightFrom}: a day post speaks of the guest's afternoon, with the evening still ahead, never of sleep, bed or waking up; a night post of the guest's evening, the day done, never of the afternoon, the midday sun or the morning just past.
- The captions open differently and end differently, and never say the same idea twice in other words. Never reuse a phrase from the image set-ups: they describe the photos.
- Plain, concrete words: never a word that only adds intensity, such as completely, deeply, truly, ultimate or pure.
- Never "Imagine…", a "not this, it's that" contrast, an em dash (—), three adjectives in a row, or these words: unwind, indulge, pamper, oasis, escape, melt away, soothe.
- ${POSTS_LIMITS.captionMin} to ${POSTS_LIMITS.captionAsked} characters in all, before the app's lines. No hashtags in the text.
- ${spa ? guestEmojiRule(withOffer) : emojiRule(spa)}
- Never a price, in a caption or a story text.
- Facts only from the profile: a duration, a number of years, a place name, a quality (signature, expert, best) or a claim appears only if the profile holds it, written as it is written there.
- Never the opening hours or the free travel: the app's lines give them.
- No call to action and no contact details, ever: the app adds its own booking line with the number after the caption.${withOffer ? " On a post that carries the special offer, the app's line also gives the offer's end." : ''}
- Never these words, nor anything that suggests more than a professional treatment: ${BANNED_WORDS.join(', ')}.

${HASHTAG_RULES}

${ALT_RULES}

Story text: its own line for the post's Instagram story, which the owner pastes on the story image above a link sticker to WhatsApp, read in two seconds: at most ${POSTS_LIMITS.storyWords} words and ${POSTS_LIMITS.storyAsked} characters, emoji included, one idea. It names the post's moment in a few words and says the business comes to the guest, at the post's time of day. Never advice, never the treatment's name alone, never the caption's first sentence, never a price. English. No hashtags, no phone number, no link and no call to action, and never the words book, reserve, WhatsApp, message, DM or click: the sticker asks. It follows the captions' rules on the setting, the clichés and the light. It names no other part of the body than its post's.`;

// A caption update and new texts read each post's reason.
const REWRITE_REASONS =
  'The reasons: each post\'s "reason" names it. A post without a "reason" takes stayIn.';

export function reasonsPlanPrompt(
  withOffer = false,
  spa = false,
  // The reasons the call's posts have: their samples aren't shown.
  reasons: readonly Reason[] = [],
): string {
  return `${GOAL}

You plan two Instagram posts for this business, and write them as its owner would. You get its brand profile, read from its website and checked by the owner, and the topics of its recent posts.

Each post has a type, a topic, a scene, a caption, a story text, hashtags, alt text and an image prompt.

${withOffer ? 'Posts 1 and 2 are both offer posts.' : 'Post 1 is an offer post and post 2 a moment post.'} Both sell, each through its reason to book. Never repeat the topic of a recent post.${withOffer ? offerRules(spa, true) : ''}

The topic: one line, at most 12 words, saying what the post is about.

${reasonRules('The reasons: code gives each post its reason to book today, under "### Reasons": post 1 takes reason 1, and so on. Each line also says who is in its image and which part of the body the massage is on.', PLAN_SHOWS.partFrom)}

${captionRules(spa, withOffer, 'the last word of its set-up', PLAN_SHOWS)}

${samplesText(reasons)}

${IMAGE_RULES}`;
}

export function reasonsRewritePrompt(
  withOffer = false,
  spa = false,
  // The reasons the call's posts have: their samples aren't shown.
  reasons: readonly Reason[] = [],
): string {
  return `The owner changed their business's brand profile. You rewrite the captions, story texts, hashtags and alt text of their Instagram posts so they fit the new profile. Keep each post's scene and image prompt: they don't change. Answer every post, with its id.

${GOAL}

${reasonRules(REWRITE_REASONS, UPDATE_SHOWS.partFrom)}

${captionRules(spa, withOffer, 'its "light"', UPDATE_SHOWS)}

${samplesText(reasons)}${withOffer ? rewriteOfferRules(spa, true) : ''}`;
}

export function reasonsNewTextsPrompt(
  withOffer = false,
  spa = false,
  // The reasons the call's posts have: their samples aren't shown.
  reasons: readonly Reason[] = [],
): string {
  return `The owner of a small business wants new words for one of their Instagram posts, for the same image. You write a new caption and a new story text for the post under "### Post", as its owner would, to guests nearby. Keep its scene, light and image prompt: they don't change. Answer that post, with its id. Give "hashtags" as [] and "altText" as "": the post keeps its own.

Something different: "captionNow" and "storyTextNow" are its words now, which the owner wants replaced. Open on a different question for its reason, and reuse no sentence of its caption now, nor of its story text now. An answer that repeats its question is refused. The part of the body stays its "bodyPart", whatever its reason: ask in other words, or, for dayOut and twoOfYou, after another day out. Never the opening or the ending of the post under "### Other post": it goes out beside this one.

${GOAL}

${reasonRules(REWRITE_REASONS, UPDATE_SHOWS.partFrom)}

${captionRules(spa, withOffer, 'its "light"', UPDATE_SHOWS)}

${samplesText(reasons)}${withOffer ? rewriteOfferRules(spa, true) : ''}`;
}
