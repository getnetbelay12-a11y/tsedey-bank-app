import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { AuthenticatedUser } from '../auth/interfaces';
import { MemberDocument } from '../members/schemas/member.schema';
import { EmailNotificationProvider } from './providers/email-notification.provider';
import { TelegramLinkCodeDocument } from './schemas/telegram-link-code.schema';
import { TelegramNotificationProvider } from './providers/telegram-notification.provider';
type TelegramMessageUpdate = {
    update_id?: number;
    message?: {
        message_id?: number;
        text?: string;
        chat?: {
            id?: number | string;
            type?: string;
        };
        from?: {
            id?: number | string;
            username?: string;
            first_name?: string;
            last_name?: string;
        };
        date?: number;
    };
    edited_message?: {
        message_id?: number;
        text?: string;
        chat?: {
            id?: number | string;
            type?: string;
        };
        from?: {
            id?: number | string;
            username?: string;
            first_name?: string;
            last_name?: string;
        };
        date?: number;
    };
};
export declare class TelegramSubscriptionService {
    private readonly memberModel;
    private readonly telegramLinkCodeModel;
    private readonly configService;
    private readonly emailNotificationProvider;
    private readonly telegramNotificationProvider;
    private readonly logger;
    private readonly webhookSecret;
    constructor(memberModel: Model<MemberDocument>, telegramLinkCodeModel: Model<TelegramLinkCodeDocument>, configService: ConfigService, emailNotificationProvider: EmailNotificationProvider, telegramNotificationProvider: TelegramNotificationProvider);
    getMySubscription(currentUser: AuthenticatedUser): Promise<{
        telegramLinked: boolean;
        telegramChatId: string | undefined;
        telegramUserId: string | undefined;
        telegramUsername: string | undefined;
        telegramLinkedAt: Date | undefined;
        telegramLastMessageAt: Date | undefined;
        telegramSubscribed: boolean;
        optInLoanReminders: boolean;
        optInInsuranceReminders: boolean;
    }>;
    createLinkCode(currentUser: AuthenticatedUser, expiresInMinutes?: number): Promise<{
        code: string;
        expiresAt: Date;
        emailedTo: string | null;
        instructions: string;
    }>;
    updateMyPreferences(currentUser: AuthenticatedUser, input: {
        telegramSubscribed?: boolean;
        optInLoanReminders?: boolean;
        optInInsuranceReminders?: boolean;
    }): Promise<{
        telegramLinked: boolean;
        telegramChatId: string | undefined;
        telegramUserId: string | undefined;
        telegramUsername: string | undefined;
        telegramLinkedAt: Date | undefined;
        telegramLastMessageAt: Date | undefined;
        telegramSubscribed: boolean;
        optInLoanReminders: boolean;
        optInInsuranceReminders: boolean;
    }>;
    handleWebhook(update: TelegramMessageUpdate, providedSecret?: string, providedHeaderSecret?: string): Promise<{
        ok: boolean;
        handled: boolean;
        action: string;
        customerId: string;
    } | {
        ok: boolean;
        handled: boolean;
        reason: string;
        action?: undefined;
    } | {
        ok: boolean;
        handled: boolean;
        action: string;
        reason?: undefined;
    }>;
    private linkChatId;
    private updateSubscriptionFromCommand;
    private updateExistingSubscriptionMetadata;
    private reply;
    private ensureMemberAccess;
    private ensureWebhookSecret;
    private generateLinkCode;
    private resolveLinkCodeEmailRecipient;
    private startMessage;
    private helpMessage;
    private toSubscriptionStatus;
}
export {};
