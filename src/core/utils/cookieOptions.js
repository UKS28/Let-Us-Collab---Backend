/**
 * Cross-origin auth (Vercel frontend + Render backend) requires
 * SameSite=None and Secure in production.
 */
function authCookieOptions() {
    const isProd = process.env.NODE_ENV === "production"
    return {
        httpOnly: true,
        secure:   isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days
        path:     "/",
    }
}

module.exports = { authCookieOptions }
