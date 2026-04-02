"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TSEDEY_EMAIL_BRAND = void 0;
exports.loadTsedeyLogoAsset = loadTsedeyLogoAsset;
exports.buildTsedeyLogoFallbackDataUrl = buildTsedeyLogoFallbackDataUrl;
const fs_1 = require("fs");
const path_1 = require("path");
exports.TSEDEY_EMAIL_BRAND = {
    colors: {
        primary: '#2FA4A9',
        primaryDark: '#237D81',
        teal: '#2FA4A9',
        gold: '#F2D21B',
        pageBackground: '#F7FBFB',
        cardBackground: '#FFFFFF',
        softBackground: '#EEF8F8',
        border: '#CFE2E2',
        titleText: '#17343A',
        bodyText: '#244148',
        mutedText: '#61797F',
    },
    logoCid: 'tsedey-bank-logo',
};
function loadTsedeyLogoAsset(repoRoot) {
    try {
        const logoPath = (0, path_1.join)(repoRoot, 'assets', 'tsedey-bank-logo.png');
        return {
            filename: 'tsedey-bank-logo.png',
            content: (0, fs_1.readFileSync)(logoPath),
            contentType: 'image/png',
            cid: exports.TSEDEY_EMAIL_BRAND.logoCid,
        };
    }
    catch {
        return null;
    }
}
function buildTsedeyLogoFallbackDataUrl() {
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="28" fill="#ffffff"/>
      <text x="60" y="56" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" font-weight="700" fill="#237D81">TSEDEY</text>
      <text x="60" y="80" text-anchor="middle" font-family="Arial, sans-serif" font-size="12" font-weight="700" fill="#F2D21B">BANK</text>
    </svg>
  `;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
//# sourceMappingURL=email-branding.js.map