const jwtAuth = require("../../core/middlewares/jwtAuth")
const { aiLimiter } = require("../../core/middlewares/rateLimiter")
const generationService = require("./generation.service")
const llmService = require("./llm.service")

module.exports = (router) => {
    // Profile assistant — paste GitHub bio / resume text → structured profile fields
    router.post("/ai/profile-assistant", jwtAuth, aiLimiter, async (req, res, next) => {
        try {
            const { rawText } = req.body
            const result = await generationService.analyzeProfile(rawText)
            res.status(200).json({
                message: "Profile analyzed",
                data:    result,
                source:  "llm",
            })
        } catch (err) {
            next(err)
        }
    })

    // Health / status — lets frontend know if AI assist is available
    router.get("/ai/status", jwtAuth, (req, res) => {
        res.status(200).json({
            llmEnabled: llmService.isEnabled(),
            provider:   llmService.isEnabled() ? process.env.LLM_PROVIDER : "none",
        })
    })
}
