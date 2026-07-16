const profileService = require("./profile.service")
const jwtAuth = require("../../core/middlewares/jwtAuth")

module.exports = (router) => {
    router.get("/users/me", jwtAuth, async (req, res, next) => {
        try {
            const data = await profileService.getUser(req)
            res.status(200).json({ message: "Success", data })
        } catch (err) {
            next(err)
        }
    })

    router.patch("/users/me/profile", jwtAuth, async (req, res, next) => {
        try {
            const data = await profileService.updateProfile(req)
            res.status(200).json({ message: "Profile updated", data })
        } catch (err) {
            next(err)
        }
    })

    router.post("/users/me/preferences", jwtAuth, async (req, res, next) => {
        try {
            const data = await profileService.createOrUpdatePreference(req)
            res.status(200).json(data)
        } catch (err) {
            next(err)
        }
    })

    router.get("/users/me/preferences", jwtAuth, async (req, res, next) => {
        try {
            const data = await profileService.getPreference(req)
            res.status(200).json(data)
        } catch (err) {
            next(err)
        }
    })
}
