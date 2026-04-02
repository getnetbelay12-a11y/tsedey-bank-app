import { RecommendationScoringPort } from './interfaces';
export declare class RuleBasedRecommendationScorer implements RecommendationScoringPort {
    score(candidate: {
        score: number;
        priority: number;
        badge: string;
    }): Promise<{
        score: number;
        priority: number;
        badge: "High relevance" | "Recommended" | "Action needed" | "Opportunity" | "Complete now";
    }>;
}
