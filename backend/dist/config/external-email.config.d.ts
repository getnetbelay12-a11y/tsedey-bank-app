declare const DEFAULT_INSURANCE_BACKEND_ENV_PATH = "/Users/getnetbelay/Documents/Ethiopia insurance app/apps/backend/.env";
type ExternalEmailSettings = {
    provider: string;
    sender: string;
    smtpHost: string;
    smtpPort: number;
    smtpSecure: boolean;
    smtpUser: string;
    smtpPass: string;
    sourcePath?: string;
};
export declare function getExternalEmailSettings(): ExternalEmailSettings | null;
export { DEFAULT_INSURANCE_BACKEND_ENV_PATH };
