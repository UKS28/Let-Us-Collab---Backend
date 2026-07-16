const ConnectionRequest = require("../../models/connectionRequest")
const User = require("../../models/user")
const thrower = require("../../core/utils/thrower")
const { redis } = require("../../core/redis/redis-utils")
const config = require("../../core/config/env")
const { publish, EVENT_TYPE } = require("../../core/events/event-bus")

module.exports = {
    sendRequest: async (req) => {
        const { status, userId } = req.params
        const sender = req.user.toObject()

        const target = await User.findById(userId)
        if (!target) {
            thrower.throw("user_not_exists")
        }
        if (userId === sender._id.toString()) {
            thrower.throw("sender_same_as_receiver")
        }

        const allowedStatus = ["Ignored", "Interested"]
        if (!allowedStatus.includes(status)) {
            thrower.throw("incorrect_status_value", allowedStatus.join(", "))
        }

        const forward = await ConnectionRequest.findOne({ fromUser: sender._id, toUser: userId })
        const reverse = await ConnectionRequest.findOne({ fromUser: userId, toUser: sender._id })
        if (forward || reverse) {
            thrower.throw("request_already_exists")
        }

        if (config.BLOOM_FILTER_ENABLE === "true" && redis) {
            await redis.call("BF.ADD", `bf:user:${sender._id.toString()}`, userId)
        }

        const connectionRequest = new ConnectionRequest({ fromUser: sender._id, toUser: userId, status })
        await connectionRequest.save()
        return connectionRequest
    },

    updateRequest: async (req) => {
        const { requestId, status } = req.params
        const user = req.user.toObject()

        const allowedStatus = ["Accepted", "Rejected"]
        if (!allowedStatus.includes(status)) {
            thrower.throw("incorrect_status_value", allowedStatus.join(", "))
        }

        const connectionRequest = await ConnectionRequest.findOne({
            _id: requestId,
            toUser: user._id,
            status: "Interested"
        })
        if (!connectionRequest) {
            thrower.throw("request_not_exists", requestId)
        }

        if (config.BLOOM_FILTER_ENABLE === "true" && redis && status === "Rejected") {
            await redis.call("BF.ADD", `bf:user:${user._id.toString()}`, connectionRequest.fromUser.toString())
        }

        connectionRequest.status = status
        await connectionRequest.save()

        // Trigger ice-breaker generation when two users become connected
        if (status === "Accepted") {
            publish(EVENT_TYPE.USERS_CONNECTED, {
                fromUserId: connectionRequest.fromUser.toString(),
                toUserId:   user._id.toString(),
            })
        }

        return connectionRequest
    },

    getMyRequests: async (req) => {
        const userId = req.user.toObject()._id
        return ConnectionRequest.find({ toUser: userId, status: "Interested" })
            .populate({ path: "fromUser", select: "-password" })
    },

    getMyConnections: async (req) => {
        const userId = req.user.toObject()._id

        const [acceptedByMe, acceptedByOthers] = await Promise.all([
            ConnectionRequest.find({ status: "Accepted", fromUser: userId })
                .populate({ path: "toUser", select: "-password" })
                .select("toUser"),
            ConnectionRequest.find({ status: "Accepted", toUser: userId })
                .populate({ path: "fromUser", select: "-password" })
                .select("fromUser"),
        ])

        return [
            ...acceptedByMe.map(r => r.toUser),
            ...acceptedByOthers.map(r => r.fromUser),
        ]
    }
}
