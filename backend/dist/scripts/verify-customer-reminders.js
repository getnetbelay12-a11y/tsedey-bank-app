"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
async function run() {
    const baseUrl = (process.env.REMINDER_API_BASE_URL ?? 'http://127.0.0.1:7012').replace(/\/$/, '');
    const identifier = process.env.REMINDER_STAFF_IDENTIFIER ?? 'admin.head-office@tsedeybank.com';
    const password = process.env.REMINDER_STAFF_PASSWORD ?? 'demo-pass';
    const customerId = process.env.REMINDER_CUSTOMER_ID ?? 'TSEDEY-100001';
    const forcedRecipient = process.env.REMINDER_TEST_RECIPIENT ?? 'write2get@gmail.com';
    console.log(`Using backend: ${baseUrl}`);
    console.log(`Logging in as: ${identifier}`);
    console.log(`Target customer: ${customerId}`);
    const health = await requestJson(`${baseUrl}/health`);
    console.log('Health:', health);
    const login = await requestJson(`${baseUrl}/auth/staff/login`, {
        method: 'POST',
        body: {
            identifier,
            password,
        },
    });
    const members = await requestJson(`${baseUrl}/members?search=${encodeURIComponent(customerId)}`, {
        accessToken: login.accessToken,
    });
    const member = members.items.find((item) => item.customerId === customerId) ?? members.items[0];
    if (!member) {
        throw new Error(`No member found for customerId=${customerId}`);
    }
    console.log('Resolved member:', {
        id: member.id,
        customerId: member.customerId,
        fullName: member.fullName,
        email: member.email,
        telegramChatId: member.telegramChatId,
        telegramSubscribed: member.telegramSubscribed,
        optInLoanReminders: member.optInLoanReminders,
        optInInsuranceReminders: member.optInInsuranceReminders,
    });
    const campaignDefinitions = [
        {
            category: 'loan',
            templateType: 'loan_due_soon',
            messageSubject: 'Loan Due Soon Reminder',
            messageBody: 'This is a reminder that your loan installment is due soon. Please review your repayment schedule.',
        },
        {
            category: 'insurance',
            templateType: 'insurance_renewal_reminder',
            messageSubject: 'Insurance Renewal Reminder',
            messageBody: 'Your insurance policy is due for renewal soon. Please review the policy details and renew on time.',
        },
    ];
    for (const definition of campaignDefinitions) {
        console.log(`\nCreating ${definition.category} campaign...`);
        const campaign = await requestJson(`${baseUrl}/manager/notifications/campaigns`, {
            method: 'POST',
            accessToken: login.accessToken,
            body: {
                category: definition.category,
                templateType: definition.templateType,
                channels: ['email', 'telegram'],
                targetType: 'selected_customers',
                targetIds: [member.id],
                messageSubject: definition.messageSubject,
                messageBody: definition.messageBody,
                demoRecipientEmail: forcedRecipient,
            },
        });
        console.log('Campaign created:', {
            id: campaign._id,
            category: campaign.category,
            templateType: campaign.templateType,
            channels: campaign.channels,
            status: campaign.status,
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
        console.log(`${definition.category} delivery logs:`);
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
    console.error('Customer reminder verification failed.');
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});
//# sourceMappingURL=verify-customer-reminders.js.map