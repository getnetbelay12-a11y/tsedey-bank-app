import { AuthenticatedUser } from '../auth/interfaces';
import { CreateTelegramLinkCodeDto, UpdateTelegramPreferencesDto } from './dto';
import { TelegramSubscriptionService } from './telegram-subscription.service';
export declare class TelegramSubscriptionController {
    private readonly telegramSubscriptionService;
    constructor(telegramSubscriptionService: TelegramSubscriptionService);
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
    createLinkCode(currentUser: AuthenticatedUser, dto: CreateTelegramLinkCodeDto): Promise<{
        code: string;
        expiresAt: Date;
        emailedTo: string | null;
        instructions: string;
    }>;
    updatePreferences(currentUser: AuthenticatedUser, dto: UpdateTelegramPreferencesDto): Promise<{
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
    handleWebhook(payload: Record<string, unknown>, secretHeader?: string): Promise<{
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
    handleWebhookWithSecret(secret: string, payload: Record<string, unknown>, secretHeader?: string): Promise<{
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
}
