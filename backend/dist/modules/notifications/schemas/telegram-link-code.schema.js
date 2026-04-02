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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramLinkCodeSchema = exports.TelegramLinkCode = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let TelegramLinkCode = class TelegramLinkCode {
};
exports.TelegramLinkCode = TelegramLinkCode;
__decorate([
    (0, mongoose_1.Prop)({ required: true, type: mongoose_2.Types.ObjectId, ref: 'Member', index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], TelegramLinkCode.prototype, "memberId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, index: true }),
    __metadata("design:type", String)
], TelegramLinkCode.prototype, "customerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, trim: true, index: true }),
    __metadata("design:type", String)
], TelegramLinkCode.prototype, "code", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", Date)
], TelegramLinkCode.prototype, "expiresAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], TelegramLinkCode.prototype, "usedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], TelegramLinkCode.prototype, "usedByChatId", void 0);
exports.TelegramLinkCode = TelegramLinkCode = __decorate([
    (0, mongoose_1.Schema)({ collection: 'telegram_link_codes', timestamps: true, versionKey: false })
], TelegramLinkCode);
exports.TelegramLinkCodeSchema = mongoose_1.SchemaFactory.createForClass(TelegramLinkCode);
exports.TelegramLinkCodeSchema.index({ code: 1, usedAt: 1, expiresAt: 1 });
//# sourceMappingURL=telegram-link-code.schema.js.map