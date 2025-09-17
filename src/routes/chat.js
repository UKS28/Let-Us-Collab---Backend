const { getChat } = require("../controller/chat")
const jwtAuth = require("../middewares/jwtAuth")

module.exports = (router) => {
  router.get("/chats/:receiverId", jwtAuth, async (req, res) => {
    try {
      const data = await getChat(req)
      res.status(200).json({ data })
    } catch (err) {
      res.status(err.status || 500).json({
        status: err.status || 500,
        message: err.message || 'Some Error Occured'
      })
    }
  })
}