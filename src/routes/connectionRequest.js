const connectionRequest = require("../controller/connectionRequest")
const jwtAuth = require("../middewares/jwtAuth")

module.exports = (router) => {
    router.post("/request/send/:status/:userId", jwtAuth, async (req, res) => {
        const data = await connectionRequest.sendRequest(req)
        res.status(201).json({ message: "Request Send Succesfully", data })
    })

    router.patch("/request/send/:status/:requestId", jwtAuth, async (req, res) => {
        const data = await connectionRequest.updateRequest(req)
        res.status(201).json({ message: "Request status updated", data })
    })

    router.get("/me/requests", jwtAuth, async (req, res) => {
        const data = await connectionRequest.getMyRequests(req)
        res.status(200).json({ message: "Success", data })
    })

    router.get("/me/connections", jwtAuth, async (req, res) => {
        const data = await connectionRequest.getMyConnections(req)
        res.status(200).json({ message: "Success", data })
    })


}