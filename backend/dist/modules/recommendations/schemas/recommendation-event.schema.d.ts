import { HydratedDocument, Types } from 'mongoose';
import { RecommendationActorType, RecommendationEventType } from '../recommendation.constants';
export type RecommendationEventDocument = HydratedDocument<RecommendationEvent>;
export declare class RecommendationEvent {
    recommendationId: Types.ObjectId;
    memberId: Types.ObjectId;
    customerId: string;
    eventType: RecommendationEventType;
    actorType: RecommendationActorType;
    actorId?: string;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
}
export declare const RecommendationEventSchema: import("mongoose").Schema<RecommendationEvent, import("mongoose").Model<RecommendationEvent, any, any, any, import("mongoose").Document<unknown, any, RecommendationEvent, any, {}> & RecommendationEvent & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, RecommendationEvent, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<RecommendationEvent>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<RecommendationEvent> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
