import { AuthenticatedUser } from '../auth/interfaces';
import { RecommendationActionDto } from './dto';
import { RecommendationsService } from './recommendations.service';
export declare class RecommendationsController {
    private readonly recommendationsService;
    constructor(recommendationsService: RecommendationsService);
    getMyRecommendations(currentUser: AuthenticatedUser): Promise<{
        title: string;
        recommendations: {
            id: string;
            customerId: string;
            audienceType: "customer" | "staff";
            type: "product_recommendation" | "service_completion" | "autopay_recommendation" | "insurance_renewal" | "loan_topup" | "savings_plan" | "kyc_completion" | "card_order" | "digital_migration" | "repayment_support" | "customer_followup";
            title: string;
            description: string;
            reason: string;
            actionLabel: string;
            actionRoute: string;
            score: number;
            priority: number;
            badge: "High relevance" | "Recommended" | "Action needed" | "Opportunity" | "Complete now";
            source: "rules" | "ai" | "manual";
            status: "new" | "viewed" | "dismissed" | "acted_on" | "expired";
            metadata: Record<string, unknown>;
            createdAt: Date | undefined;
            updatedAt: Date | undefined;
            expiresAt: Date | undefined;
        }[];
    }>;
    markViewed(currentUser: AuthenticatedUser, recommendationId: string): Promise<{
        id: string;
        customerId: string;
        audienceType: "customer" | "staff";
        type: "product_recommendation" | "service_completion" | "autopay_recommendation" | "insurance_renewal" | "loan_topup" | "savings_plan" | "kyc_completion" | "card_order" | "digital_migration" | "repayment_support" | "customer_followup";
        title: string;
        description: string;
        reason: string;
        actionLabel: string;
        actionRoute: string;
        score: number;
        priority: number;
        badge: "High relevance" | "Recommended" | "Action needed" | "Opportunity" | "Complete now";
        source: "rules" | "ai" | "manual";
        status: "new" | "viewed" | "dismissed" | "acted_on" | "expired";
        metadata: Record<string, unknown>;
        createdAt: Date | undefined;
        updatedAt: Date | undefined;
        expiresAt: Date | undefined;
    }>;
    dismiss(currentUser: AuthenticatedUser, recommendationId: string): Promise<{
        id: string;
        status: "dismissed";
    }>;
    act(currentUser: AuthenticatedUser, recommendationId: string, dto: RecommendationActionDto): Promise<{
        id: string;
        status: "acted_on";
        actionRoute: string;
    }>;
}
