// Semantic similarity via TensorFlow.js Universal Sentence Encoder.
// Lazy-loaded: tfjs + the model (~25MB) are only fetched when a listing
// details page requests semantic ranking. English only.

let encoderPromise = null;

export function loadEncoder() {
  if (!encoderPromise) {
    encoderPromise = Promise.all([
      import('@tensorflow/tfjs'),
      import('@tensorflow-models/universal-sentence-encoder'),
    ]).then(([, use]) => use.load());
  }
  return encoderPromise;
}

function textOf(listing) {
  return `${listing.title || ''}. ${listing.description || ''}`;
}

// Returns [{...listing, score}] sorted desc, or null on failure.
export async function semanticScoreListings(target, others, limit = 4) {
  try {
    const encoder = await loadEncoder();
    const candidates = others.filter((o) => o.id !== target.id);
    if (candidates.length === 0) return [];
    const texts = [target, ...candidates].map(textOf);
    const embeddings = await encoder.embed(texts);
    const data = await embeddings.array();
    embeddings.dispose();

    const norm = (v) => Math.sqrt(v.reduce((s, x) => s + x * x, 0)) || 1;
    const t = data[0];
    const tn = norm(t);

    return candidates
      .map((o, i) => {
        const v = data[i + 1];
        const vn = norm(v);
        let dot = 0;
        for (let j = 0; j < t.length; j++) dot += t[j] * v[j];
        return { ...o, score: dot / (tn * vn) };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  } catch {
    return null; // caller falls back to keyword ranking
  }
}
