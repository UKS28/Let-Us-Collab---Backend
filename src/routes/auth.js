const passport = require("passport")
const userController = require("../controller/auth")
const jwtAuth = require("../middewares/jwtAuth")

module.exports = (router) => {
    router.post('/auth/signup', async (req, res) => {
        try {
            const data = await userController.signup(req)
            res.status(201).cookie("token", data.token).json({ message: "User Registered Succesfully", data })
            // Todo : Can send a welcome email async operation
        } catch (err) {
            res.status(err.status || 500).json({
                status: err.status || 500,
                message: err.message || 'Some Error Occured'
            })
        }

    })

    router.post('/auth/login', async (req, res) => {
        try {
            const data = await userController.login(req)
            res.status(200).cookie("token", data.token).json({ message: "User Logged in Succesfully", data })

        } catch (err) {
            res.status(err.status || 500).json({
                status: err.status || 500,
                message: err.message || 'Some Error Occured'
            })
        }
    })

    router.post('/auth/logout', async (req, res) => {
        try {
            res.cookie("token", "").status(200).json({ message: "User Logged Out Successfully" })
        } catch (err) {
            res.status(err.status || 500).json({
                status: err.status || 500,
                message: err.message || 'Some Error Occured'
            })
        }
    })

    router.post('/auth/change-password', jwtAuth, async (req, res) => {
        try {
            const data = await userController.updatePassword(req)
            res.status(200).json({ message: "Password Updated Sucessfully", data })
        } catch (err) {
            res.status(err.status || 500).json({
                status: err.status || 500,
                message: err.message || 'Some Error Occured'
            })

        }
    })

    router.get("/test", (req, res) => {
        res.send('<a href="/google/signup">Go to Google</a>');
    })

    // google 
    router.get("/auth/google",
        passport.authenticate("google", { scope: ["profile", "email"] })
    )
    // todo : add success url and route 
    router.get("auth/google/callback",
        passport.authenticate("google", { session: false, failureRedirect: "/google/callback/failure" }),
        (req, res) => {
            res.status(200).cookie("token", req.user.token).json({ message: "User Logged in with Google", data: req.user })
        }
    )

    router.get("/google/callback/failure", (req, res) => {
        res.status(401).json({ message: "Google login failed" })
    })
}