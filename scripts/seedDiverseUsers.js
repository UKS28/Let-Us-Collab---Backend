/**
 * Replaces the homogeneous 100-user seed with a SMALL, DIVERSE dataset
 * so you can actually verify similarity ranking works.
 *
 * Tiers (relative to Alice — Full Stack, React, co-founder, AI product):
 *   HIGH   → should rank top, score typically > 0.55
 *   MEDIUM → some overlap, score ~0.45–0.55
 *   LOW    → different domain, should be filtered out at MIN_MATCH_SCORE=0.50
 *
 * Usage:
 *   node scripts/seedDiverseUsers.js --reset   # wipe old seed + insert diverse set
 *   node scripts/seedDiverseUsers.js           # upsert only (skip delete)
 *
 * Then ensure .env has:
 *   MATCH_STRATEGY=embedding
 *   MIN_MATCH_SCORE=0.50
 *
 * Login: alice@test.com / Test@1234
 * Feed:  GET /user/me/feeds  → expect total ~6–9, not 100+
 */
require("dotenv").config()
const mongoose       = require("mongoose")
const config         = require("../src/core/config/env")
const User           = require("../src/models/user")
const UserPreference = require("../src/models/userPreference")
const aiService      = require("../src/modules/ai/ai.service")
const buildProfileText = require("../src/modules/ai/utils/buildProfileText")

// ── Alice is the viewer — log in as her to test the feed ─────────────────────
const ALICE = {
    user: {
        firstName: "Alice", lastName: "Dev",
        email: "alice@test.com", password: "Test@1234", provider: "local",
    },
    preference: {
        profession: "Full Stack Developer",
        about: "Building web products with React and Node. Want a technical co-founder for an AI teammate-matching startup.",
        skills: ["React", "Node.js", "MongoDB", "TypeScript", "Docker"],
        experience_level: "mid",
        looking_for: ["co-founder", "project collaboration"],
        projectIdea: "AI-powered hackathon teammate finder with semantic profile matching",
        availability: "weekends",
        github_link: "https://github.com/alice-dev",
        linkedin_link: "https://github.com/alice-dev",
    },
    tier: "VIEWER",
}

// ── Candidates — intentionally DIFFERENT text per tier ───────────────────────
const CANDIDATES = [
    // HIGH — should appear at top for Alice
    {
        tier: "HIGH",
        user: { firstName: "Bob", lastName: "ML", email: "bob@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "ML Engineer",
            about: "Ship ML features in production. Need a React/Node co-founder for an AI developer-tools startup.",
            skills: ["Python", "PyTorch", "FastAPI", "LangChain", "Docker"],
            experience_level: "senior",
            looking_for: ["co-founder"],
            projectIdea: "AI agents for automated code review and deployment pipelines",
            availability: "part-time",
            github_link: "https://github.com/bob-ml",
            linkedin_link: "https://linkedin.com/in/bob-ml",
        },
    },
    {
        tier: "HIGH",
        user: { firstName: "Carol", lastName: "Stack", email: "carol@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Full Stack Developer",
            about: "MERN stack builder obsessed with hackathons. Looking for a co-founder to ship an AI matching product.",
            skills: ["React", "Node.js", "Express", "MongoDB", "Redux"],
            experience_level: "mid",
            looking_for: ["co-founder", "project collaboration"],
            projectIdea: "Semantic search platform to match indie hackers by skills and project ideas",
            availability: "weekends",
            github_link: "https://github.com/carol-stack",
            linkedin_link: "https://linkedin.com/in/carol-stack",
        },
    },
    {
        tier: "HIGH",
        user: { firstName: "Mia", lastName: "AI", email: "mia@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "AI Engineer",
            about: "RAG pipelines and embedding search. Seeking full-stack partner for AI SaaS.",
            skills: ["Python", "LangChain", "OpenAI", "React", "Vector DB"],
            experience_level: "senior",
            looking_for: ["co-founder"],
            projectIdea: "B2B tool that matches engineering teams using vector similarity on profiles",
            availability: "full-time",
            github_link: "https://github.com/mia-ai",
            linkedin_link: "https://linkedin.com/in/mia-ai",
        },
    },

    // MEDIUM — partial overlap
    {
        tier: "MEDIUM",
        user: { firstName: "Emma", lastName: "API", email: "emma@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Backend Developer",
            about: "REST APIs and PostgreSQL. Open to side projects but not necessarily co-founding.",
            skills: ["Node.js", "PostgreSQL", "Redis", "GraphQL"],
            experience_level: "mid",
            looking_for: ["project collaboration"],
            projectIdea: "Open-source API monitoring dashboard for small teams",
            availability: "part-time",
            github_link: "https://github.com/emma-api",
            linkedin_link: "https://linkedin.com/in/emma-api",
        },
    },
    {
        tier: "MEDIUM",
        user: { firstName: "Frank", lastName: "Ops", email: "frank@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "DevOps Engineer",
            about: "Kubernetes and CI/CD pipelines. Interested in infra-heavy startup ideas.",
            skills: ["Docker", "Kubernetes", "Terraform", "AWS", "Linux"],
            experience_level: "senior",
            looking_for: ["project collaboration", "networking"],
            projectIdea: "Self-hosted PaaS for indie developers on a budget",
            availability: "weekends",
            github_link: "https://github.com/frank-ops",
            linkedin_link: "https://linkedin.com/in/frank-ops",
        },
    },
    {
        tier: "MEDIUM",
        user: { firstName: "Noah", lastName: "Mobile", email: "noah@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Mobile Developer",
            about: "React Native apps for iOS and Android. Weekend builder.",
            skills: ["React Native", "Expo", "Firebase", "TypeScript"],
            experience_level: "junior",
            looking_for: ["project collaboration", "mentorship"],
            projectIdea: "Habit tracker with social accountability groups",
            availability: "weekends",
            github_link: "https://github.com/noah-mobile",
            linkedin_link: "https://linkedin.com/in/noah-mobile",
        },
    },

    // LOW — different domain; should drop off at MIN_MATCH_SCORE=0.50
    {
        tier: "LOW",
        user: { firstName: "Henry", lastName: "Design", email: "henry@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Graphic Designer",
            about: "Brand identity and print design for fashion labels. No coding background.",
            skills: ["Illustrator", "Photoshop", "Branding", "Typography"],
            experience_level: "expert",
            looking_for: ["freelance/gig", "networking"],
            projectIdea: "Luxury fashion lookbook design for boutique brands",
            availability: "full-time",
            github_link: "https://github.com/henry-design",
            linkedin_link: "https://linkedin.com/in/henry-design",
        },
    },
    {
        tier: "LOW",
        user: { firstName: "Iris", lastName: "Writer", email: "iris@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Content Writer",
            about: "SEO blog posts and newsletter copy for B2B SaaS companies.",
            skills: ["Copywriting", "SEO", "Grammar", "WordPress"],
            experience_level: "mid",
            looking_for: ["freelance/gig"],
            projectIdea: "Ghostwriting service for startup founder LinkedIn posts",
            availability: "part-time",
            github_link: "https://github.com/iris-writer",
            linkedin_link: "https://linkedin.com/in/iris-writer",
        },
    },
    {
        tier: "LOW",
        user: { firstName: "Jack", lastName: "Coach", email: "jack@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Fitness Coach",
            about: "Personal training and nutrition plans. Building a solo wellness brand.",
            skills: ["Personal Training", "Nutrition", "Motivation", "Instagram"],
            experience_level: "expert",
            looking_for: ["networking"],
            projectIdea: "12-week body transformation program for busy professionals",
            availability: "full-time",
            github_link: "https://github.com/jack-coach",
            linkedin_link: "https://linkedin.com/in/jack-coach",
        },
    },
    {
        tier: "LOW",
        user: { firstName: "Kate", lastName: "Realtor", email: "kate@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Real Estate Agent",
            about: "Residential property sales in suburban markets. Licensed agent 8 years.",
            skills: ["Negotiation", "Sales", "Market Analysis", "Client Relations"],
            experience_level: "expert",
            looking_for: ["networking"],
            projectIdea: "Neighbourhood guide app for first-time home buyers",
            availability: "full-time",
            github_link: "https://github.com/kate-realtor",
            linkedin_link: "https://linkedin.com/in/kate-realtor",
        },
    },
    {
        tier: "LOW",
        user: { firstName: "Leo", lastName: "Music", email: "leo@test.com", password: "Test@1234", provider: "local" },
        preference: {
            profession: "Music Producer",
            about: "Electronic music production and live DJ sets. Ableton and hardware synths.",
            skills: ["Ableton", "Mixing", "Mastering", "Sound Design"],
            experience_level: "senior",
            looking_for: ["project collaboration"],
            projectIdea: "Collaborative sample pack marketplace for bedroom producers",
            availability: "weekends",
            github_link: "https://github.com/leo-music",
            linkedin_link: "https://linkedin.com/in/leo-music",
        },
    },
]

const ALL_USERS = [ALICE, ...CANDIDATES]

async function wipeOldSeed() {
    // Remove the homogeneous 100-user batch + any previous @test.com users
    const oldUsers = await User.find({
        $or: [
            { email: { $regex: /@collabseed\.dev$/ } },
            { email: { $regex: /@test\.com$/ } },
        ],
    }).select("_id email")

    const ids = oldUsers.map(u => u._id)
    if (ids.length === 0) {
        console.log("[diverse] No old seed users to remove")
        return
    }

    await UserPreference.deleteMany({ user: { $in: ids } })
    await User.deleteMany({ _id: { $in: ids } })
    console.log(`[diverse] Removed ${ids.length} old users (@collabseed.dev + @test.com)`)
}

async function upsertUser({ user: userData, preference: prefData, tier }) {
    let user = await User.findOne({ email: userData.email })

    if (user) {
        Object.assign(user, { firstName: userData.firstName, lastName: userData.lastName })
        await user.save()
    } else {
        user = new User(userData)
        await user.save()
    }

    let pref = await UserPreference.findOne({ user: user._id })
    if (pref) {
        Object.assign(pref, prefData)
        pref.embedding = undefined
        pref.embeddingModel = undefined
        pref.embeddingUpdatedAt = undefined
        await pref.save()
    } else {
        pref = await UserPreference.create({ user: user._id, ...prefData })
    }

    console.log(`  ✓  [${tier.padEnd(6)}] ${userData.firstName} ${userData.lastName} <${userData.email}>`)
    return pref
}

async function embedAll() {
    console.log("\n[diverse] Generating embeddings (first run downloads ~90MB model)...")
    const prefs = await UserPreference.find({}).select("+embedding").lean()
    let done = 0

    for (const pref of prefs) {
        const text = buildProfileText(pref)
        if (!text.trim()) continue

        const [vector] = await aiService.embed([text])
        await UserPreference.findByIdAndUpdate(pref._id, {
            embedding:          vector,
            embeddingModel:     config.EMBEDDING_MODEL,
            embeddingUpdatedAt: new Date(),
        })
        done++
    }

    console.log(`[diverse] Embedded ${done} profiles`)
}

async function printScorePreview() {
    const cosineSimilarity = require("../src/core/utils/cosineSimilarity")
    const alice = await User.findOne({ email: "alice@test.com" })
    if (!alice) return

    const alicePref = await UserPreference.findOne({ user: alice._id }).select("+embedding").lean()
    if (!alicePref?.embedding?.length) return

    const others = await UserPreference.find({ user: { $ne: alice._id } })
        .select("+embedding")
        .populate({ path: "user", select: "firstName lastName email" })
        .lean()

    const scored = others
        .map(p => ({
            name:  `${p.user.firstName} ${p.user.lastName}`,
            email: p.user.email,
            score: p.embedding?.length ? cosineSimilarity(alicePref.embedding, p.embedding) : -1,
        }))
        .sort((a, b) => b.score - a.score)

    const minScore = parseFloat(config.MIN_MATCH_SCORE) || 0
    console.log("\n┌─ Alice's feed preview (cosine similarity) ─────────────────────")
    console.log(`│  MATCH_STRATEGY=${config.MATCH_STRATEGY}  MIN_MATCH_SCORE=${minScore}`)
    console.log("├──────────────────────────────────────────────────────────────")
    for (const row of scored) {
        const pct   = row.score >= 0 ? `${Math.round(row.score * 100)}%` : "N/A"
        const pass  = row.score >= minScore ? "✓ in feed" : "✗ filtered"
        console.log(`│  ${pct.padStart(4)}  ${pass.padEnd(10)}  ${row.name} (${row.email})`)
    }
    const inFeed = scored.filter(r => r.score >= minScore).length
    console.log(`├──────────────────────────────────────────────────────────────`)
    console.log(`│  Expected feed total: ${inFeed} users (not 100+)`)
    console.log("└──────────────────────────────────────────────────────────────\n")
}

async function run() {
    const shouldReset = process.argv.includes("--reset")

    await mongoose.connect(config.MONGO_URI)
    console.log("[diverse] Connected to MongoDB\n")

    if (shouldReset) {
        await wipeOldSeed()
    } else {
        console.log("[diverse] Skipping wipe (pass --reset to delete old @collabseed.dev users)\n")
    }

    console.log("[diverse] Upserting diverse test users...")
    for (const entry of ALL_USERS) {
        await upsertUser(entry)
    }

    await embedAll()
    await printScorePreview()

    console.log("Login as alice@test.com / Test@1234")
    console.log("Then: GET http://localhost:3000/user/me/feeds")
    console.log("Top matches should be Bob, Carol, Mia — NOT Henry/Iris/Jack\n")

    await mongoose.disconnect()
    process.exit(0)
}

run().catch(err => {
    console.error("[diverse] Fatal:", err)
    process.exit(1)
})
