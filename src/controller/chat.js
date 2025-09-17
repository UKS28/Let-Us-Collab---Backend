const Chat = require("../models/chat")
const ConnectionRequest = require("../models/connectionRequest")
const thrower = require("../utils/thrower")

module.exports = {
    getChat: async (req) => {
        const user = req.user.toObject()
        const receiverId = req.params.receiverId

        // if they are friend
        const isRequestExists = await ConnectionRequest.findOne({
            $or: [
                { fromUser: user._id, toUser: receiverId, status: "Accepted" },
                { toUser: user._id, fromUser: receiverId, status: "Accepted" }
            ]
        })

        if (!isRequestExists) {
            thrower.throw("request_not_exists")
        }

        let chat = await Chat.findOne({
            participants: { $all: [user._id, receiverId] }
        }).populate({
            path: "message.fromUser",
            select: "firstName lastName profileUrl"
        })

        // if no chat exist save and empty Chat:
        if (!chat) {
            chat = new Chat({
                participants: [user._id, receiverId],
                message: []
            })
            await chat.save()
        }
        return chat
    }
}
