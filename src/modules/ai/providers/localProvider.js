const AiProvider = require("../ai.provider")

// Pipeline is cached after first load — model download only happens once,
// then it's served from the local filesystem cache (~90 MB).
let _pipeline = null

async function getPipeline(model) {
    if (_pipeline) return _pipeline
    // Dynamic import needed because @xenova/transformers is an ES module
    const { pipeline, env } = await import("@xenova/transformers")
    // Store models in node_modules cache dir so Docker layers can reuse them
    env.cacheDir = "./.cache/xenova"
    console.log(`[localProvider] Loading embedding model: ${model}`)
    _pipeline = await pipeline("feature-extraction", model, { quantized: true })
    console.log("[localProvider] Model ready")
    return _pipeline
}

class LocalProvider extends AiProvider {
    constructor(model) {
        super()
        this.model = model
    }

    async embed(texts) {
        const pipe = await getPipeline(this.model)
        const embeddings = []
        for (const text of texts) {
            const output = await pipe(text, { pooling: "mean", normalize: true })
            embeddings.push(Array.from(output.data))
        }
        return embeddings
    }

    async complete(prompt, opts = {}) {
        throw new Error("Local provider does not support text generation. Set LLM_PROVIDER=gemini|groq|openai to enable.")
    }
}

module.exports = LocalProvider
