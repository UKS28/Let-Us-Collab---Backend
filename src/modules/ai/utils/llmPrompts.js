function summarizePref(pref) {
    return [
        pref.profession        ? `Profession: ${pref.profession}` : "",
        pref.about             ? `About: ${pref.about}` : "",
        pref.projectIdea       ? `Project: ${pref.projectIdea}` : "",
        pref.skills?.length    ? `Skills: ${pref.skills.join(", ")}` : "",
        pref.looking_for?.length ? `Looking for: ${pref.looking_for.join(", ")}` : "",
        pref.experience_level  ? `Experience: ${pref.experience_level}` : "",
        pref.availability      ? `Availability: ${pref.availability}` : "",
    ].filter(Boolean).join("\n")
}

function icebreakerPrompt(myPref, theirPref) {
    return `You are a collaboration matchmaker. Generate exactly 3 short, friendly conversation starters (max 120 chars each) for two people who just connected on a co-founder/teammate app.

Person A:
${summarizePref(myPref)}

Person B:
${summarizePref(theirPref)}

Rules:
- Reference specific shared skills, projects, or goals when possible
- Sound natural, not corporate
- Return ONLY valid JSON: { "icebreakers": ["...", "...", "..."] }`
}

function matchReasonPrompt(myPref, theirPref, scorePct) {
    return `Explain in ONE short sentence (max 100 chars) why these two people are a good collaboration match.

Person A:
${summarizePref(myPref)}

Person B:
${summarizePref(theirPref)}

Similarity score: ${scorePct}%

Return ONLY valid JSON: { "reason": "..." }`
}

function profileAssistantPrompt(rawText) {
    return `Extract a collaboration profile from the text below (GitHub bio, LinkedIn, resume paste, etc.).

Text:
"""
${rawText.slice(0, 3000)}
"""

Return ONLY valid JSON:
{
  "profession": "short role title or empty string",
  "about": "2-3 sentence bio in first person",
  "skills": ["skill1", "skill2", ...],
  "projectIdea": "inferred project interest or empty string"
}

Max 12 skills. Be factual — only extract what's supported by the text.`
}

module.exports = { icebreakerPrompt, matchReasonPrompt, profileAssistantPrompt }
