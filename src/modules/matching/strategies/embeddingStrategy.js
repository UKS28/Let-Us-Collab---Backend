const MatchStrategy = require("./matchStrategy")
const cosineSimilarity = require("../../../core/utils/cosineSimilarity")
const KeywordStrategy = require("./keywordStrategy")

const keywordFallback = new KeywordStrategy()

class EmbeddingStrategy extends MatchStrategy {
    rank(myPref, candidates) {
        // If I have no embedding yet (new user, backfill pending) fall back to keyword
        if (!myPref.embedding || myPref.embedding.length === 0) {
            console.log("[embeddingStrategy] No embedding for current user — falling back to keyword")
            return keywordFallback.rank(myPref, candidates)
        }

        const scored = candidates.map(c => {
            if (!c.embedding || c.embedding.length === 0) {
                // Candidate not yet embedded — push to end rather than exclude
                c._score = -1
                c._matchReason = "Profile not yet indexed"
                return c
            }

            const score = cosineSimilarity(myPref.embedding, c.embedding)
            c._score = score

            // Human-readable match reason shown on the feed card (Phase 2 will improve this)
            const shared = (c.skills || []).filter(s =>
                (myPref.skills || []).map(x => x.toLowerCase()).includes(s.toLowerCase())
            )
            c._matchReason = shared.length > 0
                ? `Shared skills: ${shared.slice(0, 3).join(", ")}`
                : `${Math.round(score * 100)}% profile match`

            return c
        })

        // Sort best score first; unembedded candidates go to the end
        return scored.sort((a, b) => b._score - a._score)
    }
}

module.exports = EmbeddingStrategy
