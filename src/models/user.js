const mongoose = require("mongoose")
const validator = require("validator")
const jwt = require("jsonwebtoken")
const bcrypt = require("bcryptjs")
const { JWT_SECRET } = require("../resources/utility")


const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        trim: true
    },
    lastName: {
        type: String,
        trim: true
    },
    email: {
        type: String,
        unique: true,
        lowercase: true,
        trim: true,
        validate: {
            validator: (v) => validator.isEmail(v),
            message: (props) => `${props.value} is not a valid email!`,
        },
    },
    password: {
        type: String,
        minlength: [8, "Password must be at least 8 characters"],
        validate: {
            validator: (v) =>
                validator.isStrongPassword(v, {
                    minLength: 8,
                    minLowercase: 1,
                    minUppercase: 1,
                    minNumbers: 1,
                    minSymbols: 1,
                }),
            message: () =>
                "Password must be at least 8 characters long and include uppercase, lowercase, number, and symbol",
        }
    },

    provider: {
        type: String
    },
    profileUrl: {
        type: String,
        default: "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5OjcBCgoKDQwNGg8PGjclHyU3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N//AABEIAJQAmwMBIgACEQEDEQH/xAAaAAEAAwEBAQAAAAAAAAAAAAAABQYHBAMB/8QANxAAAgIBAgEIBwYHAAAAAAAAAAECAwQFEQYSITFBUWGB0RMiUnGRscEjMmJyoeEUM0JTY3Pw/8QAFgEBAQEAAAAAAAAAAAAAAAAAAAEC/8QAFhEBAQEAAAAAAAAAAAAAAAAAABEB/9oADAMBAAIRAxEAPwDUgAaZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKdxdrcpWS07Em1GPNfJdb9nzKJDVOK8TEnKrDh/E2rpafJivHrIWfF+pOW8YY8V2chv6lf6tgIi2YfGUuUo52NFx9up7NeD8y0YeXRm0RuxbFZW+tdT7H2Mys7tI1O/S8pXUtuD5rK+qS8+8K00Hli5FeXjV5FEt67I7xZ6gAAQAAAAAAAAAAAAAHLquX/A6dkZOy3rhvH83QjL5SlKTlJtyb3bfS2X3jSTWhyS6JWwT/V/QoJTQAFQAAFv4FzJShkYU22o7WQ7k+Zr47fqWwoHBkmtdgl/VXNP4b/Qv5lQAAAAAAAAAAAAAAAENxdU7NCv2W/IlGfwf7memrZVEMrGtx7F6lsHB+Jl2Tj2YuRZRctrK5NSKmvIAFAAAWDgmrl6xKez2rqfP79l5l7K7wVgyx8CeVOLUshpx39hdH1LEZUAAAAAAAAAAAAAAAAIPiLQI6pFXUSUMqK23fMprsff3k4AMrzMPJwrHDKonW+9cz9zPA1mUYyi4zScexrc5paZgSk3LCx2++pFqRmEYuclGEXKT6Elu2WPQuF7r7IX6jF1UL1vRv70/f2IudOPRQvsKa6/yxSPQK+RioxUYpJJbJJdCPoAAAEAAAAAAAAAAAACJ13XKdJq5OysyZLeFf1fYiiQysqjEp9NlWwqrXXJ7b+7tK3n8Y1xbhp+O5/5LuZfBc/yKtnZ2TqF3psq1zl1LqS7Euo5xCpbI4k1a97vK5C7K4KJyvVdRfO8/J3/2s4wIiRq1zVKnvHOtbXtPlfMk8PjDLre2ZTXdH2oerLyK2BCtJ0zW8HUvVot5Nu38qzml4dvgSRksW4tNNpp7prpRa9A4nkpRxtUnunzRvfV+bzCreB39T50CAAAAAAAAAAAI/W9UhpWE7mlKyXNVD2n5Izi++3JundfNzsm95SfS2SHEeovUdSslF/Y1+pWu5dfiRZQABUAAAAAAAAWzg/WmnHTcqbceiibfR+HyLeZLGTjJSi3GS5010pml6JqC1LTash7Kz7ti/Ev+38SLjvABFAAEAAAI3iPLeHo2TZGW05R9HFrqcubf5kkVfjy3bDxKeqVrk/BbfUopgAKgAAAAAAAAAABZ+Bst15d+JKXq2w5cV3r9vkVgkeHbfQ65hyXXZyX7mtvqTRpQACgAIAAAFQ49+/hLun80AU1UwAVAAAAAAAAAAADp0x7anhtf3ofNAAakwARQAEH/2Q=="
    },
    accountId: {
        type: String
    },
    preferences: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "UserPreferences"
    }

}, { timestamps: true })

userSchema.methods.generateJwtToken = function () {
    const data = { id: this._id, email: this.email, firstName: this.firstName, lastName: this.lastName, phoneNumber: this.phoneNumber, profileUrl: this.profileUrl }
    const token = jwt.sign(data, process.env.JWT_SECRET, { expiresIn: 60 * 60 * 24 * 30 })
    return token
}

userSchema.methods.comparePassword = async function (password) {
    let isMatch = await bcrypt.compare(password, this.password)
    return isMatch
}

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) {
        return next()
    }
    this.password = await bcrypt.hash(this.password, 10)
    next()
})

userSchema.statics.getUser = async function (filter) {
    const data = await this.findOne(filter)
    return data
}
module.exports = mongoose.model("User", userSchema)
