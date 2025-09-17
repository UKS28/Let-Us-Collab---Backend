const errors = require("./error.json")
const util = require("util")

module.exports = {
    get: function (code, ...args) {
        let err = errors[code] || {}
        let errMessage = err.message || code
        let error = new Error(util.format(errMessage, ...args))
        error.status = err.status || 500
        return error
    },

    throw: function (code, ...args) {
        throw this.get(code, ...args)
    }
}