const passport = require("passport")
const GoogleStrategy = require("passport-google-oauth20").Strategy
const { BASE_URL } = require("../resources/utility")
const userController = require("../controller/user")

passport.use(new GoogleStrategy({
    clientID: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    callbackURL: `${BASE_URL}/google/callback`
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const user = await userController.googleSignup(profile)
        done(null, user)
    } catch (err) {
        done(err, null)
    }
}
))

module.exports = passport