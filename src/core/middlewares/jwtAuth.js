const jwt = require("jsonwebtoken")
const User = require("../../models/user")
const thrower = require("../utils/thrower")
const config = require("../config/env")

async function jwtAuth(req, res, next) {
    const token =
        req.cookies?.token ||
        req.headers["authorization"]?.split(" ")[1] ||
        req.headers["x-col-jwt"]

    if (!token) {
        return next(thrower.get("unauthorized"))
    }

    jwt.verify(token, config.JWT_SECRET, async (err, decoded) => {
        if (err || !decoded) {
            return next(thrower.get("unauthorized"))
        }
        const user = await User.findOne({ email: decoded.email })
        if (!user) {
            return next(thrower.get("user_not_exists"))
        }
        req.user = user
        next()
    })
}

module.exports = jwtAuth
