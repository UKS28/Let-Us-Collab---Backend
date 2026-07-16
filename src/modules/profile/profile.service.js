const UserPreference = require("../../models/userPreference")
const thrower = require("../../core/utils/thrower")
const { publish, EVENT_TYPE } = require("../../core/events/event-bus")

module.exports = {
    getUser: async (req) => {
        const user = req.user.toJSON ? req.user.toJSON() : { ...req.user }
        delete user.password
        return user
    },

    updateProfile: async (req) => {
        const user = req.user
        const payload = req.body
        const notAllowed = ["email", "password", "provider", "accountId"]
        if (Object.keys(payload).some(key => notAllowed.includes(key))) {
            thrower.throw("not_editable", notAllowed.join(", "))
        }
        Object.assign(user, payload)
        await user.save()
        const result = user.toJSON ? user.toJSON() : { ...user }
        delete result.password
        return result
    },

    createOrUpdatePreference: async (req) => {
        const userId = req.user.toObject()._id
        const {
            profession, about, skills, experience_level,
            looking_for, github_link, linkedin_link,
            projectIdea, availability,
        } = req.body

        const fields = {
            profession, about, skills, experience_level,
            looking_for, github_link, linkedin_link,
            projectIdea, availability,
        }

        let pref = await UserPreference.findOne({ user: userId })

        if (pref) {
            Object.assign(pref, fields)
            await pref.save()
            // Fire-and-forget: embedding worker picks this up asynchronously
            publish(EVENT_TYPE.PROFILE_UPDATED, { preferenceId: pref._id.toString() })
            return { message: "Preference updated", preference: pref }
        }

        pref = await UserPreference.create({ user: userId, ...fields })
        publish(EVENT_TYPE.PROFILE_UPDATED, { preferenceId: pref._id.toString() })
        return { message: "Preference created", preference: pref }
    },

    getPreference: async (req) => {
        const userId = req.user.toObject()._id
        const pref = await UserPreference.findOne({ user: userId })
            .populate({ path: "user", select: "-password" })
        if (!pref) thrower.throw("preference_not_found")
        return pref
    }
}
