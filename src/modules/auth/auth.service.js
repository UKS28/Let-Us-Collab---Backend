const User = require("../../models/user")
const UserPreference = require("../../models/userPreference")
const thrower = require("../../core/utils/thrower")

const formatUser = (payload) => {
    const user = {}
    if (payload.firstName)  user.firstName  = payload.firstName
    if (payload.lastName)   user.lastName   = payload.lastName
    if (payload.email)      user.email      = payload.email
    if (payload.password)   user.password   = payload.password
    if (payload.profileUrl) user.profileUrl = payload.profileUrl
    if (payload.accountId)  user.accountId  = payload.accountId
    return user
}

module.exports = {
    signup: async (req) => {
        const { email, firstName, password } = req.body
        if (!email || !firstName || !password) {
            thrower.throw("Please provide email, firstName, and password")
        }
        const existing = await User.getUser({ email })
        if (existing) {
            thrower.throw("already_registered", email)
        }
        const user = new User({ ...formatUser(req.body), provider: "local" })
        await user.save()

        // create empty preference doc so getFeed never fails on a new user
        await UserPreference.create({ user: user._id })

        const token = user.generateJwtToken()
        const result = user.toObject()
        delete result.password
        return { ...result, token }
    },

    login: async (req) => {
        const { email, password } = req.body
        if (!email || !password) {
            thrower.throw("Please provide email and password")
        }
        const user = await User.getUser({ email })
        if (!user) {
            thrower.throw("user_not_exists", email)
        }
        const isMatch = await user.comparePassword(password)
        if (!isMatch) {
            thrower.throw("email_password_incorrect")
        }
        const token = user.generateJwtToken()
        const result = user.toObject()
        delete result.password
        return { ...result, token }
    },

    updatePassword: async (req) => {
        const user = await User.getUser({ email: req.user.email })
        if (!user) {
            thrower.throw("user_not_exists", req.user.email)
        }
        const { oldPassword, newPassword } = req.body
        const isSame = await user.comparePassword(oldPassword)
        if (!isSame) {
            thrower.throw("incorrect_password")
        }
        if (oldPassword === newPassword) {
            thrower.throw("new_password_is_same_as_old")
        }
        user.password = newPassword
        await user.save()
    },

    googleSignup: async (profile) => {
        const email = profile.emails[0].value
        let user = await User.getUser({ email })
        if (!user) {
            user = new User({
                firstName:  profile.name.givenName,
                lastName:   profile.name.familyName,
                email,
                provider:   "google",
                profileUrl: profile.photos[0].value,
                accountId:  profile.id
            })
            await user.save()
            await UserPreference.create({ user: user._id })
        }
        const token = user.generateJwtToken()
        const result = user.toObject()
        delete result.password
        return { ...result, token }
    }
}
