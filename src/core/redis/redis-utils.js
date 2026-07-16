const Redis = require("ioredis")
const config = require("../config/env")

let redis = null

if (config.BLOOM_FILTER_ENABLE === "true") {
    const connectionOptions = config.REDIS_URL
        ? config.REDIS_URL
        : { port: 6379, host: "127.0.0.1", db: 0 }

    redis = new Redis(connectionOptions)

    redis.on("error", (err) => {
        console.error("[redis] Connection error:", err.message)
    })

    redis.on("connect", () => {
        console.log("[redis] Connected")
    })
}

module.exports = { redis }
