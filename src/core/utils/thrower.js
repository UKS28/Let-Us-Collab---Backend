const errors = require("./error.json")
const util = require("node:util")

module.exports = {
    get: function (code, ...args) {
        const err = errors[code] || {}
        const errMessage = err.message || code
        const error = new Error(util.format(errMessage, ...args))
        error.status = err.status || 500
        return error
    },

    throw: function (code, ...args) {
        throw this.get(code, ...args)
    }
}
