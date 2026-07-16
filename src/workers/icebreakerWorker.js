const { subscribe, EVENT_TYPE } = require("../core/events/event-bus")
const UserPreference = require("../models/userPreference")
const Chat = require("../models/chat")

/**
 * Generates 3 personalised conversation starters from two preference docs.
 * Template-based → $0 cost. Will upgrade to LLM in Phase 5 via the same interface.
 */
function generateIcebreakers(myPref, theirPref) {
    const openers = []

    // 1. Shared skills — strongest signal
    const sharedSkills = (myPref.skills || []).filter(s =>
        (theirPref.skills || []).some(t => t.toLowerCase() === s.toLowerCase())
    )
    if (sharedSkills.length > 0) {
        openers.push(
            `You both know ${sharedSkills[0]}! Ask how they're using it in their current project.`
        )
    }

    // 2. Their project idea — most personal opener
    if (theirPref.projectIdea) {
        const idea = theirPref.projectIdea.slice(0, 80)
        openers.push(`I noticed you're working on: "${idea}" — tell me more!`)
    }

    // 3. Shared intent (looking_for overlap)
    const sharedIntent = (myPref.looking_for || []).filter(l =>
        (theirPref.looking_for || []).includes(l)
    )
    if (sharedIntent.length > 0) {
        openers.push(
            `We're both looking for ${sharedIntent[0]} — what kind of project are you thinking about?`
        )
    }

    // 4. Complementary professions — great for co-founder matching
    if (
        theirPref.profession &&
        myPref.profession &&
        theirPref.profession.toLowerCase() !== myPref.profession.toLowerCase()
    ) {
        openers.push(
            `As a ${theirPref.profession}, what's the biggest challenge you're solving right now?`
        )
    }

    // 5. Generic fallbacks (always relevant for builders)
    const fallbacks = [
        "What's one project you've been itching to build but haven't started yet?",
        "What's your ideal collaboration setup — async or real-time?",
        "What's the one skill you're trying to level up this year?",
        "What does your ideal co-builder look like?",
    ]
    for (const fb of fallbacks) {
        if (openers.length >= 3) break
        openers.push(fb)
    }

    return openers.slice(0, 3)
}

const handleUsersConnected = async ({ fromUserId, toUserId }) => {
    try {
        // Load both preferences (no embedding needed here)
        const [prefA, prefB] = await Promise.all([
            UserPreference.findOne({ user: fromUserId }).lean(),
            UserPreference.findOne({ user: toUserId }).lean(),
        ])

        if (!prefA || !prefB) return

        const icebreakers = generateIcebreakers(prefA, prefB)

        // Find existing chat or create one — set icebreakers once
        const existing = await Chat.findOne({
            participants: { $all: [fromUserId, toUserId] }
        })

        if (existing) {
            // Only set if not already generated (idempotent)
            if (!existing.icebreakers || existing.icebreakers.length === 0) {
                existing.icebreakers = icebreakers
                await existing.save()
            }
        } else {
            await Chat.create({
                participants: [fromUserId, toUserId],
                message: [],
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
