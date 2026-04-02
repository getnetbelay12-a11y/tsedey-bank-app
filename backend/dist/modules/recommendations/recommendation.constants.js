"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RECOMMENDATION_ACTION_ROUTES = exports.RECOMMENDATION_THRESHOLDS = exports.RECOMMENDATION_ACTOR_TYPES = exports.RECOMMENDATION_EVENT_TYPES = exports.RECOMMENDATION_STATUSES = exports.RECOMMENDATION_SOURCES = exports.RECOMMENDATION_BADGES = exports.RECOMMENDATION_TYPES = exports.RECOMMENDATION_AUDIENCES = void 0;
exports.RECOMMENDATION_AUDIENCES = ['customer', 'staff'];
exports.RECOMMENDATION_TYPES = [
    'product_recommendation',
    'service_completion',
    'autopay_recommendation',
    'insurance_renewal',
    'loan_topup',
    'savings_plan',
    'kyc_completion',
    'card_order',
    'digital_migration',
    'repayment_support',
    'customer_followup',
];
exports.RECOMMENDATION_BADGES = [
    'High relevance',
    'Recommended',
    'Action needed',
    'Opportunity',
    'Complete now',
];
exports.RECOMMENDATION_SOURCES = ['rules', 'ai', 'manual'];
exports.RECOMMENDATION_STATUSES = [
    'new',
    'viewed',
    'dismissed',
    'acted_on',
    'expired',
];
exports.RECOMMENDATION_EVENT_TYPES = [
    'shown',
    'viewed',
    'clicked',
    'dismissed',
    'completed',
];
exports.RECOMMENDATION_ACTOR_TYPES = ['customer', 'staff', 'system'];
exports.RECOMMENDATION_THRESHOLDS = {
    maxCustomerCards: 5,
    maxStaffCards: 8,
    manualPaymentLookbackDays: 90,
    manualPaymentCountThreshold: 2,
    digitalMigrationBranchTxnThreshold: 3,
    stableBalanceThreshold: 40000,
    stableBalanceDepositMonths: 3,
    salaryDepositThreshold: 2,
    insuranceRenewalDays: 30,
    supportFollowupChatThreshold: 2,
    dismissSuppressionDays: 14,
    actedOnSuppressionDays: 30,
    defaultExpiryDays: 21,
    longExpiryDays: 45,
};
exports.RECOMMENDATION_ACTION_ROUTES = {
    autopay: '/payments/autopay',
    insuranceRenewal: '/insurance/renew',
    kyc: '/kyc/fayda',
    atmCard: '/cards/request',
    loanTopup: '/loans/offers',
    savingsPlan: '/savings/plans',
    digitalPayments: '/payments/digital',
    profileSecurity: '/profile/security',
    staffCustomerDetail: '/admin/customers',
    staffLoanWorkflow: '/admin/loans',
    staffSupportQueue: '/admin/support',
    staffRelationshipFollowup: '/admin/relationships',
};
//# sourceMappingURL=recommendation.constants.js.map