const LlmProvider = require("../llm.provider")
const config = require("../../../core/config/env")

class GeminiProvider extends LlmProvider {
    constructor() {
        super()
        this.apiKey = process.env.GEMINI_API_KEY || ""
        this.model  = config.LLM_MODEL || "gemini-2.5-flash"
        if (!this.apiKey) {
            throw new Error("GEMINI_API_KEY is required when LLM_PROVIDER=gemini")
        }
    }

    async complete(prompt, opts = {}) {
        const maxTokens = opts.maxTokens ?? 256
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`

        const res = await fetch(url, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    maxOutputTokens: maxTokens,
                    temperature:     opts.temperature ?? 0.7,
                },
            }),
        })

        if (!res.ok) {
            const err = await res.text()
            throw new Error(`Gemini API error ${res.status}: ${err.slice(0, 200)}`)
        }

        const data = await res.json()
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text
        if (!text) throw new Error("Gemini returned empty response")
        return text.trim()
    }
}

module.exports = GeminiProvider
