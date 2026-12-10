// Sentences end at ".", "!" or "?" before a space or the end; what follows,
// an emoji included, starts the next one. A module of its own, with no
// import, so lib/posts/occasions.ts can split sentences while lib/posts/offer.ts
// imports it.
export function sentences(text: string): string[] {
  const ends = [...text.matchAll(/[.!?](?=\s|$)/g)].map((m) => m.index + 1);
  const starts = [0, ...ends];
  return starts.map((start, i) => text.slice(start, ends[i])).filter((s) => s.trim());
}
