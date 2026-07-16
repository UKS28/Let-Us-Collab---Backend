const Chat = require("../../models/chat")
const ConnectionRequest = require("../../models/connectionRequest")
const thrower = require("../../core/utils/thrower")

module.exports = {
    getChat: async (req) => {
        const userId = req.user.toObject()._id
        const { receiverId } = req.params

        const isConnected = await ConnectionRequest.findOne({
            $or: [
                { fromUser: userId, toUser: receiverId, status: "Accepted" },
                { fromUser: receiverId, toUser: userId, status: "Accepted" },
            ]
        })
        if (!isConnected) {
            thrower.throw("request_not_exists")
        }

        let chat = await Chat.findOne({
            participants: { $all: [userId, receiverId] }
        }).populate({ path: "message.fromUser", select: "firstName lastName profileUrl" })

        if (!chat) {
            chat = new Chat({ participants: [userId, receiverId], message: [] })
            await chat.save()
        }

        return chat
    }
}
