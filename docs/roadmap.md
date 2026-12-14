# Roadmap

The ordered list of what to build next. Each item is one decision or one spec,
built on its own branch and merged by its own PR to `develop`. The reasoning
behind every item is in the Global Plan:
<https://claude.ai/artifact/ReKNqpcM4hb94LxWroSEoX>.

**Next item:** the first one whose status is not `done`, unless it waits on an
earlier item. Update its status in the same PR that ships it.

Statuses: `todo`, `in progress` (spec or decision written), `done` (merged).

## What we're building

inst-gen turns a business's website link into ready-to-post Instagram posts,
each with a matching story, drafts replies to its Google Maps reviews, and
drafts answers to its guests' questions. It
is free for owners and runs at $0, on free tiers that stop rather than bill.
The MVP pilots with two new massage spas, behind a private passphrase link:
Sen (Da Nang, sendanangmassage.com) and Svarga (Bali, svargabalimassage.com).

Settled on 2026-10-23:

- No database in the MVP. Brand, drafts and images live in the owner's
  browser; the server keeps only usage counters (Upstash Redis).
- Hosting on Vercel Hobby, functions in Singapore; allowed because the MVP is
  free and non-commercial (decision 0001). Text from Gemini's free tier,
  never a card on file; images from a paid Gemini model (decision 0004).
- Portrait posts (1080×1350) with a story crop (1080×1920). Captions in
  English, each ending with a WhatsApp call to action.
- App screens and the owner guide in English, Indonesian and Vietnamese. Every
  caption and reply can be read in the owner's language.
- Owners download and post themselves: no direct publishing.
- A usage bar on every screen shows what's left today and when it resets, in
  the owner's time zone. Brand-panel edits re-run captions only; images change
  only when the owner taps regenerate.
- Images come from Nano Banana 2.1 at 9:16, in a prepaid Google project of
  their own, capped at $8 a month (decision 0004, 2026-10-25): the free
  Workers AI models drew people badly.

## Phase 0: Foundations

Gate: CI green, and a page live on the production URL.

| # | Item | Kind | Status |
|---|---|---|---|
| 0.1 | App stack and hosting | decision 0001 | done |
| 0.2 | App tooling: lint, format, tests, i18n library | decision 0002 | done |
| 0.3 | Text model and region rule | decision 0003 | done |
| 0.4 | Long-running work (streaming a ~1 minute run) | decision 0005 | done |
| 0.5 | `harness/app-scaffold`: Next.js app, tooling in hooks and CI, deployed to Vercel behind the pilot passphrase; styling in decision 0007 | spec | done |
| 0.6 | `platform/i18n`: screens in English, Indonesian, Vietnamese | spec | done |

## Phase 1: Brand from a website

Gate: the right brand profile on 16 of the 20 saved site fixtures.

| # | Item | Kind | Status |
|---|---|---|---|
| 1.1 | `brand/extract-site`: site reader, brand profile, fixtures and first eval set | spec | done |
| 1.2 | `brand/brand-panel`: editable panel, stored on the phone, re-read and forget | spec | done |
| 1.3 | `brand/search-essence`: enrich the brand essence with what people search for; a check that a free search tool is allowed comes first | spec | done |

## Phase 2: Posts and review replies (the MVP)

Gate: Sen and Svarga would each post at least 4 of their 6 drafts and send
most sample replies as written, with $0 spent on everything but images
(at most $8 a month, decision 0004).

| # | Item | Kind | Status |
|---|---|---|---|
| 2.1 | Image model: portrait-capable, after a bake-off on the eval set; paid, at most $8 a month | decision 0004 | done |
| 2.2 | `posts/generate-copy`: post plan, captions, hashtags, alt text | spec | done |
| 2.3 | `posts/generate-images`: tall images, post and story crops | spec | done |
| 2.4 | `posts/editor-download`: feed preview, edits, owner's-language view, saving to the phone | spec | done |
| 2.5 | `platform/home-tabs`: two tabs on the home screen, captions that follow business edits, the language switch at the top right | spec | done |
| 2.6 | `posts/suggestions`: today's attempts of six suggestions, saved in two steps, cleared at 3am; a faster language switch | spec | done |
| 2.7 | `reviews/reply-drafts`: warm and short replies, owner's-language view | spec | done |
| 2.8 | `platform/usage-counters`: per-owner daily limits in Upstash Redis, the usage bar | spec | done |
| 2.8b | `platform/one-daily-reset`: suggestions and review drafts clear at Google's reset, the same moment the limits come back; one time on screen | spec | done |
| 2.9 | `guide/owner-guide`: How-to page and printable PDF, three languages | spec | done |
| 2.10 | `platform/friendlier-home`: a smaller header, the tabs in a bottom bar, suggestions in a grid ticked when saved and copied, what's missing first on "Your business", one reply at a time on "Reviews" | spec | done |
| 2.11 | `posts/special-offer`: today's offer in a few taps (a percentage off, or a free treatment, on 90-minute sessions or longer, until a set day), carried by two of the six suggestions, with a badge | spec | done |
| 2.12 | `posts/varied-images`: code sets up each image before the plan (the spa's own treatments, men and women half and half, two therapists for four hands), and local therapists with healthy, tanned skin and perfect hands | spec | done |
| 2.13 | `posts/story-text`: a short version of each caption for its story; captions built on basic marketing, a hook first and a positive note to end; flower emojis for spas in captions and stories | spec | done |
| 2.13b | `posts/offer-line-first`: an offer post always opens on its offer line, the hook, and its story text is that line; code writes it whenever the model misses, and removes a price from it | spec | done |
| 2.14 | `posts/day-and-night-images`: Sen's images as warm and bright as Svarga's: three day and three night images per batch, the room a tourist pictures open onto the place's green plants, the place's flower, and a discreet sign of the guest's day on moment posts | spec | done |
| 2.14b | `posts/day-and-night-copy`: each caption and story text follows its post's light, three day and three night; no example sentence in the prompt to copy, six different openings and endings, and code records any that repeat | spec | done |
| 2.15 | `posts/marketing-copy`: rules from two marketing skill libraries, written into the prompt and code (decision 0009), on the two posts of an attempt: code gives each post a hook style, the hook alone on its first line, a job for each type and only offer posts sell, a real place in each caption, two shapes, story texts that give a reason to message, the offer's end by the WhatsApp line; the libraries' checklists judge the recordings | spec | done |
| 2.16 | `posts/therapists-look`: the therapists in every new image dressed as on the spa's own site: the brand read writes down what they wear and their hair, shown in "Your look" where the owner can change it; captions and story texts unchanged; the therapists stay women | spec | done |
| 2.17 | `posts/two-images`: two images an attempt instead of six, to cut the image spend: the two offer posts, or one day and one night; the other four are text, and the owner can create an image for any of them from the day's new images; the owner guide says so | spec | done |
| 2.17b | `posts/two-suggestions`: two suggestions an attempt instead of six, each with its images: with an offer both carry it, otherwise one offer post and one of another type, one day and one night; never a price in a caption or a story text; the buttons, the grid and the owner guide say two | spec | done |
| 2.18 | `posts/short-captions`: three short paragraphs a caption, in plain words: a question of the kind code deals (a sore spot and its moment, or what a guest asks before booking), what the guest gets with a person doing the acting, one fact from the highlights; with an offer, the offer line first and the question after it; story texts of ten words at most; two flowers in a caption and one in a story text; never a description of the light, the room or the calm; code drops any paragraph past the third | spec | done |
| 2.19 | `questions/answer-drafts`: a fourth tab, "Questions": the owner pastes a guest's message and gets one answer in the guest's language, from the business's details, with its translation; a question that mentions sex always gets "we offer only professional therapeutic massage"; an answer marked final ends by asking to book, only for what the guest hasn't told yet; a new conversation starts from scratch; the owner guide says how | spec | done |
| 2.20 | `platform/easier-to-use`: short passwords, set in Vercel as `sen=…`; the password alone opens the business: Sen's and Svarga's websites are known and read by themselves on a new phone; "Questions" before "Reviews" in the bottom bar and the guide; no "They go on top" line; "Write new texts" gives a suggestion a new post text and story text for the same images, 10 a day; the Questions hint asks only to take out the guest's name | spec | done |
| 2.21 | `reviews/better-replies-and-answers`: review replies and answers to questions follow the posts' rules on words, with no stop before an emoji; Sen and Svarga go to their guests, so a reply never invites the guest back, it offers to come to them again; the model gets the treatment names and never takes the guest's words for one; 😊 and the flower when friendly, no other emoji but 🙏; every answer that isn't final ends on a gentle offer to book; the website only when a guest asks for photos or more details; a therapist comes only to the areas the website lists; replies and answers in the guest's letters | spec | done |
| 2.22 | `questions/first-answer`: a box, "First message from this guest", ticked by itself on a new conversation; the answer to a guest's first message says hello, thanks the guest and says straight away that a therapist comes to them, ending on 😊 and the flower; it asks which massage they'd like with the website, or gives the massage they named at each length (60, 90, 120 min); it ends saying the owner is here to answer all their questions and make booking easy, on 😊 and the flower; never the whole list; the website read keeps every length of a massage with its price, shown in "Your business" | spec | done |
| 2.23 | `posts/normal-bodies`: normal human bodies in a clearly professional massage in every image: code writes each image's pose, in poses the image model draws well (the guest face down, or on the back for a Thai leg stretch, half the Thai images); two therapists only for four hands and couples, one on each side; what guests and therapists wear doesn't change | spec | done |
| 2.24 | `posts/reasons-to-book`: for a spa that comes to its guests, every post sells one of five reasons to book today, dealt by code and changing from one attempt to the next: a day out in the guest's body, staying in, two of you, the first night after a long flight, laptop days; the question said to the guest, never in the first person; what the guest gets and how easy it is; a fact code deals that removes a doubt, never one that turns a request away; story texts that name the moment; five sample posts of a made-up business in Lisbon in the prompt; no more tip, local, ritual or proof posts for these spas; each caption names only what its image shows, and code writes the opening hours in words; other businesses keep today's posts | spec | done |
| 2.25 | `posts/two-days`: the suggestions of the current day and of the day before stay on the phone and the screen, with their images, captions, story texts and translations, under "Today" and "Yesterday", each day numbering its own attempts; only the day before yesterday's go at the reset; review replies and answers still go; the owner guide says so; a suggestion whose special offer has ended says so | spec | done |
| 2.26 | `posts/clear-structure`: for a spa that comes to its guests, every post has the five parts of the maintainer's own post on Sen's Instagram: the question with a flower; 🛵, the answer and 😊; then three lines code writes under the caption: 📍 where the business goes and its free travel, written once by the website read and shown in "Your business"; 🕑 the opening hours, as "08h30 - 23h00 every day"; the 👉 WhatsApp line; no more fact paragraph or second flower; other businesses keep today's posts | spec | done |
| 2.27 | `posts/christmas-offer`: from 1 December to 7 January, a second offer button, "🎄 Christmas offer", with no end date and one offer at a time: both suggestions open on "🎄 Christmas offer: …" and ask their question about Christmas; their images, balanced on the golden ratio, show a few red and gold baubles and a small snow globe holding a thing of the business's country, in the post as in the story; no extra AI call | spec | done |
| 2.28 | `posts/text-fits-image`: for a spa that comes to its guests, a post's text never names another part of the body than its image shows; the image decides and the text adapts: the prompt gives each post its part in plain words, for every reason and for the story text; a laptop post may name the arms and hands, and a legs massage never speaks of laptop days; code reads the question, the rest of the caption and the story text, asks once more for the text of a post that names another part, and puts a note on the post when it still does; no image is changed or made twice | spec | done |
| 2.29 | `posts/christmas-code`: a Christmas offer has a last day again, picked in its sheet (Today, 3 days, 1 week or a day up to 7 January), and ends by itself after it; each of its posts carries code's line "🎁 Code XMAS-1214, valid until Monday 14 December" under its offer line, the code being XMAS- and the last day's month and day, and its story text gives the code right after "Christmas offer", on one line; Christmas is named only in the offer line, never in the question | spec | done |
| 2.30 | `posts/answer-wink`: for a spa that comes to its guests, the answer after 🛵 says a therapist comes and ends on a wink about the guest's own day (their laptop, their flight, their climb), never on what the photo shows; Maré's five samples get winks of their own; code asks once more, within 2.28's one second request, for a post whose answer describes its photo; amended: a couple post's wink is about the two of them, a plain result is asked again, and code takes the treatment's name out of a first sentence past 12 words; amended after the posts-29 recordings: a couple wink about one part of the body is asked again, code takes the photo's closing phrase and a treatment's name after "with" out of the first sentence, and the guest's own body stretching is no photo; amended after the second posts-29 recordings: an answer with a sentence past 12 words is asked again; amended after the first of the four requests: that request keeps the wink, and code takes the treatment's name out after "brings a"; amended after the last two requests: a second answer may keep its question; amended after the final review: eight minor fixes; amended for questions past 12 words: a question past 12 words is asked again; amended after the question requests: code takes "of work" out of a long laptop question; amended after the second final review: the first answer stays when only the question was asked, and a photo verb is the therapist's when the therapist opens its sentence | spec | done |

## Later phases

Each waits for the gate before it. Specs get written when the phase starts.

| Phase | What | Gate |
|---|---|---|
| 3 · Instagram enrichment | Meta access spike (decision 0006), then `brand/instagram-enrich` | Decision 0006 approved |
| 4 · Public launch | `platform/quotas-abuse` (bot check, region block with a developer pass, blocklist), privacy page, owner's own Gemini key, accounts | One soft-launch week at $0, no abuse |
| 5 · Paid tier (optional) | Better images, more posts, carousels | Owners ask to post from the app |
| 6 · Publishing (optional) | Meta App Review, scheduling, direct posting | — |
| Google Maps connection (optional) | Fetch new reviews and post replies through the Business Profile API, instead of copy and paste (`reviews/reply-drafts`, "Out of scope") | Owners ask for it after the pilot |
