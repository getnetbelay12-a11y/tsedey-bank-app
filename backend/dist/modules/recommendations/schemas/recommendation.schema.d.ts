import { HydratedDocument, Types } from 'mongoose';
import { RecommendationAudience, RecommendationBadge, RecommendationSource, RecommendationStatus, RecommendationType } from '../recommendation.constants';
export type RecommendationDocument = HydratedDocument<Recommendation>;
export declare class Recommendation {
    memberId: Types.ObjectId;
    customerId: string;
    audienceType: RecommendationAudience;
    type: RecommendationType;
    title: string;
    description: string;
    reason: string;
    actionLabel: string;
    actionRoute: string;
    score: number;
    priority: number;
    badge: RecommendationBadge;
    source: RecommendationSource;
    status: RecommendationStatus;
    branchId?: Types.ObjectId;
    districtId?: Types.ObjectId;
    fingerprint: string;
    metadata?: Record<string, unknown>;
    expiresAt?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}
export declare const RecommendationSchema: import("mongoose").Schema<Recommendation, import("mongoose").Model<Recommendation, any, any, any, import("mongoose").Document<unknown, any, Recommendation, any, {}> & Recommendation & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Recommendation, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<Recommendation>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<Recommendation> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
