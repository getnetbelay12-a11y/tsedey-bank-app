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
exports.AdminRecommendationsController = void 0;
const common_1 = require("@nestjs/common");
const decorators_1 = require("../../common/decorators");
const enums_1 = require("../../common/enums");
const guards_1 = require("../../common/guards");
const recommendations_service_1 = require("./recommendations.service");
let AdminRecommendationsController = class AdminRecommendationsController {
    constructor(recommendationsService) {
        this.recommendationsService = recommendationsService;
    }
    getDashboardSummary(currentUser) {
        return this.recommendationsService.getDashboardSummary(currentUser);
    }
    getCustomerRecommendations(currentUser, memberId) {
        return this.recommendationsService.getCustomerRecommendationsForStaff(currentUser, memberId);
    }
    generateForMember(currentUser, memberId) {
        return this.recommendationsService.generateForMember(currentUser, memberId);
    }
    generateForAll(currentUser) {
        return this.recommendationsService.generateForAll(currentUser);
    }
};
exports.AdminRecommendationsController = AdminRecommendationsController;
__decorate([
    (0, common_1.Get)('dashboard-summary'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminRecommendationsController.prototype, "getDashboardSummary", null);
__decorate([
    (0, common_1.Get)('customers/:memberId'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('memberId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AdminRecommendationsController.prototype, "getCustomerRecommendations", null);
__decorate([
    (0, common_1.Post)('generate/:memberId'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Param)('memberId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AdminRecommendationsController.prototype, "generateForMember", null);
__decorate([
    (0, common_1.Post)('generate-all'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AdminRecommendationsController.prototype, "generateForAll", null);
exports.AdminRecommendationsController = AdminRecommendationsController = __decorate([
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, decorators_1.Roles)(enums_1.UserRole.SUPPORT_AGENT, enums_1.UserRole.LOAN_OFFICER, enums_1.UserRole.BRANCH_MANAGER, enums_1.UserRole.DISTRICT_OFFICER, enums_1.UserRole.DISTRICT_MANAGER, enums_1.UserRole.HEAD_OFFICE_OFFICER, enums_1.UserRole.HEAD_OFFICE_MANAGER, enums_1.UserRole.ADMIN),
    (0, common_1.Controller)('admin/recommendations'),
    __metadata("design:paramtypes", [recommendations_service_1.RecommendationsService])
], AdminRecommendationsController);
//# sourceMappingURL=admin-recommendations.controller.js.map