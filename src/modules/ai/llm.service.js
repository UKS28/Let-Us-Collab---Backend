const config = require("../../core/config/env")
const { hashKey, getCache, setCache } = require("./utils/llmCache")

let _provider = null
let _initFailed = false

function getLlmProvider() {
    if (_initFailed) return null
    if (_provider) return _provider

    if (config.LLM_PROVIDER === "none") return null

    try {
        switch (config.LLM_PROVIDER) {
            case "gemini": {
                const GeminiProvider = require("./providers/geminiProvider")
                _provider = new GeminiProvider()
                break
            }
            case "groq": {
                const GroqProvider = require("./providers/groqProvider")
                _provider = new GroqProvider()
                break
            }
            default:
                console.warn(`[llm] Unknown LLM_PROVIDER="${config.LLM_PROVIDER}" — generation disabled`)
                _initFailed = true
                return null
        }
        console.log(`[llm] Provider ready: ${config.LLM_PROVIDER} (${config.LLM_MODEL})`)
    } catch (err) {
        console.error("[llm] Provider init failed:", err.message)
        _initFailed = true
        return null
    }

    return _provider
}

function isEnabled() {
    return config.LLM_PROVIDER !== "none" && !_initFailed
}

/**
 * Generate text via LLM. Returns null if disabled or on failure (caller uses template fallback).
 */
async function complete(prompt, opts = {}) {
    const provider = getLlmProvider()
    if (!provider) return null

    const maxTokens = parseInt(opts.maxTokens ?? config.LLM_MAX_TOKENS ?? "256", 10)
    const cacheKey  = hashKey(`${config.LLM_PROVIDER}:${config.LLM_MODEL}:${prompt}:${maxTokens}`)
    const cached    = getCache(cacheKey)
    if (cached) return cached

    try {
        const result = await provider.complete(prompt, { ...opts, maxTokens })
        setCache(cacheKey, result)
        return result
    } catch (err) {
        console.error("[llm] complete() failed:", err.message)
        return null
    }
}

module.exports = { complete, isEnabled, getLlmProvider }
