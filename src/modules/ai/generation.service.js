const llmService = require("./llm.service")
const parseLlmJson = require("./utils/parseLlmJson")
const {
    icebreakerPrompt,
    matchReasonPrompt,
    profileAssistantPrompt,
} = require("./utils/llmPrompts")

// ── Template fallbacks ($0, always available) ────────────────────────────────

function templateIcebreakers(myPref, theirPref) {
    const openers = []

    const sharedSkills = (myPref.skills || []).filter(s =>
        (theirPref.skills || []).some(t => t.toLowerCase() === s.toLowerCase())
    )
    if (sharedSkills.length > 0) {
        openers.push(`You both know ${sharedSkills[0]}! Ask how they're using it in their current project.`)
    }

    if (theirPref.projectIdea) {
        openers.push(`I noticed you're working on: "${theirPref.projectIdea.slice(0, 80)}" — tell me more!`)
    }

    const sharedIntent = (myPref.looking_for || []).filter(l =>
        (theirPref.looking_for || []).includes(l)
    )
    if (sharedIntent.length > 0) {
        openers.push(`We're both looking for ${sharedIntent[0]} — what kind of project are you thinking about?`)
    }

    if (theirPref.profession && myPref.profession &&
        theirPref.profession.toLowerCase() !== myPref.profession.toLowerCase()) {
        openers.push(`As a ${theirPref.profession}, what's the biggest challenge you're solving right now?`)
    }

    const fallbacks = [
        "What's one project you've been itching to build but haven't started yet?",
        "What's your ideal collaboration setup — async or real-time?",
        "What's the one skill you're trying to level up this year?",
    ]
    for (const fb of fallbacks) {
        if (openers.length >= 3) break
        openers.push(fb)
    }

    return openers.slice(0, 3)
}

function templateMatchReason(myPref, candidatePref, score) {
    const shared = (candidatePref.skills || []).filter(s =>
        (myPref.skills || []).map(x => x.toLowerCase()).includes(s.toLowerCase())
    )
    if (shared.length > 0) {
        return `Shared skills: ${shared.slice(0, 3).join(", ")}`
    }
    if (typeof score === "number" && score > 0 && score <= 1) {
        return `${Math.round(score * 100)}% profile match`
    }
    return "Complementary collaboration potential"
}

// ── LLM-enhanced generation ────────────────────────────────────────────────

async function generateIcebreakers(myPref, theirPref) {
    if (!llmService.isEnabled()) {
        return templateIcebreakers(myPref, theirPref)
    }

    const raw = await llmService.complete(icebreakerPrompt(myPref, theirPref), { maxTokens: 200 })
    if (!raw) return templateIcebreakers(myPref, theirPref)

    try {
        const parsed = parseLlmJson(raw)
        const list   = parsed.icebreakers || parsed.openers
        if (Array.isArray(list) && list.length > 0) {
            return list.slice(0, 3).map(s => String(s).slice(0, 150))
        }
    } catch (err) {
        console.warn("[generation] icebreaker JSON parse failed:", err.message)
    }

    return templateIcebreakers(myPref, theirPref)
}

async function generateMatchReason(myPref, candidatePref, score = 0) {
    const scorePct = score > 0 && score <= 1 ? Math.round(score * 100) : null

    if (!llmService.isEnabled()) {
        return templateMatchReason(myPref, candidatePref, score)
    }
    console.log(scorePct)
    const raw = await llmService.complete(
        matchReasonPrompt(myPref, candidatePref, scorePct ?? "?"),
        { maxTokens: 80 }
    )
    if (!raw) return templateMatchReason(myPref, candidatePref, score)

    try {
        const parsed = parseLlmJson(raw)
        if (parsed.reason) return String(parsed.reason).slice(0, 120)
    } catch {
        // LLM returned plain text — use it directly if short enough
        if (raw.length <= 120) return raw
    }

    return templateMatchReason(myPref, candidatePref, score)
}

async function analyzeProfile(rawText) {
    if (!rawText || !rawText.trim()) {
        return { profession: "", about: "", skills: [], projectIdea: "" }
    }

    if (!llmService.isEnabled()) {
        const err = new Error("LLM is disabled. Set LLM_PROVIDER=gemini or groq and add an API key.")
        err.status = 503
        throw err
    }

    const raw = await llmService.complete(profileAssistantPrompt(rawText), { maxTokens: 400 })
    if (!raw) {
        const err = new Error("LLM request failed. Check API key and quota.")
        err.status = 502
        throw err
    }

    try {
        const parsed = parseLlmJson(raw)
        return {
            profession:  String(parsed.profession  || "").slice(0, 100),
            about:       String(parsed.about       || "").slice(0, 500),
            skills:      Array.isArray(parsed.skills) ? parsed.skills.slice(0, 12).map(String) : [],
            projectIdea: String(parsed.projectIdea || "").slice(0, 300),
        }
    } catch (err) {
        const e = new Error("Could not parse LLM response. Try again with clearer text.")
        e.status = 422
        throw e
    }
}

module.exports = {
    generateIcebreakers,
    generateMatchReason,
    analyzeProfile,
    templateIcebreakers,
    templateMatchReason,
}
