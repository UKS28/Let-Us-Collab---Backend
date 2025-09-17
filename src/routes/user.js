const jwtAuth = require("../middewares/jwtAuth")
const userController = require("../controller/user")
module.exports = (router) => {
    router.get("/users/me", jwtAuth, async (req, res) => {
        try {
            const data = await userController.getUser(req)
            res.status(200).json({ message: "Success", data })
        } catch (err) {
            res.status(err.status || 500).json({
                status: err.status || 500,
                message: err.message || 'Some Error Occured'
            })
        }
    })

    router.patch("/users/me/profile", jwtAuth, async (req, res) => {
        try {
            const data = await userController.updateProfile(req)

            res.status(200).json({ message: "Success", data })
        } catch (err) {
            res.status(err.status || 500).json({
                status: err.status || 500,
                message: err.message || 'Some Error Occured'
            })
        }

    })

    // preferences
    router.post("/users/me/preferences", jwtAuth, async (req, res) => {
        const data = await userController.createorUpdatePreference(req)
        res.status(200).json(data)
    })

    router.get("/users/me/preferences", jwtAuth, async (req, res) => {
        const data = await userController.getPreference(req)
        res.status(200).json(data)
    })

    router.get("/user/me/feeds", jwtAuth, async (req, res) => {
        const data = await userController.getFeed(req)
        res.status(200).json(data)
    })
}