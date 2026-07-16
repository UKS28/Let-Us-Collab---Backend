/**
 * One-off script — embed all UserPreference docs that don't have an embedding yet.
 *
 * Usage:
 *   node scripts/backfillEmbeddings.js
 *
 * Requires a valid .env file with MONGO_URI set.
 * Set AI_PROVIDER=local (default) for zero-cost local embeddings.
 */
require("dotenv").config()
const mongoose = require("mongoose")
const config = require("../src/core/config/env")
const UserPreference = require("../src/models/userPreference")
const aiService = require("../src/modules/ai/ai.service")
const buildProfileText = require("../src/modules/ai/utils/buildProfileText")

async function run() {
    await mongoose.connect(config.MONGO_URI)
    console.log("[backfill] Connected to MongoDB")

    // Include embedding field so we can check which docs already have one
    const prefs = await UserPreference.find({}).select("+embedding +embeddingModel").lean()
    const pending = prefs.filter(p => !p.embedding || p.embedding.length === 0)

    console.log(`[backfill] Total preferences: ${prefs.length}`)
    console.log(`[backfill] Needs embedding:   ${pending.length}`)

    if (pending.length === 0) {
        console.log("[backfill] Nothing to do.")
        process.exit(0)
    }

    let done = 0, skipped = 0

    for (const pref of pending) {
        const text = buildProfileText(pref)
        if (!text.trim()) {
            console.log(`[backfill] Skipped ${pref._id} — profile is empty`)
            skipped++
            continue
        }

        try {
            const [vector] = await aiService.embed([text])
            await UserPreference.findByIdAndUpdate(pref._id, {
                embedding:          vector,
                embeddingModel:     config.EMBEDDING_MODEL,
                embeddingUpdatedAt: new Date(),
            })
            done++
            console.log(`[backfill] ${done}/${pending.length} — embedded pref ${pref._id}`)
        } catch (err) {
            console.error(`[backfill] Error on pref ${pref._id}:`, err.message)
        }
    }

    console.log(`\n[backfill] Done. Embedded: ${done}, Skipped: ${skipped}`)
    process.exit(0)
}

run().catch(err => {
    console.error("[backfill] Fatal:", err)
    process.exit(1)
})
