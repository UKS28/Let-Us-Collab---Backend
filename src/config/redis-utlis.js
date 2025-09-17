const Redis = require("ioredis")
const { BLOOM_FILTER_ENABLE } = require("../resources/utility")
const REDIS_CONFIG = {
    "port": "6379",
    "host": "127.0.0.1",
    "db": 0
}

function createClient() {
    let client = new Redis(REDIS_CONFIG)
    return client
}
let redis = null
if (BLOOM_FILTER_ENABLE === "true") {
    redis = createClient()
}
module.exports = {
    redis,
    createClient
}