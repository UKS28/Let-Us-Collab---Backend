const ConnectionRequest = require("../models/connectionRequest");
const { redis } = require("../config/redis-utlis")
const thrower = require("../utils/thrower");
const User = require("../models/user");
const { BLOOM_FILTER_ENABLE } = require("../resources/utility");

module.exports = {
    // request Creation
    sendRequest: async (req) => {
        const { status, userId } = req.params
        // from - sender(me), to -> userId (other) 
        const sender = req.user.toObject()
        const isUserExists = await User.findById(userId)
        if (!isUserExists) {
            thrower.throw("user_not_exists")
        }
        // console.log(userId, sender._id)
        if (userId === sender._id.toString()) {
            thrower.throw("sender_same_as_receiver")
        }
        const allowedStatus = ["Ignored", "Interested"]
        if (!allowedStatus.includes(status)) {
            thrower.throw("incorrect_status_value")
        }
        const isExists = await ConnectionRequest.findOne({ fromUser: sender._id, toUser: userId })
        if (isExists) {
            thrower.throw("request_already_exists")
        }
        const isReverseExists = await ConnectionRequest.findOne({ toUser: sender._id, fromUser: userId })
        if (isReverseExists) {
            thrower.throw("request_already_exists")
        }
        if (BLOOM_FILTER_ENABLE === "true") {
            await redis.call("BF.ADD", `bf:user:${sender._id.toString()}`, userId);
        }
        const connectionRequest = new ConnectionRequest({ fromUser: sender._id, toUser: userId, status })
        await connectionRequest.save()
        return connectionRequest
    },

    updateRequest: async (req) => {
        const { requestId, status } = req.params
        const allowedStatus = ["Accepted", "Rejected"]
        const user = req.user.toObject()
        if (!allowedStatus.includes(status)) {
            thrower.throw("incorrect_status_value", allowedStatus)
        }
        const connectionRequest = await ConnectionRequest.findOne({ _id: requestId, toUser: user._id, status: "Interested" })
        if (!connectionRequest) {
            thrower.throw("request_not_exists", requestId)
        }
        if (BLOOM_FILTER_ENABLE === "true" && status === "Rejected") {
            await redis.call("BF.ADD", `bf:user:${user._id.toString()}`, connectionRequest.fromUser.toString());
        }
        Object.assign(connectionRequest, { status })
        await connectionRequest.save()
        return connectionRequest
    },

    // the request I get from others
    getMyRequests: async (req) => {
        // to is this user and status is pending
        const user = req.user.toObject()
        // console.log(user)
        const pendingRequests = await ConnectionRequest.find({ toUser: user._id, status: "Interested" }).populate({
            path: "fromUser",
            select: "-password"
        })
        return pendingRequests
    },

    getMyConnections: async (req) => {
        // from is this user and to is this user and status is accepted.
        const user = req.user.toObject()
        const acceptedByOthers = await ConnectionRequest.find({
            status: "Accepted",
            fromUser: user._id
        }).populate([
            {
                path: "toUser",
                select: "-password"
            }
        ]).select("toUser")

        const acceptedByMe = await ConnectionRequest.find({
            status: "Accepted",
            toUser: user._id
        }).populate([
            {
                path: "fromUser",
                select: "-password"
            }
        ]).select("fromUser")

        const acceptedByOthersIds = acceptedByOthers.map(req => req.toUser)
        const acceptedByMeIds = acceptedByMe.map(req => req.fromUser)
        const myConnections = [...acceptedByMeIds, ...acceptedByOthersIds]
        return myConnections
    },



}

