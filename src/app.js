const config = require("./core/config/env")    // must be first — validates env at boot

const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const http = require("node:http")

const connectDB = require("./core/db/database")
const router = require("./modules/index")
const passport = require("./config/passport")
const initializeSocket = require("./config/socket")
const embeddingWorker  = require("./workers/embeddingWorker")
const icebreakerWorker = require("./workers/icebreakerWorker")

const app = express()

// Render / Fly sit behind a reverse proxy — needed for secure cookies
app.set("trust proxy", 1)

app.use(cors({ origin: config.CORS_ORIGIN, credentials: true }))
app.use(express.json())
app.use(cookieParser())
app.use(passport.initialize())
app.use("/", router)

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(err.status || 500).json({
        status: err.status || 500,
        message: err.message || "Internal Server Error"
    })
})

const server = http.createServer(app)
initializeSocket(server)

// Start async workers — must be registered before any events can fire
embeddingWorker.start()
icebreakerWorker.start()

connectDB()
    .then(() => {
        console.log("[db] Connected to MongoDB")
        server.listen(config.PORT, () => {
            console.log(`[server] Listening on port ${config.PORT}`)
        })
    })
    .catch(err => {
        console.error("[db] Connection failed:", err)
        process.exit(1)
    })
