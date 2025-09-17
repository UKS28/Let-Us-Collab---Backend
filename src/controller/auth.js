const User = require("../models/user")
const thrower = require("../utils/thrower")
const UserPreference = require("../models/userPreference")

const formatUser = (payload) => {
    let user = {}
    if (payload.firstName) user.firstName = payload.firstName
    if (payload.lastName) user.lastName = payload.lastName
    if (payload.email) user.email = payload.email
    if (payload.password) user.password = payload.password
    if (payload.phoneNumber) user.phoneNumber = payload.phoneNumber
    if (payload.profileUrl) user.profileUrl = payload.profileUrl
    if (payload.accountId) user.accountId = payload.accountId
    return user
}

module.exports = {
    signup: async (req) => {
        const { email, firstName, password } = req.body
        if (!email || !firstName || !password) {
            thrower.throw("Please Provide Data")
        }
        const isUserExists = await User.getUser({ email })
        if (isUserExists) {
            thrower.throw("already_registered", email)
        }
        const user = new User({ ...formatUser(req.body), provider: "local" })
        await user.save()
        const preference = new UserPreference({
            user: user._id
        })
        await preference.save()
        const token = user.generateJwtToken()
        // console.log("token", token)
        return {
            ...user.toObject(),
            token
        }
    },

    login: async (req) => {
        // console.log(req.body)
        const { email, password } = req.body
        if (!email || !password) {
            thrower.throw("Please provide Required Data")
        }
        const user = await User.getUser({ email })
        if (!user) {
            thrower.throw("user_not_exists", email)
        }
        const isMatch = user.comparePassword(password)
        if (!isMatch) {
            thrower.throw("email_password_incorrect")
        }
        const token = user.generateJwtToken()
        // console.log("token", token, user)
        const result = { ...user._doc, token }
        delete result.password
        return result
    },

    updatePassword: async (req) => {
        const user = await User.getUser({ email: req.user.email })
        if (!user) {
            thrower.throw("user_not_exists", req.user.email)
        }
        // console.log(user)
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
        // console.log(profile)
        let user = await User.getUser({ email })
        if (!user) {
            user = new User({
                firstName: profile.name.givenName,
                lastName: profile.name.familyName,
                email,
                provider: "google",
                profileUrl: profile.photos[0].value,
                accountId: profile.id
            })
            await user.save()
        }
        const token = user.generateJwtToken()
        return { ...user._doc, token }
    }
}