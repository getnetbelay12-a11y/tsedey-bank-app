"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecommendationsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const enums_1 = require("../../common/enums");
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
const recommendation_constants_1 = require("./recommendation.constants");
const recommendation_reconciliation_1 = require("./recommendation.reconciliation");
const recommendation_rules_1 = require("./recommendation.rules");
const recommendation_analytics_service_1 = require("./recommendation-analytics.service");
const recommendation_schema_1 = require("./schemas/recommendation.schema");
let RecommendationsService = class RecommendationsService {
    constructor(recommendationModel, memberModel, memberProfileModel, identityVerificationModel, savingsAccountModel, transactionModel, loanModel, insurancePolicyModel, autopaySettingModel, atmCardRequestModel, chatConversationModel, notificationModel, branchModel, districtModel, analyticsService, recommendationScorer) {
        this.recommendationModel = recommendationModel;
        this.memberModel = memberModel;
        this.memberProfileModel = memberProfileModel;
        this.identityVerificationModel = identityVerificationModel;
        this.savingsAccountModel = savingsAccountModel;
        this.transactionModel = transactionModel;
        this.loanModel = loanModel;
        this.insurancePolicyModel = insurancePolicyModel;
        this.autopaySettingModel = autopaySettingModel;
        this.atmCardRequestModel = atmCardRequestModel;
        this.chatConversationModel = chatConversationModel;
        this.notificationModel = notificationModel;
        this.branchModel = branchModel;
        this.districtModel = districtModel;
        this.analyticsService = analyticsService;
        this.recommendationScorer = recommendationScorer;
    }
    async getMyRecommendations(currentUser) {
        this.ensureMemberAccess(currentUser);
        return this.getRecommendationsForMember(currentUser.sub, 'customer', currentUser);
    }
    async getCustomerRecommendationsForStaff(currentUser, memberId) {
        this.ensureStaffAccess(currentUser);
        return this.getRecommendationsForMember(memberId, 'staff', currentUser);
    }
    async generateForMember(currentUser, memberId) {
        this.ensureStaffAccess(currentUser);
        return this.generateRecommendations(memberId);
    }
    async generateForAll(currentUser) {
        this.ensureStaffAccess(currentUser);
        const members = await this.memberModel.find({ isActive: true }).select('_id').lean();
        const generated = await Promise.all(members.map((member) => this.generateRecommendations(member._id.toString())));
        return {
            generatedMembers: generated.length,
            recommendationsCreated: generated.reduce((total, item) => total + item.createdCount, 0),
            recommendationsUpdated: generated.reduce((total, item) => total + item.updatedCount, 0),
        };
    }
    async markViewed(currentUser, recommendationId) {
        const recommendation = await this.requireAccessibleRecommendation(currentUser, recommendationId);
        if (recommendation.status === 'new') {
            recommendation.status = 'viewed';
            await recommendation.save();
        }
        await this.analyticsService.track({
            recommendationId,
            memberId: recommendation.memberId.toString(),
            customerId: recommendation.customerId,
            eventType: 'viewed',
            actorType: this.actorTypeForUser(currentUser),
            actorId: currentUser.sub,
        });
        return this.serializeRecommendation(recommendation, recommendation.audienceType);
    }
    async dismiss(currentUser, recommendationId) {
        const recommendation = await this.requireAccessibleRecommendation(currentUser, recommendationId);
        recommendation.status = 'dismissed';
        await recommendation.save();
        await this.analyticsService.track({
            recommendationId,
            memberId: recommendation.memberId.toString(),
            customerId: recommendation.customerId,
            eventType: 'dismissed',
            actorType: this.actorTypeForUser(currentUser),
            actorId: currentUser.sub,
        });
        return { id: recommendationId, status: recommendation.status };
    }
    async act(currentUser, recommendationId, dto) {
        const recommendation = await this.requireAccessibleRecommendation(currentUser, recommendationId);
        recommendation.status = 'acted_on';
        await recommendation.save();
        await this.analyticsService.track({
            recommendationId,
            memberId: recommendation.memberId.toString(),
            customerId: recommendation.customerId,
            eventType: dto.completed ? 'completed' : 'clicked',
            actorType: this.actorTypeForUser(currentUser),
            actorId: currentUser.sub,
            metadata: {
                actionRoute: recommendation.actionRoute,
            },
        });
        return {
            id: recommendationId,
            status: recommendation.status,
            actionRoute: recommendation.actionRoute,
        };
    }
    async getDashboardSummary(currentUser) {
        this.ensureStaffAccess(currentUser);
        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const [generatedToday, topTypes, statusCounts, highOpportunityCustomers, customersMissingKyc, customersSuitableForAutopay,] = await Promise.all([
            this.recommendationModel.countDocuments({ createdAt: { $gte: startOfToday } }),
            this.recommendationModel.aggregate([
                { $match: { createdAt: { $gte: startOfToday } } },
                { $group: { _id: '$type', count: { $sum: 1 } } },
                { $sort: { count: -1 } },
                { $limit: 1 },
            ]),
            this.recommendationModel.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            this.recommendationModel.distinct('memberId', {
                status: { $in: ['new', 'viewed'] },
                audienceType: 'staff',
                type: { $in: ['product_recommendation', 'loan_topup', 'customer_followup'] },
                badge: { $in: ['High relevance', 'Opportunity'] },
            }),
            this.recommendationModel.distinct('memberId', {
                status: { $in: ['new', 'viewed'] },
                type: 'kyc_completion',
            }),
            this.recommendationModel.distinct('memberId', {
                status: { $in: ['new', 'viewed'] },
                type: 'autopay_recommendation',
            }),
        ]);
        const statusMap = new Map(statusCounts.map((item) => [item._id, item.count]));
        const activeCount = (statusMap.get('new') ?? 0) + (statusMap.get('viewed') ?? 0) + (statusMap.get('acted_on') ?? 0);
        const completionRate = activeCount === 0
            ? 0
            : Number((((statusMap.get('acted_on') ?? 0) / activeCount) * 100).toFixed(2));
        const dismissedRate = activeCount === 0
            ? 0
            : Number((((statusMap.get('dismissed') ?? 0) / activeCount) * 100).toFixed(2));
        return {
            recommendationsGeneratedToday: generatedToday,
            topRecommendationType: topTypes[0]?._id ?? null,
            completionRate,
            dismissedRate,
            highOpportunityCustomers: highOpportunityCustomers.length,
            customersMissingKyc: customersMissingKyc.length,
            customersSuitableForAutopay: customersSuitableForAutopay.length,
        };
    }
    async getRecommendationsForMember(memberId, audience, currentUser) {
        await this.generateRecommendations(memberId);
        const limit = audience === 'customer'
            ? recommendation_constants_1.RECOMMENDATION_THRESHOLDS.maxCustomerCards
            : recommendation_constants_1.RECOMMENDATION_THRESHOLDS.maxStaffCards;
        const recommendations = await this.recommendationModel
            .find({
            memberId: new mongoose_2.Types.ObjectId(memberId),
            audienceType: audience,
            status: { $in: ['new', 'viewed'] },
            $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gte: new Date() } }],
        })
            .sort({ priority: -1, score: -1, createdAt: -1 })
            .limit(limit)
            .lean();
        await Promise.all(recommendations.map((recommendation) => this.analyticsService.track({
            recommendationId: recommendation._id.toString(),
            memberId: recommendation.memberId.toString(),
            customerId: recommendation.customerId,
            eventType: 'shown',
            actorType: this.actorTypeForUser(currentUser),
            actorId: currentUser.sub,
            metadata: {
                audience,
            },
        })));
        return {
            title: audience === 'customer' ? 'Recommended for You' : 'Smart Recommendations',
            recommendations: recommendations.map((item) => this.serializeRecommendation(item, audience)),
        };
    }
    async generateRecommendations(memberId) {
        const context = await this.buildContext(memberId);
        const existing = await this.recommendationModel
            .find({ memberId: new mongoose_2.Types.ObjectId(memberId) })
            .exec();
        const candidates = await this.buildCandidates(context);
        const plan = (0, recommendation_reconciliation_1.reconcileRecommendations)(existing, candidates, context.now);
        if (plan.create.length > 0) {
            await this.recommendationModel.insertMany(plan.create.map((candidate) => ({
                memberId: candidate.memberId,
                customerId: candidate.customerId,
                audienceType: candidate.audienceType,
                type: candidate.type,
                title: candidate.title,
                description: candidate.description,
                reason: candidate.reason,
                actionLabel: candidate.actionLabel,
                actionRoute: candidate.actionRoute,
                score: candidate.score,
                priority: candidate.priority,
                badge: candidate.badge,
                source: candidate.source,
                status: 'new',
                branchId: candidate.branchId,
                districtId: candidate.districtId,
                fingerprint: candidate.fingerprint,
                metadata: candidate.metadata,
                expiresAt: candidate.expiresAt,
            })));
        }
        await Promise.all([
            ...plan.update.map((item) => this.recommendationModel.updateOne({ _id: new mongoose_2.Types.ObjectId(item.existingId) }, {
                $set: {
                    title: item.candidate.title,
                    description: item.candidate.description,
                    reason: item.candidate.reason,
                    actionLabel: item.candidate.actionLabel,
                    actionRoute: item.candidate.actionRoute,
                    score: item.candidate.score,
                    priority: item.candidate.priority,
                    badge: item.candidate.badge,
                    metadata: item.candidate.metadata,
                    expiresAt: item.candidate.expiresAt,
                    status: item.status,
                },
            })),
            ...(plan.expireIds.length > 0
                ? [
                    this.recommendationModel.updateMany({ _id: { $in: plan.expireIds.map((id) => new mongoose_2.Types.ObjectId(id)) } }, { $set: { status: 'expired' } }),
                ]
                : []),
        ]);
        return {
            createdCount: plan.create.length,
            updatedCount: plan.update.length,
            expiredCount: plan.expireIds.length,
        };
    }
    async buildCandidates(context) {
        const drafts = recommendation_rules_1.recommendationRules.flatMap((rule) => rule.evaluate(context));
        const deduped = new Map();
        for (const draft of drafts) {
            const fingerprint = [
                context.member.id,
                draft.audienceType,
                draft.type,
                draft.fingerprintSeed ?? draft.title,
                draft.actionRoute,
            ].join(':');
            const candidate = {
                ...draft,
                memberId: new mongoose_2.Types.ObjectId(context.member.id),
                customerId: context.member.customerId,
                branchId: new mongoose_2.Types.ObjectId(context.member.branchId),
                districtId: new mongoose_2.Types.ObjectId(context.member.districtId),
                fingerprint,
            };
            const scored = await this.recommendationScorer.score(candidate, context);
            const finalCandidate = { ...candidate, ...scored };
            const existing = deduped.get(fingerprint);
            if (!existing || finalCandidate.priority > existing.priority) {
                deduped.set(fingerprint, finalCandidate);
            }
        }
        return Array.from(deduped.values());
    }
    async buildContext(memberId) {
        const memberObjectId = new mongoose_2.Types.ObjectId(memberId);
        const now = new Date();
        const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        const [member, profile, identityVerification, accounts, transactions, loans, insurancePolicies, autopaySettings, atmCardRequests, chats, notifications] = await Promise.all([
            this.memberModel.findById(memberObjectId).lean(),
            this.memberProfileModel
                .findOne({ memberId: memberObjectId })
                .lean(),
            this.identityVerificationModel
                .findOne({ memberId: memberObjectId })
                .sort({ createdAt: -1 })
                .lean(),
            this.savingsAccountModel
                .find({ memberId: memberObjectId, isActive: true })
                .lean(),
            this.transactionModel
                .find({ memberId: memberObjectId, createdAt: { $gte: ninetyDaysAgo } })
                .sort({ createdAt: -1 })
                .lean(),
            this.loanModel
                .find({ memberId: memberObjectId })
                .sort({ createdAt: -1 })
                .lean(),
            this.insurancePolicyModel
                .find({ memberId: memberObjectId })
                .sort({ endDate: 1 })
                .lean(),
            this.autopaySettingModel
                .find({ memberId: memberObjectId, enabled: true })
                .lean(),
            this.atmCardRequestModel
                .find({ memberId: memberObjectId })
                .lean(),
            this.chatConversationModel
                .find({ memberId: memberObjectId, createdAt: { $gte: sixtyDaysAgo } })
                .lean(),
            this.notificationModel
                .find({ userType: 'member', userId: memberObjectId })
                .sort({ createdAt: -1 })
                .limit(10)
                .lean(),
        ]);
        if (!member) {
            throw new common_1.NotFoundException('Member not found.');
        }
        const [branch, district] = await Promise.all([
            this.branchModel.findById(member.branchId).lean(),
            this.districtModel.findById(member.districtId).lean(),
        ]);
        const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);
        const depositTransactions = transactions.filter((tx) => tx.type === 'deposit');
        const depositMonths = new Set(depositTransactions.map((tx) => {
            const date = tx.createdAt ?? now;
            return `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
        })).size;
        const branchTransactions = transactions.filter((tx) => tx.channel === 'branch');
        const manualPaymentCount = transactions.filter((tx) => tx.channel === 'branch' &&
            ['school_payment', 'loan_repayment', 'transfer'].includes(tx.type)).length;
        const loanRepaymentCount = transactions.filter((tx) => tx.type === 'loan_repayment').length;
        const activeLoans = loans.filter((loan) => ['approved', 'disbursed', 'branch_review', 'district_review', 'head_office_review'].includes(loan.status));
        const approvedOrDisbursedLoans = loans.filter((loan) => ['approved', 'disbursed', 'closed'].includes(loan.status));
        const nearestPolicy = insurancePolicies.find((policy) => policy.endDate && policy.endDate >= now);
        const unreadNotifications = notifications.some((notification) => notification.status !== 'read');
        const segment = totalBalance >= 150000 || member.shareBalance >= 200000
            ? 'premium'
            : transactions.length >= 5 || totalBalance >= 50000
                ? 'active'
                : 'mass';
        return {
            member: {
                id: member._id.toString(),
                customerId: member.customerId,
                fullName: member.fullName,
                firstName: member.firstName,
                branchId: member.branchId.toString(),
                districtId: member.districtId.toString(),
                branchName: branch?.name,
                districtName: district?.name,
                kycStatus: member.kycStatus,
                phone: member.phone,
                shareBalance: member.shareBalance,
            },
            profile: profile
                ? {
                    membershipStatus: profile.membershipStatus,
                    identityVerificationStatus: profile.identityVerificationStatus,
                }
                : null,
            identityVerification: identityVerification
                ? {
                    verificationStatus: identityVerification.verificationStatus,
                    verifiedAt: identityVerification.verifiedAt,
                }
                : null,
            savings: {
                accountsCount: accounts.length,
                totalBalance,
                averageBalance: accounts.length === 0 ? 0 : totalBalance / accounts.length,
                hasActiveSavings: accounts.length > 0,
            },
            transactions: {
                totalCount: transactions.length,
                mobileCount: transactions.filter((tx) => tx.channel === 'mobile').length,
                branchCount: branchTransactions.length,
                manualPaymentCount,
                loanRepaymentCount,
                depositCount: depositTransactions.length,
                depositMonths,
                averageDepositAmount: depositTransactions.length === 0
                    ? 0
                    : depositTransactions.reduce((sum, tx) => sum + tx.amount, 0) /
                        depositTransactions.length,
            },
            loans: {
                totalCount: loans.length,
                activeCount: activeLoans.length,
                approvedOrDisbursedCount: approvedOrDisbursedLoans.length,
                closedCount: loans.filter((loan) => loan.status === 'closed').length,
                hasGoodRepaymentSignal: approvedOrDisbursedLoans.length > 0 &&
                    loanRepaymentCount >= 2 &&
                    chats.filter((chat) => chat.category === 'loan_issue' && chat.status !== 'resolved')
                        .length === 0,
                hasRepaymentWithoutAutopay: activeLoans.length > 0 && loanRepaymentCount > 0 && autopaySettings.length === 0,
            },
            insurance: {
                activePoliciesCount: insurancePolicies.filter((policy) => policy.status === 'active')
                    .length,
                expiringSoon: Boolean(nearestPolicy &&
                    nearestPolicy.endDate.getTime() - now.getTime() <=
                        recommendation_constants_1.RECOMMENDATION_THRESHOLDS.insuranceRenewalDays *
                            24 *
                            60 *
                            60 *
                            1000),
                nearestExpiryAt: nearestPolicy?.endDate,
            },
            services: {
                autopayEnabled: autopaySettings.length > 0,
                hasAtmCard: atmCardRequests.some((request) => request.status !== 'cancelled'),
                branchHeavyUsage: branchTransactions.length >=
                    recommendation_constants_1.RECOMMENDATION_THRESHOLDS.digitalMigrationBranchTxnThreshold &&
                    branchTransactions.length >
                        transactions.filter((tx) => tx.channel === 'mobile').length,
                hasUnreadNotifications: unreadNotifications,
            },
            support: {
                recentOpenChats: chats.filter((chat) => ['open', 'assigned', 'waiting_agent', 'waiting_customer'].includes(chat.status))
                    .length,
                recentChats: chats.length,
                needsFollowup: chats.length >= recommendation_constants_1.RECOMMENDATION_THRESHOLDS.supportFollowupChatThreshold ||
                    chats.some((chat) => ['open', 'assigned', 'waiting_agent'].includes(chat.status)),
            },
            segment,
            now,
        };
    }
    async requireAccessibleRecommendation(currentUser, recommendationId) {
        const recommendation = await this.recommendationModel.findById(recommendationId);
        if (!recommendation) {
            throw new common_1.NotFoundException('Recommendation not found.');
        }
        if ([enums_1.UserRole.MEMBER, enums_1.UserRole.SHAREHOLDER_MEMBER].includes(currentUser.role) &&
            (recommendation.memberId.toString() !== currentUser.sub ||
                recommendation.audienceType !== 'customer')) {
            throw new common_1.ForbiddenException('You cannot access this recommendation.');
        }
        return recommendation;
    }
    ensureMemberAccess(currentUser) {
        if (![enums_1.UserRole.MEMBER, enums_1.UserRole.SHAREHOLDER_MEMBER].includes(currentUser.role)) {
            throw new common_1.ForbiddenException('Only members can access customer recommendations.');
        }
    }
    ensureStaffAccess(currentUser) {
        if ([enums_1.UserRole.MEMBER, enums_1.UserRole.SHAREHOLDER_MEMBER].includes(currentUser.role)) {
            throw new common_1.ForbiddenException('Only staff can access this recommendation resource.');
        }
    }
    actorTypeForUser(currentUser) {
        return [enums_1.UserRole.MEMBER, enums_1.UserRole.SHAREHOLDER_MEMBER].includes(currentUser.role)
            ? 'customer'
            : 'staff';
    }
    serializeRecommendation(recommendation, audience) {
        const metadata = recommendation.metadata ?? {};
        return {
            id: recommendation._id.toString(),
            customerId: recommendation.customerId,
            audienceType: recommendation.audienceType,
            type: recommendation.type,
            title: recommendation.title,
            description: recommendation.description,
            reason: recommendation.reason,
            actionLabel: recommendation.actionLabel,
            actionRoute: recommendation.actionRoute,
            score: recommendation.score,
            priority: recommendation.priority,
            badge: recommendation.badge,
            source: recommendation.source,
            status: recommendation.status,
            metadata: audience === 'staff'
                ? metadata
                : {
                    likelyEligible: metadata.likelyEligible,
                },
            createdAt: recommendation.createdAt,
            updatedAt: recommendation.updatedAt,
            expiresAt: recommendation.expiresAt,
        };
    }
};
exports.RecommendationsService = RecommendationsService;
exports.RecommendationsService = RecommendationsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(recommendation_schema_1.Recommendation.name)),
    __param(1, (0, mongoose_1.InjectModel)(member_schema_1.Member.name)),
    __param(2, (0, mongoose_1.InjectModel)(member_profile_schema_1.MemberProfileEntity.name)),
    __param(3, (0, mongoose_1.InjectModel)(identity_verification_schema_1.IdentityVerification.name)),
    __param(4, (0, mongoose_1.InjectModel)(savings_account_schema_1.SavingsAccount.name)),
    __param(5, (0, mongoose_1.InjectModel)(transaction_schema_1.Transaction.name)),
    __param(6, (0, mongoose_1.InjectModel)(loan_schema_1.Loan.name)),
    __param(7, (0, mongoose_1.InjectModel)(insurance_policy_schema_1.InsurancePolicy.name)),
    __param(8, (0, mongoose_1.InjectModel)(autopay_setting_schema_1.AutopaySetting.name)),
    __param(9, (0, mongoose_1.InjectModel)(atm_card_request_schema_1.AtmCardRequest.name)),
    __param(10, (0, mongoose_1.InjectModel)(chat_conversation_schema_1.ChatConversation.name)),
    __param(11, (0, mongoose_1.InjectModel)(notification_schema_1.Notification.name)),
    __param(12, (0, mongoose_1.InjectModel)(branch_schema_1.Branch.name)),
    __param(13, (0, mongoose_1.InjectModel)(district_schema_1.District.name)),
    __param(15, (0, common_1.Inject)('RecommendationScoringPort')),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        recommendation_analytics_service_1.RecommendationAnalyticsService, Object])
], RecommendationsService);
//# sourceMappingURL=recommendations.service.js.map