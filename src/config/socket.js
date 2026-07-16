const socket = require("socket.io")
const crypto = require("node:crypto")
const config = require("../core/config/env")
const Chat = require("../models/chat")
const User = require("../models/user")
const thrower = require("../core/utils/thrower")

const getSecretRoomId = (userId, targetUserId) =>
    crypto
        .createHash("sha256")
        .update([userId, targetUserId].sort().join("$"))
        .digest("hex")

const initializeSocket = (server) => {
    const io = socket(server, {
        cors: { origin: config.CORS_ORIGIN, credentials: true }
    })

    io.on("connection", (socket) => {
        socket.on("joinChat", ({ firstName, senderId, receiverId }) => {
            const roomId = getSecretRoomId(senderId, receiverId)
            console.log(`[socket] ${firstName} joined room ${roomId}`)
            socket.join(roomId)
        })

        socket.on("sendMessage", async ({ firstName, lastName, senderId, receiverId, text }) => {
            try {
                const roomId = getSecretRoomId(senderId, receiverId)

                const user = await User.findById(senderId)
                if (!user) {
                    thrower.throw("user_not_exists", senderId)
                }

                let chat = await Chat.findOne({
                    participants: { $all: [senderId, receiverId] }
                })
                if (!chat) {
                    chat = new Chat({ participants: [senderId, receiverId], message: [] })
                }
                chat.message.push({ fromUser: senderId, text })
                await chat.save()

                io.to(roomId).emit("messageReceived", { fromUser: user.toObject(), text })
            } catch (err) {
                console.error("[socket] sendMessage error:", err.message)
                socket.emit("error", { message: err.message })
            }
        })

        socket.on("disconnect", () => {
            console.log("[socket] Client disconnected:", socket.id)
        })
    })
}

module.exports = initializeSocket
