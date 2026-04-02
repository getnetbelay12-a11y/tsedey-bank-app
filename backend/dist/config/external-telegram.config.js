"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_TELEGRAM_ENV_PATH = void 0;
exports.getExternalTelegramSettings = getExternalTelegramSettings;
const fs_1 = require("fs");
exports.DEFAULT_TELEGRAM_ENV_PATH = '/Users/getnetbelay/Documents/tsedey_bank_app/backend/.env';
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
function getExternalTelegramSettings() {
    if (cachedSettings !== undefined) {
        return cachedSettings;
    }
    const envPath = process.env.EXTERNAL_REFERENCE_ENV_PATH?.trim() || exports.DEFAULT_TELEGRAM_ENV_PATH;
    if (!(0, fs_1.existsSync)(envPath)) {
        cachedSettings = null;
        return cachedSettings;
    }
    const values = parseEnvFile(envPath);
    cachedSettings = {
        botToken: values.TELEGRAM_BOT_TOKEN ?? '',
        apiBase: values.TELEGRAM_BOT_API_BASE ?? 'https://api.telegram.org',
        forceTestChatId: values.TELEGRAM_FORCE_TEST_CHAT_ID ?? '',
        sourcePath: envPath,
    };
    return cachedSettings;
}
//# sourceMappingURL=external-telegram.config.js.map