"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var TemplateRendererService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.TemplateRendererService = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const path_1 = require("path");
const enums_1 = require("../../common/enums");
const notification_template_registry_1 = require("./notification-template.registry");
const email_branding_1 = require("./email-branding");
let TemplateRendererService = TemplateRendererService_1 = class TemplateRendererService {
    constructor() {
        this.logger = new common_1.Logger(TemplateRendererService_1.name);
        this.repoRoot = (0, path_1.join)(__dirname, '..', '..', '..', '..');
        this.templateDir = (0, path_1.join)(this.repoRoot, 'templates', 'notifications');
        this.layoutTemplate = (0, fs_1.readFileSync)((0, path_1.join)(this.templateDir, '_layout.html'), 'utf8');
        this.logoAsset = (0, email_branding_1.loadTsedeyLogoAsset)(this.repoRoot);
        this.colors = {
            pageBackground: email_branding_1.TSEDEY_EMAIL_BRAND.colors.pageBackground,
            cardBackground: email_branding_1.TSEDEY_EMAIL_BRAND.colors.cardBackground,
            softBackground: email_branding_1.TSEDEY_EMAIL_BRAND.colors.softBackground,
            border: email_branding_1.TSEDEY_EMAIL_BRAND.colors.border,
            primary: email_branding_1.TSEDEY_EMAIL_BRAND.colors.primary,
            primaryDark: email_branding_1.TSEDEY_EMAIL_BRAND.colors.primaryDark,
            teal: email_branding_1.TSEDEY_EMAIL_BRAND.colors.teal,
            gold: email_branding_1.TSEDEY_EMAIL_BRAND.colors.gold,
            title: email_branding_1.TSEDEY_EMAIL_BRAND.colors.titleText,
            body: email_branding_1.TSEDEY_EMAIL_BRAND.colors.bodyText,
            muted: email_branding_1.TSEDEY_EMAIL_BRAND.colors.mutedText,
        };
    }
    render(input) {
        const definition = (0, notification_template_registry_1.getNotificationTemplateDefinition)(input.templateType);
        if (!definition) {
            const fallbackBody = input.customMessageBody ?? 'Tsedey Bank reminder';
            return {
                subject: input.subject ?? 'Tsedey Bank Notification',
                emailHtml: this.wrapHtml(input.subject ?? 'Tsedey Bank Notification', `<p style="margin:0;font-size:16px;line-height:1.65;">${this.escapeHtml(fallbackBody)}</p>`, `<p style="margin:0;font-size:16px;line-height:1.65;">${this.escapeHtml(fallbackBody)}</p>`),
                emailText: fallbackBody,
                inAppTitle: input.subject ?? 'Tsedey Bank Notification',
                inAppMessage: fallbackBody,
                smsMessage: fallbackBody,
                telegramMessage: fallbackBody,
                logMessageBody: fallbackBody,
                emailAttachments: this.logoAsset ? [this.logoAsset] : undefined,
                emailLogoSrc: this.resolveEmailLogo().src,
                emailLogoStrategy: this.resolveEmailLogo().strategy,
            };
        }
        const data = this.buildTemplateData(definition, input.member);
        const englishContent = this.interpolate(this.readTemplate(definition.templateFile), data);
        const amharicContent = this.buildAmharicContent(definition, data);
        const subject = input.subject ?? definition.subject;
        const introMessage = input.customMessageBody?.trim();
        const emailHtml = this.wrapHtml(subject, introMessage ? this.prependInfoNote(introMessage, englishContent) : englishContent, introMessage
            ? this.prependInfoNote(this.buildAmharicIntroMessage(definition, data, introMessage), amharicContent)
            : amharicContent);
        const emailLogo = this.resolveEmailLogo();
        this.logger.log(`email logo strategy=${emailLogo.strategy} src=${emailLogo.src} attachment=${this.logoAsset ? 'present' : 'missing'} template=${definition.templateType}`);
        return {
            subject,
            emailHtml,
            emailText: this.buildEmailText(definition, data, introMessage),
            inAppTitle: definition.title,
            inAppMessage: this.buildInAppMessage(definition, data),
            smsMessage: this.buildSmsMessage(definition, data),
            telegramMessage: this.buildTelegramMessage(definition, data),
            logMessageBody: introMessage ?? this.buildInAppMessage(definition, data),
            emailAttachments: this.logoAsset ? [this.logoAsset] : undefined,
            emailLogoSrc: emailLogo.src,
            emailLogoStrategy: emailLogo.strategy,
        };
    }
    buildTemplateData(definition, member) {
        return {
            customerName: member.fullName,
            customerNameAmharic: this.resolveAmharicCustomerName(member),
            paymentAmount: '502,346.00',
            dueDate: this.formatDate(this.daysFromNow(5), 'en-US'),
            dueDateAmharic: this.formatDate(this.daysFromNow(5), 'am-ET'),
            lateInterest: '0.00',
            lateDays: '0',
            paymentDate: this.formatDate(this.daysFromNow(0), 'en-US'),
            paymentDateAmharic: this.formatDate(this.daysFromNow(0), 'am-ET'),
            provider: 'Amhara Insurance',
            providerAmharic: 'አማራ ኢንሹራንስ',
            policyNumber: `${member.customerId}-INS-001`,
            referenceNumber: member.customerId,
            renewalDate: this.formatDate(this.daysFromNow(7), 'en-US'),
            renewalDateAmharic: this.formatDate(this.daysFromNow(7), 'am-ET'),
            daysRemaining: definition.category === enums_1.NotificationCategory.INSURANCE ? '7' : '5',
        };
    }
    buildAmharicContent(definition, data) {
        switch (definition.templateType) {
            case enums_1.NotificationTemplateType.INSURANCE_RENEWAL_REMINDER:
                return `
          <section>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.8;color:${this.colors.body};">ክቡር/ክብርት ${this.escapeHtml(data.customerNameAmharic)},</p>
            <p style="margin:0 0 18px;font-size:16px;line-height:1.8;color:${this.colors.body};">የኢንሹራንስ ፖሊሲዎ የማደስ ጊዜ በ<strong>${this.escapeHtml(data.daysRemaining)}</strong> ቀናት ውስጥ ይደርሳል።</p>
            <div style="margin:0 0 20px;padding:18px;border:1px solid ${this.colors.border};border-radius:18px;background:${this.colors.softBackground};">
              <div style="margin-bottom:12px;font-size:12px;letter-spacing:0.08em;color:${this.colors.muted};font-weight:800;">የኢንሹራንስ እድሳት ማስታወሻ</div>
              <div style="margin-bottom:10px;font-size:15px;color:${this.colors.body};"><strong>አቅራቢ:</strong> ${this.escapeHtml(data.providerAmharic)}</div>
              <div style="margin-bottom:10px;font-size:15px;color:${this.colors.body};"><strong>ፖሊሲ ቁጥር:</strong> ${this.escapeHtml(data.policyNumber)}</div>
              <div style="font-size:15px;color:${this.colors.body};"><strong>የማደስ ቀን:</strong> ${this.escapeHtml(data.renewalDateAmharic)}</div>
            </div>
            <p style="margin:0 0 12px;font-size:15px;line-height:1.8;color:${this.colors.body};">ከአንድ በላይ ፖሊሲ ካሉዎት ሲልኩ <strong>ፖሊሲ:${this.escapeHtml(data.policyNumber)}</strong> ብለው በርዕስ ወይም በመግለጫ ውስጥ ያስገቡ።</p>
            <p style="margin:0 0 20px;font-size:15px;line-height:1.8;color:${this.colors.body};">እባክዎ የማደስ ሰነድዎን ፎቶ/PDF በቴሌግራም ይላኩ ወይም በአባሪ ፋይል ለዚህ ኢሜይል ይመልሱ።</p>
            <p style="margin:0;font-size:15px;line-height:1.8;color:${this.colors.body};">እናመሰግናለን፣<br />የኢንሹራንስ አገልግሎት ቡድን<br />ፀደይ ባንክ</p>
          </section>
        `;
            case enums_1.NotificationTemplateType.PAYMENT_CONFIRMATION:
                return `
          <section>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.8;color:${this.colors.body};">ክቡር/ክብርት ${this.escapeHtml(data.customerNameAmharic)},</p>
            <p style="margin:0 0 18px;font-size:16px;line-height:1.8;color:${this.colors.body};">ክፍያዎ በተሳካ ሁኔታ ተቀብሏል።</p>
            <div style="margin:0 0 20px;padding:18px;border:1px solid ${this.colors.border};border-radius:18px;background:${this.colors.softBackground};">
              <div style="margin-bottom:12px;font-size:12px;letter-spacing:0.08em;color:${this.colors.muted};font-weight:800;">የክፍያ ማረጋገጫ</div>
              <div style="margin-bottom:10px;font-size:15px;color:${this.colors.body};"><strong>የዘገየ ክፍያ ወለድ (${this.escapeHtml(data.lateDays)} ቀናት):</strong> ብር ${this.escapeHtml(data.lateInterest)}</div>
              <div style="margin-bottom:10px;font-size:15px;color:${this.colors.body};"><strong>የክፍያ መጠን:</strong> ብር ${this.escapeHtml(data.paymentAmount)}</div>
              <div style="font-size:15px;color:${this.colors.body};"><strong>የክፍያ ቀን:</strong> ${this.escapeHtml(data.paymentDateAmharic)}</div>
            </div>
            <p style="margin:0;font-size:15px;line-height:1.8;color:${this.colors.body};">እናመሰግናለን፣<br />የብድር አገልግሎት ዳይሬክቶሬት<br />ፀደይ ባንክ</p>
          </section>
        `;
            case enums_1.NotificationTemplateType.LOAN_DUE_SOON:
            case enums_1.NotificationTemplateType.LOAN_PAYMENT_REMINDER:
            default:
                return `
          <section>
            <p style="margin:0 0 16px;font-size:16px;line-height:1.8;color:${this.colors.body};">ሰላም ${this.escapeHtml(data.customerNameAmharic)},</p>
            <p style="margin:0 0 18px;font-size:16px;line-height:1.8;color:${this.colors.body};">የብድር ክፍያዎ ቀን ቀርቧል። እባክዎ ከታች ያለውን የክፍያ መረጃ ይመልከቱ።</p>
            <div style="margin:0 0 20px;padding:18px;border:1px solid ${this.colors.border};border-radius:18px;background:${this.colors.softBackground};">
              <div style="margin-bottom:12px;font-size:12px;letter-spacing:0.08em;color:${this.colors.muted};font-weight:800;">የብድር ክፍያ ማስታወሻ</div>
              <div style="margin-bottom:10px;font-size:15px;color:${this.colors.body};"><strong>የክፍያ መጠን:</strong> ብር ${this.escapeHtml(data.paymentAmount)}</div>
              <div style="margin-bottom:10px;font-size:15px;color:${this.colors.body};"><strong>የመጨረሻ ቀን:</strong> ${this.escapeHtml(data.dueDateAmharic)}</div>
              <div style="font-size:15px;color:${this.colors.body};"><strong>ማጣቀሻ ቁጥር:</strong> ${this.escapeHtml(data.referenceNumber)}</div>
            </div>
            <p style="margin:0;font-size:15px;line-height:1.8;color:${this.colors.body};">እናመሰግናለን፣<br />የብድር አገልግሎት ዳይሬክቶሬት<br />ፀደይ ባንክ</p>
          </section>
        `;
        }
    }
    buildInAppMessage(definition, data) {
        switch (definition.templateType) {
            case enums_1.NotificationTemplateType.INSURANCE_RENEWAL_REMINDER:
                return `Your insurance policy ${data.policyNumber} expires in ${data.daysRemaining} days.`;
            case enums_1.NotificationTemplateType.PAYMENT_CONFIRMATION:
                return `We received your ETB ${data.paymentAmount} payment on ${data.paymentDate}.`;
            case enums_1.NotificationTemplateType.LOAN_DUE_SOON:
            case enums_1.NotificationTemplateType.LOAN_PAYMENT_REMINDER:
            default:
                return `Your loan payment of ETB ${data.paymentAmount} is due on ${data.dueDate}.`;
        }
    }
    buildSmsMessage(definition, data) {
        switch (definition.templateType) {
            case enums_1.NotificationTemplateType.INSURANCE_RENEWAL_REMINDER:
                return `Tsedey Bank: Your insurance policy ${data.policyNumber} is due for renewal on ${data.renewalDate}.`;
            case enums_1.NotificationTemplateType.PAYMENT_CONFIRMATION:
                return `Tsedey Bank: We received your ETB ${data.paymentAmount} payment on ${data.paymentDate}.`;
            case enums_1.NotificationTemplateType.LOAN_DUE_SOON:
            case enums_1.NotificationTemplateType.LOAN_PAYMENT_REMINDER:
            default:
                return `Tsedey Bank: Your loan payment of ETB ${data.paymentAmount} is due on ${data.dueDate}.`;
        }
    }
    buildTelegramMessage(definition, data) {
        switch (definition.templateType) {
            case enums_1.NotificationTemplateType.INSURANCE_RENEWAL_REMINDER:
                return [
                    'Tsedey Bank',
                    '',
                    'Insurance Renewal Reminder',
                    '',
                    `Dear ${data.customerName},`,
                    'Your insurance policy is approaching renewal.',
                    '',
                    `Provider: ${data.provider}`,
                    `Policy Number: ${data.policyNumber}`,
                    `Renewal Due Date: ${data.renewalDate}`,
                    '',
                    'Please complete renewal before the deadline.',
                    '',
                    'ፀደይ ባንክ',
                    '',
                    'የኢንሹራንስ እድሳት ማስታወሻ',
                    '',
                    `ክቡር/ክብርት ${data.customerNameAmharic},`,
                    'የኢንሹራንስ ፖሊሲዎ የማደስ ጊዜ ቀርቧል።',
                    '',
                    `አቅራቢ: ${data.providerAmharic}`,
                    `ፖሊሲ ቁጥር: ${data.policyNumber}`,
                    `የማደስ ቀን: ${data.renewalDateAmharic}`,
                    '',
                    'እባክዎ ከቀነ ገደቡ በፊት እድሳቱን ያጠናቅቁ።',
                ].join('\n');
            case enums_1.NotificationTemplateType.PAYMENT_CONFIRMATION:
                return [
                    'Tsedey Bank',
                    '',
                    'Payment Confirmation',
                    '',
                    `Dear ${data.customerName},`,
                    `Payment Amount: ETB ${data.paymentAmount}`,
                    `Payment Date: ${data.paymentDate}`,
                    '',
                    'Thank you for banking with Tsedey Bank.',
                    '',
                    'ፀደይ ባንክ',
                    '',
                    'የክፍያ ማረጋገጫ',
                    '',
                    `ክቡር/ክብርት ${data.customerNameAmharic},`,
                    `የክፍያ መጠን: ብር ${data.paymentAmount}`,
                    `የክፍያ ቀን: ${data.paymentDateAmharic}`,
                    '',
                    'ከፀደይ ባንክ ጋር ስለሚሰሩ እናመሰግናለን።',
                ].join('\n');
            case enums_1.NotificationTemplateType.LOAN_DUE_SOON:
            case enums_1.NotificationTemplateType.LOAN_PAYMENT_REMINDER:
            default:
                return [
                    'Tsedey Bank',
                    '',
                    'Loan Payment Reminder',
                    '',
                    `Dear ${data.customerName},`,
                    'Your loan payment is due soon.',
                    '',
                    `Amount: ETB ${data.paymentAmount}`,
                    `Due Date: ${data.dueDate}`,
                    `Reference: ${data.referenceNumber}`,
                    '',
                    'Please make payment before the due date.',
                    '',
                    'ፀደይ ባንክ',
                    '',
                    'የብድር ክፍያ ማስታወሻ',
                    '',
                    `ክቡር/ክብርት ${data.customerNameAmharic},`,
                    'የብድር ክፍያዎ ቀን ቀርቧል።',
                    '',
                    `የክፍያ መጠን: ብር ${data.paymentAmount}`,
                    `የመጨረሻ ቀን: ${data.dueDateAmharic}`,
                    `ማጣቀሻ ቁጥር: ${data.referenceNumber}`,
                    '',
                    'እባክዎ ከመጨረሻ ቀኑ በፊት ክፍያውን ያጠናቅቁ።',
                ].join('\n');
        }
    }
    buildEmailText(definition, data, introMessage) {
        const lines = [definition.subject];
        if (introMessage) {
            lines.push('', introMessage);
        }
        switch (definition.templateType) {
            case enums_1.NotificationTemplateType.INSURANCE_RENEWAL_REMINDER:
                lines.push('', `Dear ${data.customerName},`, `Your insurance policy renewal is due in ${data.daysRemaining} days.`, `Provider: ${data.provider}`, `Policy Number: ${data.policyNumber}`, `Renewal Due Date: ${data.renewalDate}`);
                break;
            case enums_1.NotificationTemplateType.PAYMENT_CONFIRMATION:
                lines.push('', `Dear ${data.customerName},`, 'We have successfully received your payment.', `Late Payment Interest (${data.lateDays} days overdue): ETB ${data.lateInterest}`, `Payment Amount: ETB ${data.paymentAmount}`, `Payment Date: ${data.paymentDate}`);
                break;
            default:
                lines.push('', `Hello ${data.customerName},`, 'Your loan payment details are below:', `Payment Amount: ETB ${data.paymentAmount}`, `Due Date: ${data.dueDate}`);
        }
        return lines.join('\n');
    }
    prependInfoNote(note, content) {
        return `<div style="margin:0 0 18px;padding:14px 16px;border-radius:14px;background:${this.colors.softBackground};border:1px solid ${this.colors.border};color:${this.colors.body};font-size:15px;line-height:1.65;">${this.escapeHtml(note)}</div>${content}`;
    }
    wrapHtml(title, englishContent, amharicContent) {
        const emailLogo = this.resolveEmailLogo();
        return this.interpolate(this.layoutTemplate, {
            title,
            logoUrl: emailLogo.src,
            englishContent,
            amharicContent,
        }, ['englishContent', 'amharicContent']);
    }
    buildAmharicIntroMessage(definition, data, fallbackNote) {
        switch (definition.templateType) {
            case enums_1.NotificationTemplateType.INSURANCE_RENEWAL_REMINDER:
                return `የኢንሹራንስ ፖሊሲዎ የማደስ ጊዜ ቀርቧል። ከታች ያለውን የፖሊሲ መረጃ ይመልከቱ እና እድሳቱን በወቅቱ ያጠናቅቁ።`;
            case enums_1.NotificationTemplateType.PAYMENT_CONFIRMATION:
                return `የ${data.paymentAmount} ብር ክፍያዎ በ${data.paymentDateAmharic} በተሳካ ሁኔታ ተቀብሏል።`;
            case enums_1.NotificationTemplateType.LOAN_DUE_SOON:
            case enums_1.NotificationTemplateType.LOAN_PAYMENT_REMINDER:
                return `የብድር ክፍያዎ ቀን ቀርቧል። እባክዎ የሚከፈለውን መጠን እና የመጨረሻ ቀኑን ይመልከቱ እና ክፍያውን በወቅቱ ያጠናቅቁ።`;
            default:
                return `ማስታወሻ: ${fallbackNote}`;
        }
    }
    readTemplate(fileName) {
        return (0, fs_1.readFileSync)((0, path_1.join)(this.templateDir, fileName), 'utf8');
    }
    interpolate(template, data, rawKeys = []) {
        return template.replace(/{{\s*([\w]+)\s*}}/g, (_match, key) => data[key] !== undefined
            ? rawKeys.includes(key)
                ? data[key]
                : this.escapeHtml(data[key])
            : '');
    }
    escapeHtml(value) {
        return value
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
    formatDate(date, locale = 'en-US') {
        return new Intl.DateTimeFormat(locale, {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
        }).format(date);
    }
    daysFromNow(days) {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return date;
    }
    resolveEmailLogo() {
        if (this.logoAsset?.cid) {
            return {
                strategy: 'cid',
                src: `cid:${this.logoAsset.cid}`,
            };
        }
        return {
            strategy: 'fallback_data_url',
            src: (0, email_branding_1.buildTsedeyLogoFallbackDataUrl)(),
        };
    }
    resolveAmharicCustomerName(member) {
        const knownFullNameMap = {
            'Selamawit Molla': 'ሰላማዊት ሞላ',
            'Abebe Kebede': 'አበበ ከበደ',
            'Meseret Alemu': 'መሰረት አለሙ',
            'Mekdes Ali': 'መቅደስ አሊ',
            'Getnet Belay': 'ጌትነት በላይ',
            'Rahel Tesfaye': 'ራሄል ተስፋዬ',
            'Tigist Hailu': 'ትግስት ሃይሉ',
        };
        const normalizedFullName = member.fullName.trim();
        if (knownFullNameMap[normalizedFullName]) {
            return knownFullNameMap[normalizedFullName];
        }
        const knownPartMap = {
            Selamawit: 'ሰላማዊት',
            Molla: 'ሞላ',
            Abebe: 'አበበ',
            Kebede: 'ከበደ',
            Meseret: 'መሰረት',
            Alemu: 'አለሙ',
            Mekdes: 'መቅደስ',
            Ali: 'አሊ',
            Getnet: 'ጌትነት',
            Belay: 'በላይ',
            Rahel: 'ራሄል',
            Tesfaye: 'ተስፋዬ',
            Tigist: 'ትግስት',
            Hailu: 'ሃይሉ',
        };
        const translatedParts = normalizedFullName
            .split(/\s+/)
            .map((part) => knownPartMap[part] ?? part);
        return translatedParts.join(' ');
    }
};
exports.TemplateRendererService = TemplateRendererService;
exports.TemplateRendererService = TemplateRendererService = TemplateRendererService_1 = __decorate([
    (0, common_1.Injectable)()
], TemplateRendererService);
//# sourceMappingURL=template-renderer.service.js.map