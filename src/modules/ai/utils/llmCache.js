const crypto = require("node:crypto")

const cache = new Map()
const MAX_ENTRIES = 100
const TTL_MS      = 60 * 60 * 1000 // 1 hour

function hashKey(input) {
    return crypto.createHash("sha256").update(input).digest("hex").slice(0, 20)
}

function getCache(key) {
    const entry = cache.get(key)
    if (!entry) return null
    if (Date.now() > entry.expiresAt) {
        cache.delete(key)
        return null
    }
    return entry.value
}

function setCache(key, value) {
    if (cache.size >= MAX_ENTRIES) {
        const oldest = cache.keys().next().value
        cache.delete(oldest)
    }
    cache.set(key, { value, expiresAt: Date.now() + TTL_MS })
}

module.exports = { hashKey, getCache, setCache }
