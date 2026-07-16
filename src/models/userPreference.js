const mongoose = require("mongoose")

// ── Extracted GitHub data (populated by the GitHub extraction feature) ────────
const githubDataSchema = new mongoose.Schema({
    username:     { type: String },
    bio:          { type: String },
    topLanguages: [{ type: String }],
    pinnedRepos: [{
        name:        String,
        description: String,
        language:    String,
        stars:       Number,
    }],
    extractedAt: { type: Date },
}, { _id: false })

// ── Extracted LinkedIn data (populated by the LinkedIn extraction feature) ────
const linkedinDataSchema = new mongoose.Schema({
    headline:    { type: String },
    summary:     { type: String },
    extractedAt: { type: Date },
}, { _id: false })

// ── Main preference schema ────────────────────────────────────────────────────
const userPreferenceSchema = new mongoose.Schema({
    user: {
        type:     mongoose.Schema.Types.ObjectId,
        ref:      "User",
        required: true,
        unique:   true,
    },

    // ── Core identity (hand-filled) ──────────────────────────────────────────
    profession: { type: String },
    about:      { type: String, maxlength: 500 },

    skills: [{ type: String }],

    experience_level: {
        type: String,
        enum: ["student", "junior", "mid", "senior", "expert"],
    },

    looking_for: [{
        type: String,
        enum: [
            "co-founder",
            "project collaboration",
            "mentorship",
            "networking",
            "freelance/gig",
            "full-time role",
        ],
    }],

    // What they want to build — strongest single signal for teammate matching
    projectIdea: { type: String, maxlength: 300 },

    // Time commitment — useful for filtering before ranking
    availability: {
        type: String,
        enum: ["weekends", "part-time", "full-time"],
    },

    // ── Profile source links ─────────────────────────────────────────────────
    // Stored as-is; extraction workers populate the *Data subdocs below
    github_link:   { type: String },
    linkedin_link: { type: String },

    // ── Auto-extracted profile data ──────────────────────────────────────────
    // Populated by the GitHub/LinkedIn extraction feature (future).
    // buildProfileText() already reads these fields — so the moment extraction
    // runs, embeddings automatically improve with zero code change.
    githubData:   { type: githubDataSchema,   default: null },
    linkedinData: { type: linkedinDataSchema, default: null },

    // ── AI embedding (Phase 1) ───────────────────────────────────────────────
    // select:false keeps 384 floats out of regular API responses
    embedding:          { type: [Number], select: false },
    embeddingModel:     { type: String,   select: false },
    embeddingUpdatedAt: { type: Date,     select: false },

}, { timestamps: true })

module.exports = mongoose.model("UserPreferences", userPreferenceSchema)
