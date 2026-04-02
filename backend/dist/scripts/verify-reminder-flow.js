"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
async function run() {
    const baseUrl = (process.env.REMINDER_API_BASE_URL ?? 'http://127.0.0.1:7012').replace(/\/$/, '');
    const identifier = process.env.REMINDER_STAFF_IDENTIFIER ?? 'admin.head-office@tsedeybank.com';
    const password = process.env.REMINDER_STAFF_PASSWORD ?? 'demo-pass';
    const forcedRecipient = process.env.REMINDER_TEST_RECIPIENT ?? 'write2get@gmail.com';
    console.log(`Using backend: ${baseUrl}`);
    console.log(`Logging in as: ${identifier}`);
    const health = await requestJson(`${baseUrl}/health`);
    console.log('Health:', health);
    const login = await requestJson(`${baseUrl}/auth/staff/login`, {
        method: 'POST',
        body: {
            identifier,
            password,
        },
    });
    console.log('Login success:', {
        userId: login.user.id,
        role: login.user.role,
        fullName: login.user.fullName,
    });
    const campaign = await requestJson(`${baseUrl}/manager/notifications/campaigns`, {
        method: 'POST',
        accessToken: login.accessToken,
        body: {
            category: 'loan',
            templateType: 'loan_due_soon',
            channels: ['email'],
            targetType: 'filtered_customers',
            filters: {},
            messageSubject: 'Loan Due Soon Reminder',
            messageBody: 'This is a reminder that your loan installment is due soon. Please review your repayment schedule.',
            demoRecipientEmail: forcedRecipient,
        },
    });
    console.log('Campaign created:', {
        id: campaign._id,
        status: campaign.status,
        templateType: campaign.templateType,
    });
    const sentCampaign = await requestJson(`${baseUrl}/manager/notifications/campaigns/${campaign._id}/send`, {
        method: 'POST',
        accessToken: login.accessToken,
    });
    console.log('Campaign sent:', {
        id: sentCampaign._id,
        status: sentCampaign.status,
        sentAt: sentCampaign.sentAt,
    });
    const logs = await requestJson(`${baseUrl}/manager/notifications/logs/${campaign._id}`, {
        accessToken: login.accessToken,
    });
    console.log('Delivery logs:');
    for (const log of logs) {
        console.log({
            channel: log.channel,
            recipient: log.recipient,
            status: log.status,
            providerMessageId: log.providerMessageId,
            errorMessage: log.errorMessage,
            sentAt: log.sentAt,
        });
    }
}
async function requestJson(url, options = {}) {
    const response = await fetch(url, {
        method: options.method ?? 'GET',
        headers: {
            'Content-Type': 'application/json',
            ...(options.accessToken
                ? { Authorization: `Bearer ${options.accessToken}` }
                : {}),
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const raw = await response.text();
    const payload = raw ? safeJsonParse(raw) : null;
    if (!response.ok) {
        throw new Error(`HTTP ${response.status} ${response.statusText} for ${url}\n${JSON.stringify(payload ?? raw, null, 2)}`);
    }
    return payload;
}
function safeJsonParse(value) {
    try {
        return JSON.parse(value);
    }
    catch {
        return value;
    }
}
void run().catch((error) => {
    console.error('Reminder flow verification failed.');
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});
//# sourceMappingURL=verify-reminder-flow.js.map