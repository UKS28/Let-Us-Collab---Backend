const mongoose = require("mongoose")

const userPreferenceModel = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },
    profession: {
        type: String
    },
    about: {
        type: String,
        maxlength: 500
    },
    skills: [{
        type: String
    }],
    experience_level: {
        type: String,
        enum: ["student", "junior", "mid", "senior", "expert"]
    },
    location: {
        type: String
    },
    looking_for: [{
        type: String,
        enum: ["co-founder", "project collaboration", "mentorship", "networking", "freelance/gig", "full-time role"]
    }],
    github_link: String,
    portfolio_link: String,
    linkedin_link: String
}, { timestamps: true })


module.exports = mongoose.model("UserPreferences", userPreferenceModel)