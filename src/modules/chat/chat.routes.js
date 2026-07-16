const chatService = require("./chat.service")
const jwtAuth = require("../../core/middlewares/jwtAuth")

module.exports = (router) => {
    router.get("/chats/:receiverId", jwtAuth, async (req, res, next) => {
        try {
            const data = await chatService.getChat(req)
            res.status(200).json({ data })
        } catch (err) {
            next(err)
        }
    })
}
