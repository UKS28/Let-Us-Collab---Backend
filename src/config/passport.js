const passport = require("passport")
const GoogleStrategy = require("passport-google-oauth20").Strategy
const config = require("../core/config/env")
const authService = require("../modules/auth/auth.service")

passport.use(new GoogleStrategy({
    clientID:     config.CLIENT_ID,
    clientSecret: config.CLIENT_SECRET,
    callbackURL:  `${config.BASE_URL}/auth/google/callback`
}, async (accessToken, refreshToken, profile, done) => {
    try {
        const user = await authService.googleSignup(profile)
        done(null, user)
    } catch (err) {
        done(err, null)
    }
}))

module.exports = passport
