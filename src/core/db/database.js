const mongoose = require("mongoose")
const config = require("../config/env")

const connectDB = async () => {
    console.log(config.MONGO_URI)
    await mongoose.connect(config.MONGO_URI)
}

module.exports = connectDB
