"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_INSURANCE_BACKEND_ENV_PATH = void 0;
exports.getExternalEmailSettings = getExternalEmailSettings;
const fs_1 = require("fs");
const DEFAULT_INSURANCE_BACKEND_ENV_PATH = '/Users/getnetbelay/Documents/Ethiopia insurance app/apps/backend/.env';
exports.DEFAULT_INSURANCE_BACKEND_ENV_PATH = DEFAULT_INSURANCE_BACKEND_ENV_PATH;
let cachedSettings;
function parseEnvFile(filePath) {
    const content = (0, fs_1.readFileSync)(filePath, 'utf8');
    const values = {};
    for (const line of content.split(/\r?\n/)) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) {
            continue;
        }
        const separatorIndex = trimmed.indexOf('=');
        if (separatorIndex <= 0) {
            continue;
        }
        const key = trimmed.slice(0, separatorIndex).trim();
        const rawValue = trimmed.slice(separatorIndex + 1).trim();
        const value = rawValue.replace(/^['"]|['"]$/g, '');
        values[key] = value;
    }
    return values;
}
function getExternalEmailSettings() {
    if (cachedSettings !== undefined) {
        return cachedSettings;
    }
    const envPath = process.env.INSURANCE_BACKEND_ENV_PATH?.trim() ||
        DEFAULT_INSURANCE_BACKEND_ENV_PATH;
    if (!(0, fs_1.existsSync)(envPath)) {
        cachedSettings = null;
        return cachedSettings;
    }
    const values = parseEnvFile(envPath);
    cachedSettings = {
        provider: values.EMAIL_PROVIDER ?? 'log',
        sender: values.EMAIL_SENDER ?? '',
        smtpHost: values.EMAIL_SMTP_HOST ?? values.MAIL_HOST ?? '',
        smtpPort: Number(values.EMAIL_SMTP_PORT ?? values.MAIL_PORT ?? 587),
        smtpSecure: (values.EMAIL_SMTP_SECURE ?? values.MAIL_SECURE ?? 'false') === 'true',
        smtpUser: values.EMAIL_SMTP_USER ?? values.MAIL_USER ?? '',
        smtpPass: values.EMAIL_SMTP_PASS ?? values.MAIL_PASSWORD ?? '',
        sourcePath: envPath,
    };
    return cachedSettings;
}
//# sourceMappingURL=external-email.config.js.map