const UserPreference = require("../models/userPreference")
const { redis } = require("../config/redis-utlis")
const thrower = require("../utils/thrower")
const { BLOOM_FILTER_ENABLE } = require("../resources/utility")
const ConnectionRequest = require("../models/connectionRequest")


module.exports = {
    getUser: async (req) => {
        const finalUser = req.user.toJSON ? req.user.toJSON() : { ...req.user }
        delete finalUser.password
        return finalUser
    },

    updateProfile: async (req) => {
        const user = req.user
        const payload = req.body
        const notAllowed = ["email", "password", "provider", "accountId"];
        if (Object.keys(payload).some(key => notAllowed.includes(key))) {
            thrower.throw("not_editable", notAllowed)
        }
        Object.assign(user, payload)
        await user.save()

        const finalUser = user.toJSON ? user.toJSON() : { ...user }
        delete finalUser.password
        return finalUser
    },

    // user preference
    createorUpdatePreference: async (req) => {
        const user = req.user.toObject()
        const { profession, about, skills, experience_level, location, looking_for, github_link, portfolio_link, linkedin_link } = req.body

        let preference = await UserPreference.findOne({ user: user._id })

        if (preference) {
            preference.profession = profession
            preference.about = about
            preference.skills = skills
            preference.experience_level = experience_level
            preference.location = location
            preference.looking_for = looking_for
            preference.github_link = github_link
            preference.portfolio_link = portfolio_link
            preference.linkedin_link = linkedin_link
            await preference.save()

            return { message: "Preference updated", preference }
        } else {
            preference = await UserPreference.create({
                user: user._id,
                profession,
                about,
                skills,
                experience_level,
                location,
                looking_for,
                github_link,
                portfolio_link,
                linkedin_link
            })
            return { message: "Preference Created", preference }
        }
    },

    getPreference: async (req) => {
        const user = req.user.toObject()
        let preference = await UserPreference.findOne({ user: user._id })
            .populate({
                path: "user",
                select: "-password"
            })
        if (!preference) {
            thrower.throw("Preference does not exists")
        }
        return preference
    },

    getFeed: async (req) => {
        const myId = req.user._id.toString()
        // 1. Get my preference
        const myPref = await UserPreference.findOne({ user: myId }).lean();
        if (!myPref) {
            thrower.throw("preference_not_found");
        }

        // 2. Get all users with preferences (exclude me)
        const candidates = await UserPreference.find({ user: { $ne: myId } })
            .populate({
                path: "user",
                select: "-password"
            })
            .lean()
        let filtered = candidates
        if (BLOOM_FILTER_ENABLE === "true") {
            const candidateIds = candidates.map((c) => c.user._id.toString())
            if (candidateIds.length === 0) {
                return { total: 0, page: 1, limit: 10, data: [] };
            }
            // 3. Bloom filter check in one go
            const results = await redis.call("BF.MEXISTS", `bf:user:${myId}`, ...candidateIds)
            // 4. Filter out blocked/ignored users
            filtered = candidates.filter((c, i) => results[i] === 0)
        } else {
            const requests = await myRequests(req)
            const requestIds = new Set(requests.map(id => id.toString()))
            filtered = candidates.filter(c => !requestIds.has(c.user._id.toString()))
        }

        // 5. Sort users by "looking_for" match
        const { looking_for } = myPref
        let matched = filtered
        if (looking_for) {
            matched = matched.sort((a, b) => {
                const aMatch =
                    (a.profession?.includes(looking_for) ||
                        a.experience_level?.includes(looking_for) ||
                        a.about?.includes(looking_for))
                        ? 1
                        : 0
                const bMatch =
                    (b.profession?.includes(looking_for) ||
                        b.experience_level?.includes(looking_for) ||
                        b.about?.includes(looking_for))
                        ? 1
                        : 0
                return bMatch - aMatch
            })
        }

        // 6. Pagination
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const skip = (page - 1) * limit

        const paginated = matched.slice(skip, skip + limit)

        // 7. Return response
        return {
            total: matched.length,
            page,
            limit,
            data: paginated,
        }
    }
}

const myRequests = async (req) => {
    const user = req.user.toObject()
    const sentByMe = await ConnectionRequest.find({
        fromUser: user._id
    }).populate([
        {
            path: "toUser",
            select: "-password"
        }
    ]).select("toUser")

    const sentByOthers = await ConnectionRequest.find({
        toUser: user._id
    }).populate([
        {
            path: "fromUser",
            select: "-password"
        }
    ]).select("fromUser")

    const sentByMeIds = sentByMe.map(req => req.toUser._id)
    const sentByOthersIds = sentByOthers.map(req => req.fromUser._id)
    const myFeed = [...sentByMeIds, ...sentByOthersIds]
    return myFeed
}