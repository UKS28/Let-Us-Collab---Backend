const {subscribe } = require("./event-bus")
module.exports = {
    start: () => {
        subscribe(EVENT)
    }
}