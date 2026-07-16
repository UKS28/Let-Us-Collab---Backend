/**
 * Generates script.csv with 100 users matching the current schema.
 * For use with Postman Collection Runner.
 *
 * Usage: node scripts/generateCsv.js
 */
const fs = require("fs")
const path = require("path")

const PROFILES = [
    { profession: "Frontend Developer",    skills: "React;TypeScript;Tailwind CSS;Next.js",      looking_for: "co-founder;project collaboration",    projectIdea: "AI-powered job tracker that auto-fills applications",          availability: "part-time" },
    { profession: "Backend Developer",     skills: "Node.js;Express;MongoDB;Redis",               looking_for: "project collaboration;networking",     projectIdea: "Open-source alternative to Notion with offline support",       availability: "full-time" },
    { profession: "Full Stack Developer",  skills: "React;Node.js;MongoDB;Express",               looking_for: "co-founder;mentorship",               projectIdea: "Real-time collaborative code editor with AI review",           availability: "weekends"  },
    { profession: "ML Engineer",           skills: "Python;PyTorch;Scikit-learn;MLflow",          looking_for: "mentorship;networking",               projectIdea: "AI resume screener with candidate feedback",                   availability: "part-time" },
    { profession: "UI/UX Designer",        skills: "Figma;Prototyping;User Research;Framer",      looking_for: "co-founder;project collaboration",    projectIdea: "GitHub portfolio builder that auto-generates from repos",      availability: "weekends"  },
    { profession: "DevOps Engineer",       skills: "Docker;Kubernetes;Terraform;AWS",             looking_for: "project collaboration;networking",     projectIdea: "Open-source analytics platform with privacy by default",      availability: "full-time" },
    { profession: "Mobile Developer",      skills: "React Native;Expo;Firebase;Redux",            looking_for: "freelance/gig;project collaboration", projectIdea: "Mental health journaling app with AI mood insights",           availability: "weekends"  },
    { profession: "Data Scientist",        skills: "Python;Pandas;SQL;Power BI",                  looking_for: "networking;mentorship",               projectIdea: "Climate-tech carbon footprint dashboard for companies",        availability: "part-time" },
    { profession: "Product Manager",       skills: "Roadmapping;Agile;JIRA;Analytics",            looking_for: "mentorship;networking",               projectIdea: "No-code API builder for non-developers",                      availability: "full-time" },
    { profession: "Blockchain Developer",  skills: "Solidity;Ethereum;Hardhat;Web3.js",           looking_for: "co-founder;project collaboration",    projectIdea: "On-chain credential verification for work experience",         availability: "weekends"  },
    { profession: "AI Researcher",         skills: "Python;Transformers;LangChain;RAG",           looking_for: "mentorship;project collaboration",    projectIdea: "Peer-to-peer learning platform with AI tutor",               availability: "part-time" },
    { profession: "Security Engineer",     skills: "Penetration Testing;OWASP;Python;Burp Suite", looking_for: "project collaboration;networking",    projectIdea: "Privacy-first browser extension for tracking protection",     availability: "full-time" },
    { profession: "Data Engineer",         skills: "Spark;Airflow;dbt;Snowflake",                 looking_for: "full-time role;networking",           projectIdea: "Real-time data pipeline visual debugger",                     availability: "part-time" },
    { profession: "Game Developer",        skills: "Unity;C#;Unreal Engine;Shader Programming",   looking_for: "project collaboration;co-founder",    projectIdea: "Gamified fitness app that turns workouts into RPG quests",    availability: "weekends"  },
    { profession: "Cloud Architect",       skills: "AWS;Terraform;Lambda;CloudFormation",         looking_for: "networking;mentorship",               projectIdea: "Startup infra template generator with cost estimates",        availability: "full-time" },
    { profession: "Technical Writer",      skills: "Markdown;Docusaurus;OpenAPI;Git",             looking_for: "freelance/gig;networking",            projectIdea: "Open-source docs platform with AI-powered search",           availability: "weekends"  },
    { profession: "Startup Founder",       skills: "Product Thinking;Fundraising;Agile;Leadership",looking_for: "co-founder;networking",              projectIdea: "AI legal doc reviewer for freelancers and small businesses",  availability: "full-time" },
    { profession: "Backend Developer",     skills: "Go;gRPC;Kubernetes;Kafka",                    looking_for: "project collaboration;full-time role",projectIdea: "Distributed task queue with a visual monitoring dashboard",   availability: "full-time" },
    { profession: "Frontend Developer",    skills: "Vue.js;Nuxt.js;SCSS;Webpack",                 looking_for: "project collaboration;mentorship",    projectIdea: "Zero-dependency component library with docs generator",       availability: "weekends"  },
    { profession: "Mobile Developer",      skills: "Flutter;Dart;Firebase;Bloc",                  looking_for: "co-founder;project collaboration",    projectIdea: "Local farmer marketplace connecting consumers to farms",      availability: "part-time" },
]

const FIRSTNAMES = [
    "Riya","Aman","Priya","Rohit","Anjali","Arjun","Neha","Vikas","Simran","Kabir",
    "Meera","Rahul","Shreya","Karan","Pooja","Aditya","Nidhi","Vikram","Sneha","Gaurav",
    "Tanvi","Siddharth","Ananya","Nikhil","Divya","Varun","Swati","Rajesh","Kritika","Manish",
    "Pallavi","Akash","Ruchika","Saurabh","Preeti","Vivek","Monika","Deepak","Jyoti","Sachin",
    "Alex","Jordan","Sam","Taylor","Morgan","Jamie","Casey","Riley","Avery","Quinn",
    "Liam","Emma","Noah","Olivia","Ethan","Ava","Lucas","Mia","Mason","Sophia",
    "Aiden","Isabella","Logan","Charlotte","Elijah","Amelia","James","Harper","Sebastian","Evelyn",
    "Leon","Zara","Kai","Aria","Finn","Luna","Axel","Nora","Oscar","Isla",
    "Wei","Yuki","Jin","Sakura","Ryo","Hana","Kenji","Akemi","Sora","Mei",
    "Zion","Ada","Cruz","Piper","River","Sage","Wren","Blake","Drew","Skyler",
]

const LASTNAMES = [
    "Mehta","Verma","Sharma","Kumar","Gupta","Reddy","Kapoor","Patel","Kaur","Singh",
    "Mishra","Joshi","Agarwal","Chopra","Malhotra","Rao","Pillai","Nair","Iyer","Bose",
    "Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Wilson","Moore",
    "Taylor","Anderson","Thomas","Jackson","White","Harris","Martin","Thompson","Lee","Walker",
    "Chen","Wang","Li","Zhang","Liu","Yang","Huang","Zhao","Wu","Zhou",
    "Tanaka","Suzuki","Sato","Watanabe","Yamamoto","Nakamura","Kobayashi","Ito","Saito","Kato",
    "Mueller","Schmidt","Schneider","Fischer","Weber","Meyer","Wagner","Becker","Schulz","Hoffmann",
    "Fernandez","Lopez","Gonzalez","Rodriguez","Martinez","Sanchez","Perez","Torres","Flores","Ramirez",
    "Kim","Park","Choi","Jeong","Kang","Yoon","Lim","Jang","Han","Oh",
    "Okafor","Nwosu","Adeyemi","Ibrahim","Osei","Asante","Banda","Diallo","Kofi","Obi",
]

const LEVELS = ["student","junior","mid","senior","expert"]

const header = "firstName,lastName,email,password,profession,about,skills,experience_level,looking_for,github_link,linkedin_link,projectIdea,availability"

const rows = [header]

for (let i = 0; i < 100; i++) {
    const firstName = FIRSTNAMES[i]
    const lastName  = LASTNAMES[i]
    const p         = PROFILES[i % PROFILES.length]
    const level     = LEVELS[i % LEVELS.length]
    const handle    = `${firstName.toLowerCase()}${lastName.toLowerCase()}${i}`
    const email     = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@collabseed.dev`
    const skillList = p.skills.split(";").slice(0, 2).join(" and ")
    const about     = `Passionate ${p.profession} with hands-on experience in ${skillList}. Always looking to build products that matter.`

    // Wrap fields with commas or quotes in double-quotes
    const row = [
        firstName,
        lastName,
        email,
        "Test@1234",
        p.profession,
        `"${about}"`,
        p.skills,
        level,
        p.looking_for,
        `https://github.com/${handle}`,
        `https://linkedin.com/in/${handle}`,
        `"${p.projectIdea}"`,
        p.availability,
    ].join(",")

    rows.push(row)
}

const outPath = path.join(__dirname, "..", "script.csv")
fs.writeFileSync(outPath, rows.join("\n"), "utf8")
console.log(`[generateCsv] Written ${rows.length - 1} user rows to script.csv`)
