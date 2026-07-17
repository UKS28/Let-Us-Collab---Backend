const { subscribe, EVENT_TYPE } = require("../core/events/event-bus")
const UserPreference = require("../models/userPreference")
const Chat = require("../models/chat")
const { generateIcebreakers } = require("../modules/ai/generation.service")

const handleUsersConnected = async ({ fromUserId, toUserId }) => {
    try {
        const [prefA, prefB] = await Promise.all([
            UserPreference.findOne({ user: fromUserId }).lean(),
            UserPreference.findOne({ user: toUserId }).lean(),
        ])

        if (!prefA || !prefB) return

        const icebreakers = await generateIcebreakers(prefA, prefB)

        const existing = await Chat.findOne({
            participants: { $all: [fromUserId, toUserId] }
        })

        if (existing) {
            if (!existing.icebreakers || existing.icebreakers.length === 0) {
                existing.icebreakers = icebreakers
                await existing.save()
            }
        } else {
            await Chat.create({
                participants: [fromUserId, toUserId],
                message:      [],
                icebreakers,
            })
        }

        console.log(`[icebreakerWorker] Generated ${icebreakers.length} openers for ${fromUserId} ↔ ${toUserId}`)
    } catch (err) {
        console.error("[icebreakerWorker] Error:", err.message)
    }
}

function start() {
    subscribe(EVENT_TYPE.USERS_CONNECTED, ({ fromUserId, toUserId }) => {
        setImmediate(() => handleUsersConnected({ fromUserId, toUserId }))
    })
    console.log("[icebreakerWorker] Listening for users.connected events")
}

module.exports = { start }
