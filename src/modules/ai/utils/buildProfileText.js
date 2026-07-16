/**
 * Builds a single embeddable string from a UserPreference document.
 *
 * Order matters — sentence transformers weight earlier tokens higher via mean
 * pooling, so the most discriminating signals come first.
 *
 * When GitHub/LinkedIn extraction is available (Phase 5+), the extracted data
 * is automatically included here — no changes needed in the embedding pipeline.
 */
function buildProfileText(pref) {
    const parts = []

    // ── 1. Intent & role (most discriminating) ──────────────────────────────
    if (pref.profession)        parts.push(pref.profession)
    if (pref.projectIdea)       parts.push(pref.projectIdea)
    if (pref.looking_for?.length) parts.push(pref.looking_for.join(", "))

    // ── 2. Manual bio ───────────────────────────────────────────────────────
    if (pref.about)             parts.push(pref.about)

    // ── 3. Skills ───────────────────────────────────────────────────────────
    if (pref.skills?.length)    parts.push(pref.skills.join(", "))

    // ── 4. Experience & availability ────────────────────────────────────────
    if (pref.experience_level)  parts.push(pref.experience_level)
    if (pref.availability)      parts.push(pref.availability)

    // ── 5. GitHub extracted data (auto-used once extraction runs) ────────────
    if (pref.githubData) {
        const g = pref.githubData
        if (g.bio)              parts.push(g.bio)
        if (g.topLanguages?.length) parts.push(`Languages: ${g.topLanguages.join(", ")}`)
        const repoParts = (g.pinnedRepos || [])
            .filter(r => r.description)
            .map(r => r.description)
        if (repoParts.length)   parts.push(repoParts.join(". "))
    }

    // ── 6. LinkedIn extracted data ───────────────────────────────────────────
    if (pref.linkedinData) {
        const l = pref.linkedinData
        if (l.headline)         parts.push(l.headline)
        if (l.summary)          parts.push(l.summary)
    }

    return parts.filter(Boolean).join(". ")
}

module.exports = buildProfileText
