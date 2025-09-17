const EventEmitter = require("events").EventEmitter
const emitter = new EventEmitter()
const EVENT_TYPE = {
    USER_SIGNUP: "user_signup",
    SEND_REQUEST: "send_request",
}
module.exports = {
    EVENT_TYPE,
    publish: async (type, event) => {
        emitter.emit(type, event)
    },

    subscribe: async (type, listener) => {
        emitter.on(type, listener)
    }
}