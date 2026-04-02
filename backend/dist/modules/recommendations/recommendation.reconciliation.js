"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.reconcileRecommendations = reconcileRecommendations;
const recommendation_constants_1 = require("./recommendation.constants");
const isWithinDays = (date, now, days) => Boolean(date) && now.getTime() - date.getTime() < days * 24 * 60 * 60 * 1000;
function reconcileRecommendations(existing, candidates, now) {
    const create = [];
    const update = [];
    const activeFingerprints = new Set(candidates.map((candidate) => candidate.fingerprint));
    const expireIds = [];
    const existingByFingerprint = new Map(existing.map((item) => [item.fingerprint, item]));
    for (const candidate of candidates) {
        const previous = existingByFingerprint.get(candidate.fingerprint);
        if (!previous) {
            create.push(candidate);
            continue;
        }
        if (previous.status === 'dismissed' &&
            isWithinDays(previous.updatedAt, now, recommendation_constants_1.RECOMMENDATION_THRESHOLDS.dismissSuppressionDays)) {
            continue;
        }
        if (previous.status === 'acted_on' &&
            isWithinDays(previous.updatedAt, now, recommendation_constants_1.RECOMMENDATION_THRESHOLDS.actedOnSuppressionDays)) {
            continue;
        }
        update.push({
            existingId: previous._id.toString(),
            candidate,
            status: previous.status === 'viewed' ? 'viewed' : 'new',
        });
    }
    for (const previous of existing) {
        if (['new', 'viewed'].includes(previous.status) &&
            !activeFingerprints.has(previous.fingerprint)) {
            expireIds.push(previous._id.toString());
        }
    }
    return { create, update, expireIds };
}
//# sourceMappingURL=recommendation.reconciliation.js.map