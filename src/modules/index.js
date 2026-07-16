const express = require("express")
const router = express.Router()

require("./auth/auth.routes")(router)
require("./profile/profile.routes")(router)
require("./matching/matching.routes")(router)
require("./connections/connection.routes")(router)
require("./chat/chat.routes")(router)

module.exports = router
