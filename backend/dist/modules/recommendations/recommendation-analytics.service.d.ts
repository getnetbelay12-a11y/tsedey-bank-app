import { Model } from 'mongoose';
import { RecommendationActorType, RecommendationEventType } from './recommendation.constants';
import { RecommendationEventDocument } from './schemas/recommendation-event.schema';
export declare class RecommendationAnalyticsService {
    private readonly recommendationEventModel;
    constructor(recommendationEventModel: Model<RecommendationEventDocument>);
    track(input: {
        recommendationId: string;
        memberId: string;
        customerId: string;
        eventType: RecommendationEventType;
        actorType: RecommendationActorType;
        actorId?: string;
        metadata?: Record<string, unknown>;
    }): Promise<void>;
}
