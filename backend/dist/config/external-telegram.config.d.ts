export declare const DEFAULT_TELEGRAM_ENV_PATH = "/Users/getnetbelay/Documents/tsedey_bank_app/backend/.env";
type ExternalTelegramSettings = {
    botToken: string;
    apiBase: string;
    forceTestChatId: string;
    sourcePath?: string;
};
export declare function getExternalTelegramSettings(): ExternalTelegramSettings | null;
export {};
