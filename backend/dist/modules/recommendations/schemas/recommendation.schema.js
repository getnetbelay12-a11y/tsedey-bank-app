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
exports.RecommendationSchema = exports.Recommendation = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const recommendation_constants_1 = require("../recommendation.constants");
let Recommendation = class Recommendation {
};
exports.Recommendation = Recommendation;
__decorate([
    (0, mongoose_1.Prop)({ required: true, type: mongoose_2.Types.ObjectId, ref: 'Member', index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Recommendation.prototype, "memberId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true, index: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "customerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: recommendation_constants_1.RECOMMENDATION_AUDIENCES, index: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "audienceType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: recommendation_constants_1.RECOMMENDATION_TYPES, index: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "reason", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "actionLabel", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "actionRoute", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0, max: 1, index: true }),
    __metadata("design:type", Number)
], Recommendation.prototype, "score", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0, max: 100, index: true }),
    __metadata("design:type", Number)
], Recommendation.prototype, "priority", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: recommendation_constants_1.RECOMMENDATION_BADGES }),
    __metadata("design:type", String)
], Recommendation.prototype, "badge", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: recommendation_constants_1.RECOMMENDATION_SOURCES, default: 'rules' }),
    __metadata("design:type", String)
], Recommendation.prototype, "source", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, enum: recommendation_constants_1.RECOMMENDATION_STATUSES, default: 'new', index: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Recommendation.prototype, "branchId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Recommendation.prototype, "districtId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true, index: true, unique: true }),
    __metadata("design:type", String)
], Recommendation.prototype, "fingerprint", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], Recommendation.prototype, "metadata", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Recommendation.prototype, "expiresAt", void 0);
exports.Recommendation = Recommendation = __decorate([
    (0, mongoose_1.Schema)({ collection: 'recommendations', timestamps: true, versionKey: false })
], Recommendation);
exports.RecommendationSchema = mongoose_1.SchemaFactory.createForClass(Recommendation);
exports.RecommendationSchema.index({ memberId: 1, audienceType: 1, status: 1, priority: -1, score: -1 });
exports.RecommendationSchema.index({ customerId: 1, audienceType: 1, status: 1, createdAt: -1 });
//# sourceMappingURL=recommendation.schema.js.map