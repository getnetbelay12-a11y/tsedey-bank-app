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
var TelegramSubscriptionService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramSubscriptionService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const crypto_1 = require("crypto");
const mongoose_2 = require("mongoose");
const enums_1 = require("../../common/enums");
const member_schema_1 = require("../members/schemas/member.schema");
const email_notification_provider_1 = require("./providers/email-notification.provider");
const telegram_link_code_schema_1 = require("./schemas/telegram-link-code.schema");
const telegram_notification_provider_1 = require("./providers/telegram-notification.provider");
let TelegramSubscriptionService = TelegramSubscriptionService_1 = class TelegramSubscriptionService {
    constructor(memberModel, telegramLinkCodeModel, configService, emailNotificationProvider, telegramNotificationProvider) {
        this.memberModel = memberModel;
        this.telegramLinkCodeModel = telegramLinkCodeModel;
        this.configService = configService;
        this.emailNotificationProvider = emailNotificationProvider;
        this.telegramNotificationProvider = telegramNotificationProvider;
        this.logger = new common_1.Logger(TelegramSubscriptionService_1.name);
        this.webhookSecret =
            this.configService.get('notifications.telegram.webhookSecret') ?? '';
    }
    async getMySubscription(currentUser) {
        this.ensureMemberAccess(currentUser);
        const member = await this.memberModel.findById(currentUser.sub);
        if (!member) {
            throw new common_1.BadRequestException('Member not found.');
        }
        return this.toSubscriptionStatus(member);
    }
    async createLinkCode(currentUser, expiresInMinutes = 15) {
        this.ensureMemberAccess(currentUser);
        const member = await this.memberModel.findById(currentUser.sub);
        if (!member) {
            throw new common_1.BadRequestException('Member not found.');
        }
        await this.telegramLinkCodeModel.deleteMany({
            memberId: new mongoose_2.Types.ObjectId(currentUser.sub),
            usedAt: { $exists: false },
        });
        const code = this.generateLinkCode();
        const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);
        await this.telegramLinkCodeModel.create({
            memberId: new mongoose_2.Types.ObjectId(currentUser.sub),
            customerId: member.customerId,
            code,
            expiresAt,
        });
        this.logger.log(`telegram link code created memberId=${currentUser.sub} customerId=${member.customerId} expiresAt=${expiresAt.toISOString()}`);
        const emailRecipient = this.resolveLinkCodeEmailRecipient(member);
        if (emailRecipient) {
            const emailResult = await this.emailNotificationProvider.send({
                channel: enums_1.NotificationChannel.EMAIL,
                recipient: emailRecipient,
                memberId: currentUser.sub,
                category: enums_1.NotificationCategory.LOAN,
                subject: 'Your Tsedey Bank Telegram Link Code',
                messageBody: [
                    `Hello ${member.fullName},`,
                    '',
                    'Use the following code to link your Telegram bot subscription to your Tsedey Bank customer profile:',
                    code,
                    '',
                    'Open the Tsedey Bank Telegram bot and send:',
                    `/link ${code}`,
                    '',
                    `This code expires on ${expiresAt.toISOString()}.`,
                ].join('\n'),
            });
            this.logger.log(`telegram link code email recipient=${emailRecipient} status=${emailResult.status}`);
        }
        return {
            code,
            expiresAt,
            emailedTo: emailRecipient,
            instructions: 'Open the Tsedey Bank Telegram bot and send /link <code> to connect your account.',
        };
    }
    async updateMyPreferences(currentUser, input) {
        this.ensureMemberAccess(currentUser);
        const member = await this.memberModel.findByIdAndUpdate(currentUser.sub, {
            $set: {
                ...(input.telegramSubscribed !== undefined
                    ? { telegramSubscribed: input.telegramSubscribed }
                    : {}),
                ...(input.optInLoanReminders !== undefined
                    ? { optInLoanReminders: input.optInLoanReminders }
                    : {}),
                ...(input.optInInsuranceReminders !== undefined
                    ? { optInInsuranceReminders: input.optInInsuranceReminders }
                    : {}),
            },
        }, { new: true });
        if (!member) {
            throw new common_1.BadRequestException('Member not found.');
        }
        return this.toSubscriptionStatus(member);
    }
    async handleWebhook(update, providedSecret, providedHeaderSecret) {
        this.ensureWebhookSecret(providedSecret, providedHeaderSecret);
        const message = update.message ?? update.edited_message;
        if (!message?.chat?.id) {
            return { ok: true, handled: false, reason: 'No message payload.' };
        }
        const chatId = String(message.chat.id);
        const userId = message.from?.id != null ? String(message.from.id) : undefined;
        const text = message.text?.trim() ?? '';
        await this.updateExistingSubscriptionMetadata(chatId, {
            telegramUserId: userId,
            telegramUsername: message.from?.username,
            telegramFirstName: message.from?.first_name,
            telegramLastName: message.from?.last_name,
            telegramLastMessageAt: new Date(),
        });
        if (!text) {
            await this.reply(chatId, this.helpMessage());
            return { ok: true, handled: true, action: 'help' };
        }
        if (text === '/start') {
            await this.reply(chatId, this.startMessage());
            return { ok: true, handled: true, action: 'start' };
        }
        if (text.startsWith('/start ') || text.startsWith('/link ')) {
            const code = text.split(/\s+/, 2)[1]?.trim();
            if (!code) {
                await this.reply(chatId, 'Please send /link <code> with the code generated in the Tsedey Bank app.');
                return { ok: true, handled: true, action: 'link_missing_code' };
            }
            return this.linkChatId(code, {
                chatId,
                userId,
                username: message.from?.username,
                firstName: message.from?.first_name,
                lastName: message.from?.last_name,
            });
        }
        if (text === '/stop' || text === '/unsubscribe') {
            return this.updateSubscriptionFromCommand(chatId, {
                telegramSubscribed: false,
                optInLoanReminders: false,
                optInInsuranceReminders: false,
            }, 'You have been unsubscribed from Telegram reminders. Send /link <code> to reconnect later.');
        }
        if (text === '/unsubscribe_loan') {
            return this.updateSubscriptionFromCommand(chatId, { optInLoanReminders: false }, 'Loan reminders have been turned off for this Telegram account.');
        }
        if (text === '/unsubscribe_insurance') {
            return this.updateSubscriptionFromCommand(chatId, { optInInsuranceReminders: false }, 'Insurance reminders have been turned off for this Telegram account.');
        }
        if (text === '/subscribe_loan') {
            return this.updateSubscriptionFromCommand(chatId, { telegramSubscribed: true, optInLoanReminders: true }, 'Loan reminders are now active for this Telegram account.');
        }
        if (text === '/subscribe_insurance') {
            return this.updateSubscriptionFromCommand(chatId, { telegramSubscribed: true, optInInsuranceReminders: true }, 'Insurance reminders are now active for this Telegram account.');
        }
        await this.reply(chatId, this.helpMessage());
        return { ok: true, handled: true, action: 'help' };
    }
    async linkChatId(code, input) {
        const normalizedCode = code.trim().toUpperCase();
        const now = new Date();
        const linkCode = await this.telegramLinkCodeModel.findOne({
            code: normalizedCode,
            usedAt: { $exists: false },
            expiresAt: { $gt: now },
        });
        if (!linkCode) {
            await this.reply(input.chatId, 'This link code is invalid or expired. Generate a new Telegram link code in the Tsedey Bank app and try again.');
            return { ok: true, handled: true, action: 'invalid_link_code' };
        }
        const member = await this.memberModel.findById(linkCode.memberId);
        if (!member) {
            await this.reply(input.chatId, 'We could not find the customer profile for this link code.');
            return { ok: true, handled: true, action: 'missing_member' };
        }
        await this.memberModel.updateMany({ telegramChatId: input.chatId, _id: { $ne: member._id } }, {
            $unset: {
                telegramChatId: '',
                telegramUserId: '',
                telegramUsername: '',
                telegramFirstName: '',
                telegramLastName: '',
            },
            $set: {
                telegramSubscribed: false,
            },
        });
        member.telegramChatId = input.chatId;
        member.telegramUserId = input.userId;
        member.telegramUsername = input.username;
        member.telegramFirstName = input.firstName;
        member.telegramLastName = input.lastName;
        member.telegramSubscribed = true;
        member.telegramLinkedAt = member.telegramLinkedAt ?? now;
        member.telegramLastMessageAt = now;
        member.optInLoanReminders = true;
        member.optInInsuranceReminders = true;
        await member.save();
        linkCode.usedAt = now;
        linkCode.usedByChatId = input.chatId;
        await linkCode.save();
        await this.reply(input.chatId, `Tsedey Bank Telegram reminders are now linked to customer ${member.customerId}. Loan and insurance reminders will be sent here while your subscription remains active.`);
        this.logger.log(`telegram linked memberId=${member._id.toString()} customerId=${member.customerId} chatId=${input.chatId}`);
        return {
            ok: true,
            handled: true,
            action: 'linked',
            customerId: member.customerId,
        };
    }
    async updateSubscriptionFromCommand(chatId, changes, successMessage) {
        const member = await this.memberModel.findOneAndUpdate({ telegramChatId: chatId }, {
            $set: {
                ...changes,
                telegramLastMessageAt: new Date(),
            },
        }, { new: true });
        if (!member) {
            await this.reply(chatId, 'This Telegram chat is not linked yet. Generate a link code in the Tsedey Bank app and send /link <code> first.');
            return { ok: true, handled: true, action: 'not_linked' };
        }
        await this.reply(chatId, successMessage);
        return {
            ok: true,
            handled: true,
            action: 'subscription_updated',
            customerId: member.customerId,
        };
    }
    async updateExistingSubscriptionMetadata(chatId, changes) {
        await this.memberModel.updateMany({ telegramChatId: chatId }, {
            $set: changes,
        });
    }
    async reply(chatId, text) {
        await this.telegramNotificationProvider.sendTextMessage(chatId, text);
    }
    ensureMemberAccess(currentUser) {
        if (currentUser.role !== enums_1.UserRole.MEMBER &&
            currentUser.role !== enums_1.UserRole.SHAREHOLDER_MEMBER) {
            throw new common_1.ForbiddenException('Only customer accounts can manage Telegram reminder linking.');
        }
    }
    ensureWebhookSecret(providedSecret, providedHeaderSecret) {
        if (!this.webhookSecret) {
            return;
        }
        const matchesRoute = providedSecret?.trim() === this.webhookSecret;
        const matchesHeader = providedHeaderSecret?.trim() === this.webhookSecret;
        if (!matchesRoute && !matchesHeader) {
            throw new common_1.ForbiddenException('Invalid Telegram webhook secret.');
        }
    }
    generateLinkCode() {
        return (0, crypto_1.randomBytes)(4).toString('hex').toUpperCase();
    }
    resolveLinkCodeEmailRecipient(member) {
        const forcedRecipient = this.configService.get('notifications.email.forceTestRecipient') ??
            process.env.EMAIL_FORCE_TEST_RECIPIENT ??
            '';
        const testRecipient = this.configService.get('notifications.email.testRecipient') ??
            process.env.TEST_EMAIL_RECIPIENT ??
            process.env.DEMO_NOTIFICATION_EMAIL ??
            'write2get@gmail.com';
        return forcedRecipient || testRecipient || member.email || null;
    }
    startMessage() {
        return [
            'Welcome to Tsedey Bank Telegram reminders.',
            '',
            'To link your bank profile, open the Tsedey Bank app and generate a Telegram link code, then send:',
            '/link YOURCODE',
            '',
            'Available commands:',
            '/unsubscribe',
            '/unsubscribe_loan',
            '/unsubscribe_insurance',
            '/subscribe_loan',
            '/subscribe_insurance',
        ].join('\n');
    }
    helpMessage() {
        return [
            'Tsedey Bank Telegram reminders',
            '',
            'Send /link <code> to link your account.',
            'Send /unsubscribe to stop all Telegram reminders.',
            'Send /unsubscribe_loan or /unsubscribe_insurance to manage reminder categories.',
        ].join('\n');
    }
    toSubscriptionStatus(member) {
        return {
            telegramLinked: Boolean(member.telegramChatId && member.telegramSubscribed),
            telegramChatId: member.telegramChatId,
            telegramUserId: member.telegramUserId,
            telegramUsername: member.telegramUsername,
            telegramLinkedAt: member.telegramLinkedAt,
            telegramLastMessageAt: member.telegramLastMessageAt,
            telegramSubscribed: member.telegramSubscribed ?? false,
            optInLoanReminders: member.optInLoanReminders ?? true,
            optInInsuranceReminders: member.optInInsuranceReminders ?? true,
        };
    }
};
exports.TelegramSubscriptionService = TelegramSubscriptionService;
exports.TelegramSubscriptionService = TelegramSubscriptionService = TelegramSubscriptionService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(member_schema_1.Member.name)),
    __param(1, (0, mongoose_1.InjectModel)(telegram_link_code_schema_1.TelegramLinkCode.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        config_1.ConfigService,
        email_notification_provider_1.EmailNotificationProvider,
        telegram_notification_provider_1.TelegramNotificationProvider])
], TelegramSubscriptionService);
//# sourceMappingURL=telegram-subscription.service.js.map