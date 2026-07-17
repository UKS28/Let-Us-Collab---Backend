/**
 * Extract JSON from LLM output — handles raw JSON or ```json fences.
 */
function parseLlmJson(text) {
    const trimmed = (text || "").trim()
    const fenced  = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
    const jsonStr = fenced ? fenced[1].trim() : trimmed
    return JSON.parse(jsonStr)
}

module.exports = parseLlmJson
