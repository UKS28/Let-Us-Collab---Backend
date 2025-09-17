const express = require("express")
const router = express.Router()


require("./auth")(router)
require("./user")(router)
require("./connectionRequest")(router)
require("./chat")(router)



module.exports = router