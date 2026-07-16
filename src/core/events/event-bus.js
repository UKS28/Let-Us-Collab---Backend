const EventEmitter = require("node:events").EventEmitter
const emitter = new EventEmitter()

const EVENT_TYPE = {
    // existing
    USER_SIGNUP:      "user_signup",
    SEND_REQUEST:     "send_request",
    // Phase 1 — triggers embedding worker
    PROFILE_UPDATED:  "profile.updated",
    // Phase 2 — triggers ice-breaker worker
    USERS_CONNECTED:  "users.connected",
    // Phase 4 — data flywheel + digest
    MATCH_VIEWED:     "match.viewed",
    DIGEST_WEEKLY:    "digest.weekly",
}

module.exports = {
    EVENT_TYPE,

    publish: (type, payload) => {
        emitter.emit(type, payload)
    },

    subscribe: (type, listener) => {
        emitter.on(type, listener)
    },
}
