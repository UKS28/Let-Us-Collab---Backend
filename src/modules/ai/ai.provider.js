/**
 * AiProvider — base interface all providers must implement.
 *
 * embed(texts)         → Promise<number[][]>   one vector per input string
 * complete(prompt)     → Promise<string>        LLM text generation (Phase 5+)
 */
class AiProvider {
    // eslint-disable-next-line no-unused-vars
    async embed(texts) {
        throw new Error(`${this.constructor.name} does not implement embed()`)
    }

    // eslint-disable-next-line no-unused-vars
    async complete(prompt, opts = {}) {
        throw new Error(`${this.constructor.name} does not implement complete(). Set LLM_PROVIDER to enable generation.`)
    }
}

module.exports = AiProvider
