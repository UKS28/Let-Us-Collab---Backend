/**
 * Seed script — creates 100 realistic users + preferences directly in MongoDB.
 *
 * Usage:
 *   node scripts/seedUsers.js           # add users (skip existing emails)
 *   node scripts/seedUsers.js --clear   # wipe seeded users first, then re-seed
 *
 * Requires a valid .env file with MONGO_URI set.
 * All seeded users get password: Test@1234
 */
require("dotenv").config()
const mongoose = require("mongoose")
const config   = require("../src/core/config/env")
const User           = require("../src/models/user")
const UserPreference = require("../src/models/userPreference")

// ── Data pools ────────────────────────────────────────────────────────────────

const PROFILES = [
    // Frontend
    { profession: "Frontend Developer",   skills: ["React", "TypeScript", "Tailwind CSS", "Next.js", "GraphQL"] },
    { profession: "Frontend Developer",   skills: ["Vue.js", "Nuxt.js", "SCSS", "Webpack", "Jest"] },
    { profession: "Frontend Developer",   skills: ["Angular", "RxJS", "NgRx", "Material UI", "Cypress"] },
    // Backend
    { profession: "Backend Developer",    skills: ["Node.js", "Express", "MongoDB", "Redis", "Docker"] },
    { profession: "Backend Developer",    skills: ["Python", "Django", "PostgreSQL", "Celery", "AWS"] },
    { profession: "Backend Developer",    skills: ["Go", "gRPC", "Kubernetes", "Kafka", "PostgreSQL"] },
    { profession: "Backend Developer",    skills: ["Java", "Spring Boot", "Hibernate", "MySQL", "RabbitMQ"] },
    { profession: "Backend Developer",    skills: ["Ruby on Rails", "PostgreSQL", "Redis", "Sidekiq", "Heroku"] },
    // Full Stack
    { profession: "Full Stack Developer", skills: ["React", "Node.js", "MongoDB", "Express", "TypeScript"] },
    { profession: "Full Stack Developer", skills: ["Next.js", "Prisma", "PostgreSQL", "tRPC", "Vercel"] },
    { profession: "Full Stack Developer", skills: ["MERN Stack", "Redux", "JWT", "REST APIs", "Docker"] },
    // Mobile
    { profession: "Mobile Developer",     skills: ["React Native", "Expo", "Firebase", "Redux", "TypeScript"] },
    { profession: "Mobile Developer",     skills: ["Flutter", "Dart", "Firebase", "Bloc", "Riverpod"] },
    { profession: "Mobile Developer",     skills: ["Swift", "SwiftUI", "Core Data", "Combine", "Xcode"] },
    { profession: "Mobile Developer",     skills: ["Kotlin", "Jetpack Compose", "Room", "Coroutines", "Retrofit"] },
    // AI / ML
    { profession: "ML Engineer",          skills: ["Python", "PyTorch", "Scikit-learn", "MLflow", "FastAPI"] },
    { profession: "ML Engineer",          skills: ["TensorFlow", "Keras", "Pandas", "NumPy", "GCP"] },
    { profession: "AI Researcher",        skills: ["Python", "Transformers", "LangChain", "RAG", "FAISS"] },
    { profession: "Data Scientist",       skills: ["Python", "Pandas", "SQL", "Power BI", "Matplotlib"] },
    { profession: "Data Engineer",        skills: ["Spark", "Airflow", "dbt", "Snowflake", "BigQuery"] },
    // DevOps / Cloud
    { profession: "DevOps Engineer",      skills: ["Docker", "Kubernetes", "Terraform", "CI/CD", "AWS"] },
    { profession: "Cloud Architect",      skills: ["AWS", "Terraform", "Lambda", "S3", "CloudFormation"] },
    { profession: "Site Reliability Eng", skills: ["Prometheus", "Grafana", "Helm", "Kubernetes", "Python"] },
    // Design
    { profession: "UI/UX Designer",       skills: ["Figma", "Prototyping", "User Research", "Design Systems", "Framer"] },
    { profession: "UI/UX Designer",       skills: ["Adobe XD", "Sketch", "Wireframing", "A/B Testing", "Accessibility"] },
    { profession: "Product Designer",     skills: ["Figma", "Systems Thinking", "Usability Testing", "Framer", "Notion"] },
    // Product
    { profession: "Product Manager",      skills: ["Roadmapping", "Agile", "JIRA", "Analytics", "User Interviews"] },
    { profession: "Product Manager",      skills: ["Figma", "Notion", "SQL", "OKRs", "A/B Testing"] },
    // Security / Blockchain
    { profession: "Security Engineer",    skills: ["Penetration Testing", "OWASP", "Python", "Burp Suite", "Linux"] },
    { profession: "Blockchain Developer", skills: ["Solidity", "Ethereum", "Hardhat", "Web3.js", "IPFS"] },
    // Others
    { profession: "Game Developer",       skills: ["Unity", "C#", "Unreal Engine", "Shader Programming", "Blender"] },
    { profession: "Technical Writer",     skills: ["Markdown", "Docusaurus", "OpenAPI", "Git", "Notion"] },
    { profession: "Marketing Engineer",   skills: ["Growth Hacking", "SEO", "Python", "Analytics", "Copywriting"] },
    { profession: "Startup Founder",      skills: ["Product Thinking", "Fundraising", "Go-to-Market", "Agile", "Leadership"] },
]

const LOOKING_FOR_POOL = [
    ["co-founder", "project collaboration"],
    ["project collaboration", "networking"],
    ["mentorship", "networking"],
    ["co-founder", "mentorship"],
    ["freelance/gig", "project collaboration"],
    ["full-time role", "networking"],
    ["mentorship", "project collaboration"],
    ["co-founder", "networking"],
    ["freelance/gig", "networking"],
    ["full-time role", "mentorship"],
]

const PROJECT_IDEAS = [
    "AI-powered job application tracker that auto-fills forms and tracks rejections",
    "Open-source alternative to Notion with offline-first support",
    "Peer-to-peer freelance platform without platform fees using crypto payments",
    "Real-time collaborative code editor with built-in AI code review",
    "Mental health journaling app with mood tracking and AI insights",
    "GitHub-based portfolio builder that auto-generates a stunning site from repos",
    "Language exchange platform matching native speakers for real conversation",
    "Local farmer marketplace app connecting consumers directly with farms",
    "AI resume screener that gives candidates feedback before applying",
    "Habit tracker with accountability groups and gentle public commitment",
    "Open-source Figma plugin ecosystem with one-click dev handoff",
    "Climate-tech dashboard aggregating carbon footprint data for companies",
    "Micro-SaaS idea validator using AI to research market and competitors",
    "Developer tool for visualising complex database query plans interactively",
    "Community platform for indie hackers to build in public together",
    "No-code API builder letting non-devs create REST APIs from spreadsheets",
    "Smart expense splitter for long-term roommates with recurring payments",
    "On-chain credential system for verifiable work experience",
    "AI tutor for competitive programming that explains solutions step by step",
    "Remote team social layer — virtual water cooler with async check-ins",
    "Startup equity calculator and cap table manager for early teams",
    "Open-source Google Analytics alternative with privacy by default",
    "AI-powered legal document reviewer for freelancers and small businesses",
    "Peer lending platform for university students with social reputation scores",
    "Gamified fitness app that turns workouts into RPG quests with friends",
]

const AVAILABILITY_POOL = ["weekends", "part-time", "full-time"]

const ABOUT_TEMPLATES = [
    (p, s) => `${p} with a passion for building products that solve real problems. Currently exploring ${s[0]} and ${s[1]}.`,
    (p, s) => `I'm a ${p} who loves clean code and great user experiences. Strong in ${s.slice(0,3).join(", ")}.`,
    (p, s) => `${p} looking to collaborate on ambitious side projects. I bring deep experience in ${s[0]} and ${s[1]}.`,
    (p, s) => `Indie builder and ${p}. I've shipped multiple side projects using ${s[0]}. Looking for driven teammates.`,
    (p, s) => `${p} by day, indie hacker by night. Obsessed with ${s[0]} and building things people actually use.`,
    (p, s) => `Experienced ${p} passionate about open source. Contributing to the ${s[0]} ecosystem whenever I can.`,
    (p, s) => `${p} with startup experience. Built and shipped products with ${s.slice(0,2).join(" and ")}. Let's build something great.`,
    (p, s) => `Self-taught ${p} who loves learning in public. Currently deepening knowledge of ${s[0]} and ${s[1]}.`,
]

const FIRST_NAMES = [
    "Riya","Aman","Priya","Rohit","Anjali","Arjun","Neha","Vikas","Simran","Kabir",
    "Meera","Rahul","Shreya","Karan","Pooja","Aditya","Nidhi","Vikram","Sneha","Gaurav",
    "Tanvi","Siddharth","Ananya","Nikhil","Divya","Varun","Swati","Rajesh","Kritika","Manish",
    "Pallavi","Akash","Ruchika","Saurabh","Preeti","Vivek","Monika","Deepak","Jyoti","Sachin",
    "Ritika","Pankaj","Shweta","Ankit","Madhuri","Harish","Geeta","Suresh","Kavita","Anil",
    "Alex","Jordan","Sam","Taylor","Morgan","Jamie","Casey","Riley","Avery","Quinn",
    "Liam","Emma","Noah","Olivia","Ethan","Ava","Lucas","Mia","Mason","Sophia",
    "Aiden","Isabella","Logan","Charlotte","Elijah","Amelia","James","Harper","Sebastian","Evelyn",
    "Leon","Zara","Kai","Aria","Finn","Luna","Axel","Nora","Oscar","Isla",
    "Wei","Yuki","Jin","Sakura","Ryo","Hana","Kenji","Akemi","Sora","Mei",
]

const LAST_NAMES = [
    "Mehta","Verma","Sharma","Kumar","Gupta","Reddy","Kapoor","Patel","Kaur","Singh",
    "Mishra","Joshi","Agarwal","Chopra","Malhotra","Rao","Pillai","Nair","Iyer","Bose",
    "Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Wilson","Moore",
    "Taylor","Anderson","Thomas","Jackson","White","Harris","Martin","Thompson","Lee","Walker",
    "Chen","Wang","Li","Zhang","Liu","Yang","Huang","Zhao","Wu","Zhou",
    "Tanaka","Suzuki","Sato","Watanabe","Yamamoto","Nakamura","Kobayashi","Ito","Saito","Kato",
    "Mueller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann",
    "Fernandez","Lopez","Gonzalez","Rodriguez","Martinez","Sanchez","Perez","Torres","Flores","Ramirez",
    "Kim","Park","Choi","Jeong","Kang","Yoon","Lim","Jang","Han","Oh",
    "Okafor","Nwosu","Adeyemi","Ibrahim","Musa","Osei","Asante","Banda","Diallo","Kofi",
]

function pick(arr)           { return arr[Math.floor(Math.random() * arr.length)] }
function pickN(arr, n)       { return [...arr].sort(() => 0.5 - Math.random()).slice(0, n) }
function githubHandle(first, last) { return `${first.toLowerCase()}${last.toLowerCase()}${Math.floor(Math.random()*99)}` }

function generateUser(index) {
    const firstName  = FIRST_NAMES[index % FIRST_NAMES.length]
    const lastName   = LAST_NAMES[Math.floor(index / FIRST_NAMES.length) % LAST_NAMES.length]
    const email      = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${index}@collabseed.dev`
    const profile    = PROFILES[index % PROFILES.length]
    const skills     = pickN(profile.skills, Math.floor(Math.random() * 2) + 3)
    const levels     = ["student", "junior", "mid", "senior", "expert"]
    const handle     = githubHandle(firstName, lastName)

    return {
        user: { firstName, lastName, email, password: "Test@1234", provider: "local" },
        preference: {
            profession:       profile.profession,
            about:            pick(ABOUT_TEMPLATES)(profile.profession, skills),
            skills,
            experience_level: pick(levels),
            looking_for:      pick(LOOKING_FOR_POOL),
            projectIdea:      pick(PROJECT_IDEAS),
            availability:     pick(AVAILABILITY_POOL),
            github_link:      `https://github.com/${handle}`,
            linkedin_link:    `https://linkedin.com/in/${handle}`,
        }
    }
}

// ── Seed ─────────────────────────────────────────────────────────────────────

async function seed() {
    const shouldClear = process.argv.includes("--clear")
    const count       = parseInt(process.argv.find(a => a.startsWith("--count="))?.split("=")[1]) || 100

    await mongoose.connect(config.MONGO_URI)
    console.log("[seed] Connected to MongoDB")

    if (shouldClear) {
        const emails = Array.from({ length: count }, (_, i) => {
            const fn = FIRST_NAMES[i % FIRST_NAMES.length]
            const ln = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length]
            return `${fn.toLowerCase()}.${ln.toLowerCase()}${i}@collabseed.dev`
        })
        const deleted = await User.deleteMany({ email: { $in: emails } })
        console.log(`[seed] Cleared ${deleted.deletedCount} existing seeded users`)
    }

    let created = 0, skipped = 0

    for (let i = 0; i < count; i++) {
        const { user: userData, preference: prefData } = generateUser(i)

        const exists = await User.findOne({ email: userData.email })
        if (exists) { skipped++; continue }

        const user = new User(userData)
        await user.save()                             // triggers bcrypt hash

        await UserPreference.create({ user: user._id, ...prefData })

        created++
        if (created % 10 === 0) {
            console.log(`[seed] ${created}/${count} created...`)
        }
    }

    console.log(`\n[seed] Done!`)
    console.log(`  Created : ${created}`)
    console.log(`  Skipped : ${skipped} (already existed)`)
    console.log(`  Password: Test@1234 (for all seeded users)`)
    console.log(`\nRun embeddings next:`)
    console.log(`  npm run backfill:embeddings`)

    await mongoose.disconnect()
    process.exit(0)
}

seed().catch(err => {
    console.error("[seed] Fatal:", err)
    process.exit(1)
})
