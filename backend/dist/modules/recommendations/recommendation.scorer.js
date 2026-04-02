"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RuleBasedRecommendationScorer = void 0;
const common_1 = require("@nestjs/common");
let RuleBasedRecommendationScorer = class RuleBasedRecommendationScorer {
    async score(candidate) {
        return {
            score: Number(Math.max(0, Math.min(1, candidate.score)).toFixed(2)),
            priority: Math.max(0, Math.min(100, candidate.priority)),
            badge: candidate.badge,
        };
    }
};
exports.RuleBasedRecommendationScorer = RuleBasedRecommendationScorer;
exports.RuleBasedRecommendationScorer = RuleBasedRecommendationScorer = __decorate([
    (0, common_1.Injectable)()
], RuleBasedRecommendationScorer);
//# sourceMappingURL=recommendation.scorer.js.map