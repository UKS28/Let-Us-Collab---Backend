/**
 * Downloads the embedding model at Docker build time so the container
 * doesn't need to fetch ~90 MB on first cold start.
 *
 * Usage: node scripts/warmupModel.js
 */
require("dotenv").config()
const config = require("../src/core/config/env")

async function warmup() {
    const { pipeline, env } = await import("@xenova/transformers")
    env.cacheDir = "./.cache/xenova"
    const model = config.EMBEDDING_MODEL || "Xenova/all-MiniLM-L6-v2"
    console.log(`[warmup] Downloading ${model}…`)
    const pipe = await pipeline("feature-extraction", model, { quantized: true })
    const out = await pipe("warmup", { pooling: "mean", normalize: true })
    console.log(`[warmup] Done — vector dim ${out.data.length}`)
}

warmup().catch((err) => {
    console.error("[warmup] Failed:", err)
    process.exit(1)
})
