const rateLimit = require("express-rate-limit")

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: 429, message: "Too many auth attempts. Please try again in 15 minutes." }
})

const feedLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
    message: { status: 429, message: "Too many requests. Please slow down." }
})

module.exports = { authLimiter, feedLimiter }
