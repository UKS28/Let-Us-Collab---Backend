/**
 * Cosine similarity between two equal-length numeric vectors.
 * Returns a value in [-1, 1]; 1 = identical direction, 0 = orthogonal.
 * Returns 0 if either vector is missing or all-zero.
 */
function cosineSimilarity(a, b) {
    if (!a || !b || a.length !== b.length || a.length === 0) return 0

    let dot = 0, normA = 0, normB = 0
    for (let i = 0; i < a.length; i++) {
        dot   += a[i] * b[i]
        normA += a[i] * a[i]
        normB += b[i] * b[i]
    }

    if (normA === 0 || normB === 0) return 0
    return dot / (Math.sqrt(normA) * Math.sqrt(normB))
}

module.exports = cosineSimilarity
