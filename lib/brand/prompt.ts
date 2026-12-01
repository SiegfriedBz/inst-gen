import type { CodeFacts } from './extract/structured';

// Bump with every change to the prompt, so eval scores trace back to it.
export const BRAND_PROMPT_VERSION = 'brand-11';

export function brandPrompt(): string {
  return `You read a small business's website and describe its brand, for an app that writes its Instagram posts and review replies.

You get the text of a few pages, each headed by its URL, the facts code already found on them, and the site's logo and best photos.

Rules:
1. Use only what the pages and photos show. When something isn't there, leave the field empty rather than guess. Every fact names the URL of the page it came from, and that URL must be one of the page URLs given.
2. Prices only when a page writes them, copied exactly as written, with their currency.
3. The visual style describes the photos' palette, light, textures and mood, for an image model to imitate. Never describe people in it. Leave it empty when no photos are given.
4. Tone words describe how the site talks (for example calm, warm, playful, professional), not what it sells.
5. The name is the one the business calls itself, without taglines or the town, as one of the pages writes it.
6. Write every field in English, whatever the language of the site.
7. The essence says what the business is really about, where it is, why people come and how they should feel, so its posts and replies sound like someone who understands it. Think beyond the website, which may be poor: start from the trade and the place.

Field notes:
- summary: what they sell and to whom, in at most 25 words.
- category: one or two words, like "massage spa" or "coffee shop".
- offerings: the individual services, products, classes, tours or dishes customers book or buy, up to 20. Copy each name word for word as a page writes it; an offering whose name isn't on its page is thrown away. List items, not categories or menu headings (for example "Aroma Massage", not "Body Massage"; "Amazing Vietnam", not "Classic Itineraries"). Start with the core ones (for a spa, its massages; for a café, its coffee and dishes), not only signature or seasonal items.
- offerings.lengths: every length a page gives the offering, each with its own price copied as written, in the page's order, up to 6 (for example a 60-minute, a 90-minute and a 120-minute session, each with its price). A price with no length, or a length with no price, as the page gives it.
- highlights: short claims the site makes, at most 8.
- location.town: the town or city, never a district, ward or regency (for example Canggu, not Kuta Utara; Ho Chi Minh City, not District 1).
- location.serviceArea: for businesses that come to the client. List each area the site names, with the neighbourhoods it lists for that area in brackets, then the travel rule if the site gives one, for example "Canggu (Batu Bolong, Echo Beach, Berawa, Nelayan); Pererenan; Seminyak (Petitenget, Oberoi, Kayu Aya, Double Six, Drupadi). Free travel within these areas; further out, a small fee agreed on WhatsApp." Copy names as the site writes them, without the region or country.
- location.pinLine: for businesses that come to the client, the line their posts show after 📍. Name the places a tourist would name: the city, when the areas the business goes to are parts of one city (never its districts); each town or village, when they are separate ones; then any other town the site says the business goes to, even on request or for a fee (a town outside its free-travel area counts). Join them with commas and "&". Then, when the site gives free travel, one short sentence on where travel is free, never wider than the site says and never listing areas or neighbourhoods. At most 14 words, with the URL of its page, for example "Lisbon & Cascais. Free travel in central Lisbon" for a business that travels free in central Lisbon and goes to Cascais for a fee. Leave it empty for a business that doesn't come to the client.
- contact.whatsapp: a number the site links to WhatsApp or says is on WhatsApp.
- contact.instagram: the handle without "@".
- colours: only when you can see them in the logo or photos; use roles primary, accent, background or text.
- essence: every part fits this business's own trade and its own town. The examples below are for a massage business only: never copy them for another trade (a café smells of coffee, not of massage oil).
- essence.promise: one sentence, at most 20 words, on how the service reaches the customer and what they have to do, as the pages say it (for a mobile massage: "Our therapists come to your hotel or villa: book on WhatsApp and relax"), with its page URL.
- essence.feeling: 2 to 4 words for how a customer should feel after (for a massage: relaxing, warm, cared for).
- essence.placeSymbols: up to 5 symbols of the business's own town or area, tied to its trade, which images can show. Never a symbol of another town, even a famous one nearby (Hanoi is not Hoi An). For a massage in Da Nang: lotus flowers, My Khe beach at dusk; in Bali: frangipani, temple offerings, rice terraces. Use what the place is known for, even when the site doesn't say it.
- essence.senses: up to 5 scents, textures, lights or sounds of this business's experience, where it happens. For a service that comes to the customer, that is the customer's own place (soft hotel lighting, a villa deck at sunset), not a shop.
- essence.moments: up to 6 short moments when people need the business, a few words each, from what the pages say (after a surf at My Khe, after a long flight), each with its page URL. Leave it empty when no page names one.
- visualStyle.summary: at most 12 words, like "warm tropical, soft light, natural textures".
- staffLook: what the staff who give the service (for a spa, its therapists) wear, and their hair, for an image model to dress them alike: the top (its cut, sleeves, collar and colour), the trousers or skirt and their colour, anything else they wear for work, then the hair. One phrase of at most 30 words, with no "she", "they" or name, for example "a white short-sleeved tunic with a small stand-up collar, white trousers, dark hair in a neat low bun". When a page says what they wear, use it, with that page's URL; otherwise what the photos show, with the source "model"; when the photos disagree, what most of them show. Only what the women wear: never name a man, and leave it empty when only men are shown. Never a face, skin, body or age, or anything that suggests more than a professional treatment. Leave it empty when no page or photo shows the staff.`;
}

export function brandUserText(pages: { url: string; text: string }[], facts: CodeFacts[]): string {
  const pageText = pages.map((page) => `### Page: ${page.url}\n${page.text}`).join('\n\n');
  return `${pageText}\n\n### Facts found in code\n${JSON.stringify(facts, null, 2)}`;
}
