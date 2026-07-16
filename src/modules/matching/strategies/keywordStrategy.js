const MatchStrategy = require("./matchStrategy")

class KeywordStrategy extends MatchStrategy {
    rank(myPref, candidates) {
        const myKeywords = [
            ...(myPref.looking_for || []),
            ...(myPref.skills || []),
            myPref.profession,
        ].filter(Boolean).map(k => k.toLowerCase())

        if (myKeywords.length === 0) return candidates

        return [...candidates].sort((a, b) => {
            const score = (c) => {
                const text = [
                    c.profession,
                    c.experience_level,
                    c.about,
                    c.projectIdea,
                    ...(c.looking_for || []),
                    ...(c.skills     || []),
                ].filter(Boolean).join(" ").toLowerCase()

                return myKeywords.filter(kw => text.includes(kw)).length
            }
            const sa = score(a)
            const sb = score(b)
            a._score = sa
            b._score = sb
            return sb - sa
        })
    }
}

module.exports = KeywordStrategy
