import { HydratedDocument, Types } from 'mongoose';
export type TelegramLinkCodeDocument = HydratedDocument<TelegramLinkCode>;
export declare class TelegramLinkCode {
    memberId: Types.ObjectId;
    customerId: string;
    code: string;
    expiresAt: Date;
    usedAt?: Date;
    usedByChatId?: string;
}
export declare const TelegramLinkCodeSchema: import("mongoose").Schema<TelegramLinkCode, import("mongoose").Model<TelegramLinkCode, any, any, any, import("mongoose").Document<unknown, any, TelegramLinkCode, any, {}> & TelegramLinkCode & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, TelegramLinkCode, import("mongoose").Document<unknown, {}, import("mongoose").FlatRecord<TelegramLinkCode>, {}, import("mongoose").DefaultSchemaOptions> & import("mongoose").FlatRecord<TelegramLinkCode> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
