"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const chat_conversation_schema_1 = require("../chat/schemas/chat-conversation.schema");
const identity_verification_schema_1 = require("../identity-verification/schemas/identity-verification.schema");
const insurance_policy_schema_1 = require("../insurance/schemas/insurance-policy.schema");
const member_profile_schema_1 = require("../member-profiles/schemas/member-profile.schema");
const branch_schema_1 = require("../members/schemas/branch.schema");
const district_schema_1 = require("../members/schemas/district.schema");
const member_schema_1 = require("../members/schemas/member.schema");
const notification_schema_1 = require("../notifications/schemas/notification.schema");
const transaction_schema_1 = require("../payments/schemas/transaction.schema");
const savings_account_schema_1 = require("../savings/schemas/savings-account.schema");
const atm_card_request_schema_1 = require("../service-placeholders/schemas/atm-card-request.schema");
const autopay_setting_schema_1 = require("../service-placeholders/schemas/autopay-setting.schema");
const loan_schema_1 = require("../loans/schemas/loan.schema");
const admin_recommendations_controller_1 = require("./admin-recommendations.controller");
const recommendation_analytics_service_1 = require("./recommendation-analytics.service");
const recommendation_scorer_1 = require("./recommendation.scorer");
const recommendation_event_schema_1 = require("./schemas/recommendation-event.schema");
const recommendation_schema_1 = require("./schemas/recommendation.schema");
const recommendations_controller_1 = require("./recommendations.controller");
const recommendations_service_1 = require("./recommendations.service");
let RecommendationsModule = class RecommendationsModule {
};
exports.RecommendationsModule = RecommendationsModule;
exports.RecommendationsModule = RecommendationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: recommendation_schema_1.Recommendation.name, schema: recommendation_schema_1.RecommendationSchema },
                { name: recommendation_event_schema_1.RecommendationEvent.name, schema: recommendation_event_schema_1.RecommendationEventSchema },
                { name: member_schema_1.Member.name, schema: member_schema_1.MemberSchema },
                { name: member_profile_schema_1.MemberProfileEntity.name, schema: member_profile_schema_1.MemberProfileSchema },
                { name: identity_verification_schema_1.IdentityVerification.name, schema: identity_verification_schema_1.IdentityVerificationSchema },
                { name: savings_account_schema_1.SavingsAccount.name, schema: savings_account_schema_1.SavingsAccountSchema },
                { name: transaction_schema_1.Transaction.name, schema: transaction_schema_1.TransactionSchema },
                { name: loan_schema_1.Loan.name, schema: loan_schema_1.LoanSchema },
                { name: insurance_policy_schema_1.InsurancePolicy.name, schema: insurance_policy_schema_1.InsurancePolicySchema },
                { name: autopay_setting_schema_1.AutopaySetting.name, schema: autopay_setting_schema_1.AutopaySettingSchema },
                { name: atm_card_request_schema_1.AtmCardRequest.name, schema: atm_card_request_schema_1.AtmCardRequestSchema },
                { name: chat_conversation_schema_1.ChatConversation.name, schema: chat_conversation_schema_1.ChatConversationSchema },
                { name: notification_schema_1.Notification.name, schema: notification_schema_1.NotificationSchema },
                { name: branch_schema_1.Branch.name, schema: branch_schema_1.BranchSchema },
                { name: district_schema_1.District.name, schema: district_schema_1.DistrictSchema },
            ]),
        ],
        controllers: [recommendations_controller_1.RecommendationsController, admin_recommendations_controller_1.AdminRecommendationsController],
        providers: [
            recommendations_service_1.RecommendationsService,
            recommendation_analytics_service_1.RecommendationAnalyticsService,
            recommendation_scorer_1.RuleBasedRecommendationScorer,
            {
                provide: 'RecommendationScoringPort',
                useExisting: recommendation_scorer_1.RuleBasedRecommendationScorer,
            },
        ],
    })
], RecommendationsModule);
//# sourceMappingURL=recommendations.module.js.map