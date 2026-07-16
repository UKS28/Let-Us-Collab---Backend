const config = require("../../core/config/env")

let _provider = null

function getProvider() {
    if (_provider) return _provider

    switch (config.AI_PROVIDER) {
        case "openai": {
            // Phase 5+ adapter — uncomment when OPENAI_API_KEY is set
            // const OpenAIProvider = require("./providers/openaiProvider")
            // _provider = new OpenAIProvider()
            throw new Error("OpenAI provider not yet implemented. Set AI_PROVIDER=local.")
        }
        case "gemini": {
            // Phase 5+ adapter
            // const GeminiProvider = require("./providers/geminiProvider")
            // _provider = new GeminiProvider()
            throw new Error("Gemini provider not yet implemented. Set AI_PROVIDER=local.")
        }
        case "local":
        default: {
            const LocalProvider = require("./providers/localProvider")
            _provider = new LocalProvider(config.EMBEDDING_MODEL)
        }
    }

    return _provider
}

module.exports = {
    /**
     * Embed one or more strings. Returns a parallel array of vectors.
     * @param {string[]} texts
     * @returns {Promise<number[][]>}
     */
    embed: (texts) => getProvider().embed(texts),

    /**
     * Generate text from a prompt (Phase 5+, requires LLM_PROVIDER != none).
     * @param {string} prompt
     * @param {object} opts
     * @returns {Promise<string>}
     */
    complete: (prompt, opts = {}) => getProvider().complete(prompt, opts),
}
