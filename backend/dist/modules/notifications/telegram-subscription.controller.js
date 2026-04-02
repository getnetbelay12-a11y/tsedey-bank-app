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
exports.TelegramSubscriptionController = void 0;
const common_1 = require("@nestjs/common");
const decorators_1 = require("../../common/decorators");
const enums_1 = require("../../common/enums");
const guards_1 = require("../../common/guards");
const dto_1 = require("./dto");
const telegram_subscription_service_1 = require("./telegram-subscription.service");
let TelegramSubscriptionController = class TelegramSubscriptionController {
    constructor(telegramSubscriptionService) {
        this.telegramSubscriptionService = telegramSubscriptionService;
    }
    getMySubscription(currentUser) {
        return this.telegramSubscriptionService.getMySubscription(currentUser);
    }
    createLinkCode(currentUser, dto) {
        return this.telegramSubscriptionService.createLinkCode(currentUser, dto.expiresInMinutes);
    }
    updatePreferences(currentUser, dto) {
        return this.telegramSubscriptionService.updateMyPreferences(currentUser, dto);
    }
    handleWebhook(payload, secretHeader) {
        return this.telegramSubscriptionService.handleWebhook(payload, undefined, secretHeader);
    }
    handleWebhookWithSecret(secret, payload, secretHeader) {
        return this.telegramSubscriptionService.handleWebhook(payload, secret, secretHeader);
    }
};
exports.TelegramSubscriptionController = TelegramSubscriptionController;
__decorate([
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, decorators_1.Roles)(enums_1.UserRole.MEMBER, enums_1.UserRole.SHAREHOLDER_MEMBER),
    (0, common_1.Get)('me'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], TelegramSubscriptionController.prototype, "getMySubscription", null);
__decorate([
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, decorators_1.Roles)(enums_1.UserRole.MEMBER, enums_1.UserRole.SHAREHOLDER_MEMBER),
    (0, common_1.Post)('link-code'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.CreateTelegramLinkCodeDto]),
    __metadata("design:returntype", void 0)
], TelegramSubscriptionController.prototype, "createLinkCode", null);
__decorate([
    (0, common_1.UseGuards)(guards_1.JwtAuthGuard, guards_1.RolesGuard),
    (0, decorators_1.Roles)(enums_1.UserRole.MEMBER, enums_1.UserRole.SHAREHOLDER_MEMBER),
    (0, common_1.Post)('preferences'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.UpdateTelegramPreferencesDto]),
    __metadata("design:returntype", void 0)
], TelegramSubscriptionController.prototype, "updatePreferences", null);
__decorate([
    (0, decorators_1.Public)(),
    (0, common_1.Post)('webhook'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-telegram-bot-api-secret-token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], TelegramSubscriptionController.prototype, "handleWebhook", null);
__decorate([
    (0, decorators_1.Public)(),
    (0, common_1.Post)('webhook/:secret'),
    __param(0, (0, common_1.Param)('secret')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-telegram-bot-api-secret-token')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], TelegramSubscriptionController.prototype, "handleWebhookWithSecret", null);
exports.TelegramSubscriptionController = TelegramSubscriptionController = __decorate([
    (0, common_1.Controller)('notifications/telegram'),
    __metadata("design:paramtypes", [telegram_subscription_service_1.TelegramSubscriptionService])
], TelegramSubscriptionController);
//# sourceMappingURL=telegram-subscription.controller.js.map