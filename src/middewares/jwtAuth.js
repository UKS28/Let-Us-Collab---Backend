const { JWT_SECRET } = require("../resources/utility")
const thrower = require("../utils/thrower")
const User = require("../models/user")
const jwt = require("jsonwebtoken")

async function jwtAuth(req, res, next) {
    const token = req.cookies?.token || req.headers["authorization"]?.split(" ")[1] || req.headers["x-col-jwt"]

    if (!token) {
        return next(thrower.get("unauthorized"))
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
        if (err || !decoded) {
            return next(thrower.get("unauthorized"))
        }
        const { email } = decoded
        let user = await User.findOne({ email: email })
        if (!user) {
            return next(thrower.get("user_not_exists"))
        }
        req.user = user
        next()
    })
}

module.exports = jwtAuth
