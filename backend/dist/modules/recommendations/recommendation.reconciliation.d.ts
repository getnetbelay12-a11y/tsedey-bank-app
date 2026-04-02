import { RecommendationCandidate } from './interfaces';
import { RecommendationDocument } from './schemas/recommendation.schema';
export interface RecommendationReconciliationPlan {
    create: RecommendationCandidate[];
    update: Array<{
        existingId: string;
        candidate: RecommendationCandidate;
        status: 'new' | 'viewed';
    }>;
    expireIds: string[];
}
export declare function reconcileRecommendations(existing: RecommendationDocument[], candidates: RecommendationCandidate[], now: Date): RecommendationReconciliationPlan;
