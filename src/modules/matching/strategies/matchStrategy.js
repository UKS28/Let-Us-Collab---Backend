/**
 * MatchStrategy — base interface all ranking strategies must implement.
 *
 * rank(myPref, candidates) → scored[]
 *   myPref     — my UserPreference (with embedding if available)
 *   candidates — UserPreference[] (each has .user populated, .embedding available)
 *   returns    — same array, sorted best-first, each item optionally annotated
 *                with ._score (number) and ._matchReason (string) for the UI
 */
class MatchStrategy {
    // eslint-disable-next-line no-unused-vars
    rank(myPref, candidates) {
        throw new Error(`${this.constructor.name} does not implement rank()`)
    }
}

module.exports = MatchStrategy
