const matchingService = require("./matching.service")
const jwtAuth = require("../../core/middlewares/jwtAuth")
const { feedLimiter } = require("../../core/middlewares/rateLimiter")

module.exports = (router) => {
    router.get("/user/me/feeds", jwtAuth, feedLimiter, async (req, res, next) => {
        try {
            const data = await matchingService.getFeed(req)
            res.status(200).json(data)
        } catch (err) {
            next(err)
        }
    })
}
