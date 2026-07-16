const passport = require("passport")
const authService = require("./auth.service")
const jwtAuth = require("../../core/middlewares/jwtAuth")
const { authLimiter } = require("../../core/middlewares/rateLimiter")
const { authCookieOptions } = require("../../core/utils/cookieOptions")

module.exports = (router) => {
    router.post("/auth/signup", authLimiter, async (req, res, next) => {
        try {
            const data = await authService.signup(req)
            res.status(201).cookie("token", data.token, authCookieOptions()).json({ message: "User registered successfully", data })
        } catch (err) {
            next(err)
        }
    })

    router.post("/auth/login", authLimiter, async (req, res, next) => {
        try {
            const data = await authService.login(req)
            res.status(200).cookie("token", data.token, authCookieOptions()).json({ message: "Logged in successfully", data })
        } catch (err) {
            next(err)
        }
    })

    router.post("/auth/logout", (req, res) => {
        res.clearCookie("token", authCookieOptions()).status(200).json({ message: "Logged out successfully" })
    })

    router.post("/auth/change-password", jwtAuth, async (req, res, next) => {
        try {
            await authService.updatePassword(req)
            res.status(200).json({ message: "Password updated successfully" })
        } catch (err) {
            next(err)
        }
    })

    // Google OAuth
    router.get("/auth/google",
        passport.authenticate("google", { scope: ["profile", "email"] })
    )

    router.get("/auth/google/callback",
        passport.authenticate("google", { session: false, failureRedirect: "/auth/google/failure" }),
        (req, res) => {
            res.status(200).cookie("token", req.user.token, authCookieOptions()).json({ message: "Logged in with Google", data: req.user })
        }
    )

    router.get("/auth/google/failure", (req, res) => {
        res.status(401).json({ message: "Google login failed" })
    })
}
