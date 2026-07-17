const UserPreference = require("../../models/userPreference")
const ConnectionRequest = require("../../models/connectionRequest")
const thrower = require("../../core/utils/thrower")
const { redis } = require("../../core/redis/redis-utils")
const config = require("../../core/config/env")
const { generateMatchReason } = require("../ai/generation.service")

// Strategies — selected by MATCH_STRATEGY env flag
const KeywordStrategy   = require("./strategies/keywordStrategy")
const EmbeddingStrategy = require("./strategies/embeddingStrategy")

const strategies = {
    keyword:   new KeywordStrategy(),
    embedding: new EmbeddingStrategy(),
}

function getStrategy() {
    return strategies[config.MATCH_STRATEGY] || strategies.keyword
}

const getAlreadySeenIds = async (userId) => {
    const [sentByMe, sentToMe] = await Promise.all([
        ConnectionRequest.find({ fromUser: userId }).select("toUser"),
        ConnectionRequest.find({ toUser: userId }).select("fromUser"),
    ])
    return new Set([
        ...sentByMe.map(r => r.toUser.toString()),
        ...sentToMe.map(r => r.fromUser.toString()),
    ])
}

module.exports = {
    getFeed: async (req) => {
        const myId = req.user._id.toString()

        // Load my preference — include embedding for embedding strategy
        const myPref = await UserPreference
            .findOne({ user: myId })
            .select("+embedding")
            .lean()

        if (!myPref) thrower.throw("preference_not_found")

        // Load all other users' preferences with their embeddings
        const candidates = await UserPreference
            .find({ user: { $ne: myId } })
            .select("+embedding")
            .populate({ path: "user", select: "-password" })
            .lean()

        // ── 1. Exclude already-seen profiles ────────────────────────────────
        let filtered = candidates

        if (config.BLOOM_FILTER_ENABLE === "true" && redis) {
            const ids = candidates.map(c => c.user._id.toString())
            if (ids.length === 0) return { total: 0, page: 1, limit: 10, data: [] }
            const hits = await redis.call("BF.MEXISTS", `bf:user:${myId}`, ...ids)
            filtered = candidates.filter((_, i) => hits[i] === 0)
        } else {
            const seenIds = await getAlreadySeenIds(myId)
            filtered = candidates.filter(c => !seenIds.has(c.user._id.toString()))
        }

        // ── 2. Rank with the active strategy ────────────────────────────────
        const ranked = getStrategy().rank(myPref, filtered)

        // ── 2b. Filter weak matches (embedding mode) ────────────────────────
        // Cosine scores among similar "dev looking for co-founder" profiles cluster
        // around 0.45–0.75. MIN_MATCH_SCORE cuts the long tail.
        const minScore = parseFloat(req.query.minScore ?? config.MIN_MATCH_SCORE) || 0
        const useScoreFilter = config.MATCH_STRATEGY === "embedding" && minScore > 0
        const qualified = useScoreFilter
            ? ranked.filter(c => c._score >= minScore)
            : ranked

        // ── 3. Paginate ─────────────────────────────────────────────────────
        const page  = parseInt(req.query.page)  || 1
        const limit = parseInt(req.query.limit) || 10
        const skip  = (page - 1) * limit

        const pageSlice = qualified.slice(skip, skip + limit)

        // ── 3b. LLM match reasons for current page only (cost guard) ────────
        const enriched = await Promise.all(
            pageSlice.map(async (c, i) => {
                const { embedding, embeddingModel, embeddingUpdatedAt, ...rest } = c
                let matchReason = c._matchReason
                // Only enrich top 3 on page when LLM is enabled
                if (i < 3) {
                    matchReason = await generateMatchReason(myPref, c, c._score)
                }
                return {
                    ...rest,
                    _score:       c._score       ?? undefined,
                    _matchReason: matchReason    ?? undefined,
                }
            })
        )

        const data = enriched

        return {
            total: qualified.length,
            page,
            limit,
            minScore: useScoreFilter ? minScore : undefined,
            data,
        }
    }
}
