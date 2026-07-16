/**
 * Creates 2 test users with preferences — enough to test the full flow:
 * signup → feed → connect → icebreakers → chat
 *
 * Usage: node scripts/createTestUsers.js
 */
require("dotenv").config()
const mongoose       = require("mongoose")
const config         = require("../src/core/config/env")
const User           = require("../src/models/user")
const UserPreference = require("../src/models/userPreference")

const TEST_USERS = [
    {
        user: {
            firstName: "Alice",
            lastName:  "Dev",
            email:     "alice@test.com",
            password:  "Test@1234",
            provider:  "local",
        },
        preference: {
            profession:       "Full Stack Developer",
            about:            "I love building products end to end. Currently exploring AI integrations and looking for a co-founder to build something meaningful.",
            skills:           ["React", "Node.js", "MongoDB", "TypeScript", "Docker"],
            experience_level: "mid",
            looking_for:      ["co-founder", "project collaboration"],
            projectIdea:      "An AI-powered teammate finder for hackathons — exactly what we are building!",
            availability:     "weekends",
            github_link:      "https://github.com/alice-dev",
            linkedin_link:    "https://linkedin.com/in/alice-dev",
        }
    },
    {
        user: {
            firstName: "Bob",
            lastName:  "ML",
            email:     "bob@test.com",
            password:  "Test@1234",
            provider:  "local",
        },
        preference: {
            profession:       "ML Engineer",
            about:            "Passionate about applying ML to real products. Strong in Python and PyTorch. Looking for a strong frontend co-founder to build an AI startup.",
            skills:           ["Python", "PyTorch", "FastAPI", "LangChain", "Docker"],
            experience_level: "senior",
            looking_for:      ["co-founder", "mentorship"],
            projectIdea:      "Build an AI agent that automates repetitive developer workflows — testing, PR reviews, deployments.",
            availability:     "part-time",
            github_link:      "https://github.com/bob-ml",
            linkedin_link:    "https://linkedin.com/in/bob-ml",
        }
    }
]

async function run() {
    await mongoose.connect(config.MONGO_URI)
    console.log("[test-users] Connected to MongoDB\n")

    for (const { user: userData, preference: prefData } of TEST_USERS) {
        const existing = await User.findOne({ email: userData.email })
        if (existing) {
            console.log(`  ⚠  ${userData.email} already exists — skipping`)
            continue
        }
        const user = new User(userData)
        await user.save()
        await UserPreference.create({ user: user._id, ...prefData })
        console.log(`  ✓  Created: ${userData.firstName} ${userData.lastName} (${userData.email})`)
    }

    console.log(`
┌─────────────────────────────────────────────────────┐
│  Test Credentials                                   │
├─────────────────────────────────────────────────────┤
│  User 1  alice@test.com  /  Test@1234               │
│  User 2  bob@test.com    /  Test@1234               │
├─────────────────────────────────────────────────────┤
│  Test flow:                                         │
│  1. Login as alice → see Bob in feed                │
│  2. Send "Interested" to Bob                        │
│  3. Login as bob → accept Alice's request           │
│  4. Open chat → see AI icebreaker chips             │
│  5. Chat in real-time (open both tabs)              │
└─────────────────────────────────────────────────────┘
`)
    await mongoose.disconnect()
    process.exit(0)
}

run().catch(err => {
    console.error("[test-users] Error:", err.message)
    process.exit(1)
})
