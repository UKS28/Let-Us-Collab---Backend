const { subscribe, EVENT_TYPE } = require("../core/events/event-bus")
const aiService = require("../modules/ai/ai.service")
const buildProfileText = require("../modules/ai/utils/buildProfileText")
const UserPreference = require("../models/userPreference")
const config = require("../core/config/env")

const handleProfileUpdated = async ({ preferenceId }) => {
    try {
        const pref = await UserPreference.findById(preferenceId).lean()
        if (!pref) return

        const text = buildProfileText(pref)
        if (!text.trim()) {
            console.log(`[embeddingWorker] Skipped ${preferenceId} — no profile text yet`)
            return
        }

        const [vector] = await aiService.embed([text])

        await UserPreference.findByIdAndUpdate(preferenceId, {
            embedding:          vector,
            embeddingModel:     config.EMBEDDING_MODEL,
            embeddingUpdatedAt: new Date(),
        })

        console.log(`[embeddingWorker] Embedding saved for pref ${preferenceId} (${vector.length}d)`)
    } catch (err) {
        console.error("[embeddingWorker] Error generating embedding:", err.message)
    }
}

function start() {
    subscribe(EVENT_TYPE.PROFILE_UPDATED, ({ preferenceId }) => {
        // setImmediate ensures the HTTP response goes out before the embedding
        // computation starts — keeps API latency fast for the caller
        setImmediate(() => handleProfileUpdated({ preferenceId }))
    })
    console.log("[embeddingWorker] Listening for profile.updated events")
}

module.exports = { start }
