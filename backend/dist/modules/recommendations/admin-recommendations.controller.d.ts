import { AuthenticatedUser } from '../auth/interfaces';
import { RecommendationsService } from './recommendations.service';
export declare class AdminRecommendationsController {
    private readonly recommendationsService;
    constructor(recommendationsService: RecommendationsService);
    getDashboardSummary(currentUser: AuthenticatedUser): Promise<{
        recommendationsGeneratedToday: number;
        topRecommendationType: string;
        completionRate: number;
        dismissedRate: number;
        highOpportunityCustomers: number;
        customersMissingKyc: number;
        customersSuitableForAutopay: number;
    }>;
    getCustomerRecommendations(currentUser: AuthenticatedUser, memberId: string): Promise<{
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
    generateForMember(currentUser: AuthenticatedUser, memberId: string): Promise<{
        createdCount: number;
        updatedCount: number;
        expiredCount: number;
    }>;
    generateForAll(currentUser: AuthenticatedUser): Promise<{
        generatedMembers: number;
        recommendationsCreated: number;
        recommendationsUpdated: number;
    }>;
}
