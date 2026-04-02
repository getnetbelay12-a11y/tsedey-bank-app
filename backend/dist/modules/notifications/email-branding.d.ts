export declare const TSEDEY_EMAIL_BRAND: {
    readonly colors: {
        readonly primary: "#2FA4A9";
        readonly primaryDark: "#237D81";
        readonly teal: "#2FA4A9";
        readonly gold: "#F2D21B";
        readonly pageBackground: "#F7FBFB";
        readonly cardBackground: "#FFFFFF";
        readonly softBackground: "#EEF8F8";
        readonly border: "#CFE2E2";
        readonly titleText: "#17343A";
        readonly bodyText: "#244148";
        readonly mutedText: "#61797F";
    };
    readonly logoCid: "tsedey-bank-logo";
};
export type EmailAttachmentAsset = {
    filename: string;
    content: Buffer;
    contentType: string;
    cid?: string;
};
export declare function loadTsedeyLogoAsset(repoRoot: string): EmailAttachmentAsset | null;
export declare function buildTsedeyLogoFallbackDataUrl(): string;
