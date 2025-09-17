const mongoose = require("mongoose")
const messageSchema = new mongoose.Schema({
    fromUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    text: {
        type: String,
        required: true
    },
}, { timestamps: true })

const chatSchema = new mongoose.Schema({
    participants: [
        { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    ],
    message: [messageSchema]
}, { timestamps: true })

module.exports = mongoose.model("Chat", chatSchema)

// chat :
// participants : [ auserid, buserid],
// message : [ {fromUser (can be populated), toUser, text } ]


