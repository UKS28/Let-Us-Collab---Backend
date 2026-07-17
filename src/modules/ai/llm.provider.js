/**
 * LlmProvider — text generation only (Phase 5+).
 * Embeddings stay on AI_PROVIDER=local via localProvider.
 */
class LlmProvider {
    // eslint-disable-next-line no-unused-vars
    async complete(prompt, opts = {}) {
        throw new Error(`${this.constructor.name} does not implement complete()`)
    }
}

module.exports = LlmProvider
