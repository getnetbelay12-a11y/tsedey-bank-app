"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationsConfig = void 0;
const config_1 = require("@nestjs/config");
const external_email_config_1 = require("./external-email.config");
const external_telegram_config_1 = require("./external-telegram.config");
exports.notificationsConfig = (0, config_1.registerAs)('notifications', () => {
    const externalEmail = (0, external_email_config_1.getExternalEmailSettings)();
    const externalTelegram = (0, external_telegram_config_1.getExternalTelegramSettings)();
    return {
        sms: {
            enabled: (process.env.SMS_ENABLED ?? 'true') === 'true',
            provider: process.env.SMS_PROVIDER ?? 'log',
            senderId: process.env.SMS_SENDER_ID ?? 'TSEDEY_BANK',
            endpoint: process.env.SMS_GENERIC_ENDPOINT ?? '',
            apiKey: process.env.SMS_GENERIC_API_KEY ?? '',
        },
        email: {
            enabled: (process.env.EMAIL_ENABLED ?? 'true') === 'true',
            provider: process.env.EMAIL_PROVIDER ?? externalEmail?.provider ?? 'log',
            sender: process.env.EMAIL_SENDER ??
                externalEmail?.sender ??
                'notifications@tsedey-bank.local',
            endpoint: process.env.EMAIL_GENERIC_ENDPOINT ?? '',
            apiKey: process.env.EMAIL_GENERIC_API_KEY ?? '',
            smtpHost: process.env.EMAIL_SMTP_HOST ?? externalEmail?.smtpHost ?? '',
            smtpPort: Number(process.env.EMAIL_SMTP_PORT ?? externalEmail?.smtpPort ?? 587),
            smtpSecure: (process.env.EMAIL_SMTP_SECURE ?? String(externalEmail?.smtpSecure ?? false)) ===
                'true',
            smtpUser: process.env.EMAIL_SMTP_USER ?? externalEmail?.smtpUser ?? '',
            smtpPass: process.env.EMAIL_SMTP_PASS ?? externalEmail?.smtpPass ?? '',
            testRecipient: process.env.TEST_EMAIL_RECIPIENT ??
                process.env.DEMO_NOTIFICATION_EMAIL ??
                'write2get@gmail.com',
            forceTestRecipient: process.env.EMAIL_FORCE_TEST_RECIPIENT ?? '',
            externalSourcePath: externalEmail?.sourcePath ?? '',
        },
        push: {
            enabled: (process.env.PUSH_ENABLED ?? 'true') === 'true',
            provider: process.env.PUSH_PROVIDER ?? 'log',
            endpoint: process.env.PUSH_GENERIC_ENDPOINT ?? '',
            apiKey: process.env.PUSH_GENERIC_API_KEY ?? '',
            firebaseProjectId: process.env.FIREBASE_PROJECT_ID ?? '',
            firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL ?? '',
            firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY ?? '',
        },
        telegram: {
            enabled: (process.env.TELEGRAM_ENABLED ??
                String(Boolean(process.env.TELEGRAM_BOT_TOKEN || externalTelegram?.botToken))) ===
                'true',
            botToken: process.env.TELEGRAM_BOT_TOKEN ?? externalTelegram?.botToken ?? '',
            apiBase: process.env.TELEGRAM_BOT_API_BASE ??
                externalTelegram?.apiBase ??
                'https://api.telegram.org',
            forceTestChatId: process.env.TELEGRAM_FORCE_TEST_CHAT_ID ??
                externalTelegram?.forceTestChatId ??
                '',
            webhookSecret: process.env.TELEGRAM_WEBHOOK_SECRET ??
                process.env.TELEGRAM_WEBHOOK_TOKEN ??
                '',
            externalSourcePath: externalTelegram?.sourcePath ?? '',
        },
    };
});
//# sourceMappingURL=notifications.config.js.map