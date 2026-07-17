const config = require("../../core/config/env")
const llmService = require("./llm.service")

let _provider = null

function getProvider() {
    if (_provider) return _provider

    switch (config.AI_PROVIDER) {
        case "local":
        default: {
            const LocalProvider = require("./providers/localProvider")
            _provider = new LocalProvider(config.EMBEDDING_MODEL)
        }
    }

    return _provider
}

module.exports = {
    /** Embed one or more strings. Returns a parallel array of vectors. */
    embed: (texts) => getProvider().embed(texts),

    /** Generate text — delegates to llm.service (Phase 5+). Returns null when LLM disabled. */
    complete: (prompt, opts = {}) => llmService.complete(prompt, opts),

    isLlmEnabled: () => llmService.isEnabled(),
}
