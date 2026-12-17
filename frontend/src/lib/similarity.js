const STOPWORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her',
  'was', 'one', 'our', 'out', 'has', 'have', 'with', 'this', 'that', 'from',
  'they', 'been', 'will', 'would', 'there', 'their', 'what', 'about', 'which',
  'when', 'make', 'like', 'just', 'over', 'such', 'take', 'into', 'than',
  'them', 'very', 'some', 'could', 'other', 'then', 'these', 'people',
]);

function tokens(text) {
  return new Set(
    (text || '')
      .toLowerCase()
      .match(/[a-z0-9]+/g)
      ?.filter((w) => w.length >= 3 && !STOPWORDS.has(w)) ?? []
  );
}

export function scoreListings(target, others, limit = 4) {
  const targetTokens = tokens(target?.description);
  if (targetTokens.size === 0) return [];

  return others
    .filter((o) => o.id !== target.id)
    .map((o) => {
      const otherTokens = tokens(o.description);
      let shared = 0;
      for (const t of otherTokens) if (targetTokens.has(t)) shared++;
      const score = shared / Math.sqrt(targetTokens.size * Math.max(otherTokens.size, 1));
      return { ...o, score };
    })
    .filter((o) => o.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
