require("dotenv").config()
const { z } = require("zod")

const schema = z.object({
    // server
    PORT:                z.string().default("3000"),
    CORS_ORIGIN:         z.string().default("http://localhost:5173"),
    // database
    MONGO_URI:           z.string().min(1, "MONGO_URI is required"),
    // auth
    JWT_SECRET:          z.string().min(1, "JWT_SECRET is required"),
    CLIENT_ID:           z.string().default(""),
    CLIENT_SECRET:       z.string().default(""),
    BASE_URL:            z.string().default(""),
    // redis (optional — set BLOOM_FILTER_ENABLE=false to skip)
    REDIS_URL:           z.string().default(""),
    BLOOM_FILTER_ENABLE: z.string().default("false"),
    // ai — Phase 1+
    AI_PROVIDER:         z.string().default("local"),
    EMBEDDING_MODEL:     z.string().default("Xenova/all-MiniLM-L6-v2"),
    MATCH_STRATEGY:      z.string().default("embedding"),
    VECTOR_BACKEND:      z.string().default("memory"),
    // Drop feed candidates below this cosine score (embedding mode only). 0 = no filter.
    MIN_MATCH_SCORE:     z.string().default("0.80"),
    // llm — Phase 5+ (none = disabled, app still works via templates)
    LLM_PROVIDER:        z.string().default("none"),
    LLM_MODEL:           z.string().default("gemini-2.5-flash"),
    LLM_MAX_TOKENS:      z.string().default("256"),
    // rag — Phase 6+
    RAG_ENABLED:         z.string().default("false"),
    RAG_TOP_K:           z.string().default("5"),
})

const result = schema.safeParse(process.env)

if (!result.success) {
    console.error("[config] Missing or invalid environment variables:")
    result.error.issues.forEach(i => {
        console.error(`  - ${i.path.join(".")}: ${i.message}`)
    })
    process.exit(1)
}

module.exports = result.data
