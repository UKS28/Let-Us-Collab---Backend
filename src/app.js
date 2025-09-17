const express = require("express")
const cookieParser = require('cookie-parser')
const app = express()
const cors = require("cors")
const http = require("http")
require("dotenv").config()

const connectDB = require("./config/database")
const router = require('./routes/index')
const passport = require("./config/passport")
const initializeSocket = require("./config/socket")
const PORT = 3000
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}))
app.use(express.json())
app.use(cookieParser())
app.use('/', router)
app.use(passport.initialize())

// Global error handler (must come last)
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(err.status || 500).json({
        status: err.status || 500,
        message: err.message || "Internal Server Error"
    })
})

const server = http.createServer(app)
initializeSocket(server)

connectDB()
    .then(() => {
        console.log("Connected to DataBase")
        server.listen(PORT, () => {
            console.log(`Server Listening on Port : ${PORT}`)
        })
    }).catch(err => {
        console.log("Error While connecting to server", err)
    })