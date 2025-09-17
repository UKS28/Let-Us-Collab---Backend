const socket = require("socket.io")
const crypto = require("crypto")
const Chat = require("../models/chat")
const User = require("../models/user")
const thrower = require("../utils/thrower")

const getSecretRoomId = (userId, targetUserId) => {
    return crypto
        .createHash("sha256")
        .update([userId, targetUserId].sort().join("$"))
        .digest("hex")
}


const initializeSocket = (server) => {
    const io = socket(server, {
        cors: {
            origin: "http://localhost:5173"
        }
    })

    io.on("connection", (socket) => {

        socket.on("joinChat", ({ firstName, senderId, receiverId }) => {
            const roomId = getSecretRoomId(senderId, receiverId)
            console.log(firstName + " joined Room " + roomId)
            socket.join(roomId)
        })

        socket.on("sendMessage", async ({
            firstName,
            lastName,
            senderId,
            receiverId,
            text
        }) => {
            const roomId = getSecretRoomId(senderId, receiverId)
            const user = await User.findById(senderId)
            if (!user) {
                thrower.throw("user_not_exists", senderId)
            }
            let chat = await Chat.findOne({
                participants: { $all: [senderId, receiverId] }
            })
            if (!chat) {
                chat = new Chat({
                    participants: [senderId, receiverId],
                    message: []
                })
            }
            chat.message.push({ fromUser: senderId, text })
            await chat.save()
            io.to(roomId).emit("messageReceived", { fromUser: user.toObject(), text })
        })
        socket.on("disconnect", () => { })
    })
}

module.exports = initializeSocket