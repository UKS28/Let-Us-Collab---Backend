const LlmProvider = require("../llm.provider")
const config = require("../../../core/config/env")

class GroqProvider extends LlmProvider {
    constructor() {
        super()
        this.apiKey = process.env.GROQ_API_KEY || ""
        this.model  = config.LLM_MODEL || "llama-3.1-8b-instant"
        if (!this.apiKey) {
            throw new Error("GROQ_API_KEY is required when LLM_PROVIDER=groq")
        }
    }

    async complete(prompt, opts = {}) {
        const maxTokens = opts.maxTokens ?? 256

        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method:  "POST",
            headers: {
                "Content-Type":  "application/json",
                "Authorization": `Bearer ${this.apiKey}`,
            },
            body: JSON.stringify({
                model:       this.model,
                messages:    [{ role: "user", content: prompt }],
                max_tokens:  maxTokens,
                temperature: opts.temperature ?? 0.7,
            }),
        })

        if (!res.ok) {
            const err = await res.text()
            throw new Error(`Groq API error ${res.status}: ${err.slice(0, 200)}`)
        }

        const data = await res.json()
        const text = data?.choices?.[0]?.message?.content
        if (!text) throw new Error("Groq returned empty response")
        return text.trim()
    }
}

module.exports = GroqProvider
