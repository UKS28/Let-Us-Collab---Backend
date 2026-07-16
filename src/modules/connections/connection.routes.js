const connectionService = require("./connection.service")
const jwtAuth = require("../../core/middlewares/jwtAuth")

module.exports = (router) => {
    router.post("/request/send/:status/:userId", jwtAuth, async (req, res, next) => {
        try {
            const data = await connectionService.sendRequest(req)
            res.status(201).json({ message: "Request sent successfully", data })
        } catch (err) {
            next(err)
        }
    })

    router.patch("/request/send/:status/:requestId", jwtAuth, async (req, res, next) => {
        try {
            const data = await connectionService.updateRequest(req)
            res.status(200).json({ message: "Request status updated", data })
        } catch (err) {
            next(err)
        }
    })

    router.get("/me/requests", jwtAuth, async (req, res, next) => {
        try {
            const data = await connectionService.getMyRequests(req)
            res.status(200).json({ message: "Success", data })
        } catch (err) {
            next(err)
        }
    })

    router.get("/me/connections", jwtAuth, async (req, res, next) => {
        try {
            const data = await connectionService.getMyConnections(req)
            res.status(200).json({ message: "Success", data })
        } catch (err) {
            next(err)
        }
    })
}
