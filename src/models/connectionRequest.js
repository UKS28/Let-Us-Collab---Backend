const mongoose = require("mongoose")

const ConnectionRequestSchema = new mongoose.Schema({
    fromUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    toUser: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        required: true,
        enum: ["Accepted", "Rejected", "Ignored", "Interested"]
    }
}, { timestamps: true }
)

module.exports = mongoose.model("ConnectionRequests", ConnectionRequestSchema)