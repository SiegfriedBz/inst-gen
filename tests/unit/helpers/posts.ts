import type { Post } from '@/lib/posts/batch';
import type { Light, Setup } from '@/lib/posts/setup';

export function post(overrides: Partial<Post> = {}): Post {
  return {
    id: 'p1',
    type: 'offer',
    topic: 'Balinese massage at your villa',
    scene: 'treatment',
    caption: 'Warm oil, slow hands.',
    cta: '👉 Book Your Wellness on WhatsApp today: +6281234567890',
    hashtags: ['canggu', 'balimassage', 'aftersurf'],
    altText: 'Hands pressing warm oil into shoulders on a villa deck at dusk',
    imagePrompt: 'A villa deck at dusk',
    unchecked: [],
    ...overrides,
  };
}

const TYPES = ['offer', 'offer', 'moment', 'local', 'ritual', 'tip'];
const SCENES = ['treatment', 'detail', 'place', 'guest', 'treatment', 'detail'];

// A model post, as the plan's model writes it. Its caption holds no word of
// the photo (docs/specs/posts/answer-wink): "oil" would send every post of a
// business that comes to its guests a second request.
export function modelPost(i: number) {
  return {
    type: TYPES[i % 6],
    topic: `Topic ${i + 1}`,
    scene: SCENES[i % 6],
    caption: `Caption ${i + 1}. Slow hands after a day in Canggu.`,
    hashtags: ['#Canggu', 'balimassage', 'aftersurf'],
    altText: 'Hands pressing warm oil into shoulders on a villa deck at dusk',
    imagePrompt: `Scene ${i + 1} on a villa deck at dusk`,
  };
}

// A recorded post plan whose partials grow one post at a time.
export function planRecording(count = 6) {
  const posts = Array.from({ length: count }, (_, i) => modelPost(i));
  return {
    modelId: 'gemini-3.5-flash-lite',
    promptVersion: 'posts-1',
    partials: posts.map((_, i) => ({ posts: posts.slice(0, i + 1) })),
    final: { posts },
  };
}

// A set-up with a reason, for the facts and the reasons' records
// (docs/specs/posts/reasons-to-book).
export function setupAt(light: Light, overrides: Partial<Setup> = {}): Setup {
  return {
    look: 'plain',
    guests: 'man',
    therapists: 1,
    bodyPart: 'back',
    scene: 'treatment',
    locals: 'Vietnamese',
    reason: 'stayIn',
    light,
    ...overrides,
  };
}
