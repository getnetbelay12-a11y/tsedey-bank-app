import { useEffect, useMemo, useState } from 'react';

import { useAppClient } from '../../app/AppContext';
import type {
  CreateManagerNotificationCampaignPayload,
  InsuranceAlertItem,
  NotificationCampaignItem,
  NotificationLogItem,
  NotificationTemplateItem,
} from '../../core/api/contracts';
import { getManagerConsoleKind, type AdminSession } from '../../core/session';
import { Panel } from '../../shared/components/Panel';
import { SimpleTable } from '../../shared/components/SimpleTable';

import { TSEDEY_LOGO_DATA_URL } from './tsedeyLogoData';

type ManagerNotificationCenterPageProps = {
  session: AdminSession;
};

const allChannels = ['email', 'sms', 'telegram', 'in_app'] as const;
const localDemoRecipient = 'write2get@gmail.com';
const defaultTemplateTypeByCategory = {
  loan: 'loan_due_soon',
  insurance: 'insurance_renewal_reminder',
} as const;

export function ManagerNotificationCenterPage({
  session,
}: ManagerNotificationCenterPageProps) {
  const { notificationApi } = useAppClient();
  const [templates, setTemplates] = useState<NotificationTemplateItem[]>([]);
  const [campaigns, setCampaigns] = useState<NotificationCampaignItem[]>([]);
  const [logs, setLogs] = useState<NotificationLogItem[]>([]);
  const [alerts, setAlerts] = useState<InsuranceAlertItem[]>([]);
  const [category, setCategory] = useState<'loan' | 'insurance'>('loan');
  const [templateType, setTemplateType] = useState('');
  const [subject, setSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<string[]>(['email']);
  const [targetType, setTargetType] = useState<
    'single_customer' | 'selected_customers' | 'filtered_customers'
  >('filtered_customers');
  const [targetIds, setTargetIds] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [latestSummary, setLatestSummary] = useState<NotificationCampaignItem['deliverySummary'] | null>(null);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    let cancelled = false;

    void Promise.all([
      notificationApi.getTemplates(),
      notificationApi.getCampaigns(),
      notificationApi.getLogs(),
      notificationApi.getInsuranceAlerts(),
    ]).then(([templatesResult, campaignsResult, logsResult, alertsResult]) => {
      if (cancelled) {
        return;
      }

      setTemplates(templatesResult);
      setCampaigns(campaignsResult);
      setLogs(logsResult);
      setAlerts(alertsResult);

      const initialTemplate = templatesResult.find((item) => item.category === 'loan');
      if (initialTemplate) {
        setTemplateType(initialTemplate.templateType);
        setSubject(initialTemplate.subject ?? initialTemplate.title);
        setMessageBody(initialTemplate.messageBody);
        setSelectedChannels(initialTemplate.channelDefaults);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [notificationApi]);

  const filteredTemplates = useMemo(
    () => templates.filter((item) => item.category === category),
    [category, templates],
  );
  const selectedTemplate = useMemo(
    () => filteredTemplates.find((item) => item.templateType === templateType) ?? null,
    [filteredTemplates, templateType],
  );
  const previewModel = useMemo(
    () => buildReminderPreview(category, subject, messageBody),
    [category, subject, messageBody],
  );
  const previewHeading =
    category === 'loan' ? 'Loan Reminder Preview' : 'Insurance Renewal Preview';
  const previewCaption =
    category === 'loan'
      ? 'Tsedey Bank loan reminder preview for linked customer channels.'
      : 'Tsedey Bank insurance renewal reminder preview for linked customer channels.';
  const telegramPreview = useMemo(
    () => buildTelegramPreview(category),
    [category],
  );

  useEffect(() => {
    const nextTemplate = filteredTemplates[0];
    if (!nextTemplate) {
      return;
    }

    setTemplateType(nextTemplate.templateType);
    setSubject(nextTemplate.subject ?? nextTemplate.title);
    setMessageBody(nextTemplate.messageBody);
    setSelectedChannels(nextTemplate.channelDefaults);
  }, [category, filteredTemplates]);

  const scopeLabel = useMemo(() => {
    const consoleKind = getManagerConsoleKind(session.role);

    if (consoleKind === 'branch') {
      return `Restricted to ${session.branchName}`;
    }

    if (consoleKind === 'district') {
      return `Restricted to ${session.branchName}`;
    }

    return 'Institution-wide reminder scope';
  }, [session]);

  async function handleSend() {
    const resolvedTemplateType =
      templateType || defaultTemplateTypeByCategory[category];

    const normalizedChannels =
      selectedChannels.length === 0 ? ['email'] : selectedChannels;

    const payload: CreateManagerNotificationCampaignPayload = {
      category,
      templateType: resolvedTemplateType,
      channels:
        normalizedChannels as CreateManagerNotificationCampaignPayload['channels'],
      targetType,
      targetIds:
        targetType === 'filtered_customers'
          ? undefined
          : targetIds
              .split(',')
              .map((value) => value.trim())
              .filter(Boolean),
      filters: targetType === 'filtered_customers' ? buildFilters(session) : undefined,
      messageSubject: subject,
      messageBody,
      demoRecipientEmail: localDemoRecipient,
    };

    try {
      setIsSending(true);
      setFormError('');
      setTemplateType(resolvedTemplateType);
      setSelectedChannels(normalizedChannels);
      const campaign = await notificationApi.createCampaign(payload);
      const sentCampaign = await notificationApi.sendCampaign(campaign.id);
      setLatestSummary(sentCampaign.deliverySummary ?? null);
      setFormSuccess(formatCampaignSuccess(sentCampaign));

      try {
        const [campaignsResult, logsResult] = await Promise.all([
          notificationApi.getCampaigns(),
          notificationApi.getLogs(sentCampaign.id),
        ]);

        setCampaigns(campaignsResult);
        setLogs(logsResult);
      } catch (refreshError) {
        console.warn('Reminder sent but campaign refresh failed.', refreshError);
      }
    } catch (error) {
      setLatestSummary(null);
      setFormSuccess('');
      setFormError(
        error instanceof Error
          ? error.message
          : 'Failed to send the reminder campaign.',
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="page-stack">
      <section className="hero hero-head-office">
        <div>
          <p className="eyebrow">Notification Center</p>
          <h2>Loan and insurance reminders with manager-controlled delivery</h2>
          <p className="muted">
            Category-driven reminder campaigns with Email, SMS, Telegram, and in-app
            tracking. Telegram reminders are sent only to customers who have connected
            the Tsedey Bank Telegram bot.
          </p>
        </div>
        <div className="hero-badges">
          <span className="badge badge-info">{scopeLabel}</span>
          <span className="badge">Auto-reminder rules ready for later</span>
        </div>
      </section>

      <div className="two-column-grid">
        <Panel
          title="Create Reminder Campaign"
          description="Choose category, template, channels, target scope, preview, and send."
        >
          <div className="form-grid">
            <label className="field-stack">
              <span>Category</span>
              <select value={category} onChange={(event) => setCategory(event.target.value as 'loan' | 'insurance')}>
                <option value="loan">Loan</option>
                <option value="insurance">Insurance</option>
              </select>
            </label>

            <label className="field-stack">
              <span>Template</span>
              <select
                value={templateType}
                onChange={(event) => {
                  const selected = filteredTemplates.find(
                    (item) => item.templateType === event.target.value,
                  );
                  setTemplateType(event.target.value);
                  if (selected) {
                    setSubject(selected.subject ?? selected.title);
                    setMessageBody(selected.messageBody);
                    setSelectedChannels(selected.channelDefaults);
                  }
                }}
              >
                {filteredTemplates.map((item) => (
                  <option key={item.id} value={item.templateType}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-stack">
              <span>Target Type</span>
              <select
                value={targetType}
                onChange={(event) =>
                  setTargetType(
                    event.target.value as
                      | 'single_customer'
                      | 'selected_customers'
                      | 'filtered_customers',
                  )
                }
              >
                <option value="single_customer">Single customer</option>
                <option value="selected_customers">Selected customers</option>
                <option value="filtered_customers">Filtered customers</option>
              </select>
            </label>

            <label className="field-stack">
              <span>Target IDs</span>
              <input
                placeholder="TSEDEY-100001, TSEDEY-100003"
                value={targetIds}
                onChange={(event) => setTargetIds(event.target.value)}
              />
            </label>
          </div>

          <div className="channel-row">
            {allChannels.map((channel) => (
              <button
                key={channel}
                className={
                  selectedChannels.includes(channel)
                    ? 'channel-chip active'
                    : 'channel-chip'
                }
                onClick={() =>
                  setSelectedChannels((current) =>
                    current.includes(channel)
                      ? current.filter((item) => item !== channel)
                      : [...current, channel],
                  )
                }
                type="button"
              >
                {formatLabel(channel)}
              </button>
            ))}
          </div>

          <div className="muted">
            <p>
              Local email testing uses <strong>{localDemoRecipient}</strong> as the
              sample reminder recipient whenever Email is selected.
            </p>
            <p>
              Telegram reminders are sent only to customers who have connected the
              Tsedey Bank Telegram bot. Customers without Telegram linkage are skipped
              for Telegram delivery.
            </p>
          </div>

          <div className="form-grid">
            <label className="field-stack field-span">
              <span>Subject</span>
              <input value={subject} onChange={(event) => setSubject(event.target.value)} />
            </label>

            <label className="field-stack field-span">
              <span>Intro / Body Note</span>
              <textarea
                rows={5}
                value={messageBody}
                onChange={(event) => setMessageBody(event.target.value)}
              />
            </label>
          </div>

          <div className="support-detail-panel">
            <div>
              <strong>{previewHeading}</strong>
              <p className="muted" style={{ marginTop: 8 }}>
                {previewCaption}
              </p>
            </div>
            <div className="support-detail-meta">
              <button
                type="button"
                className={category === 'loan' ? 'channel-chip active' : 'channel-chip'}
                onClick={() => setCategory('loan')}
              >
                Loan Preview
              </button>
              <button
                type="button"
                className={category === 'insurance' ? 'channel-chip active' : 'channel-chip'}
                onClick={() => setCategory('insurance')}
              >
                Insurance Preview
              </button>
              <span className="badge badge-info">
                {selectedTemplate ? selectedTemplate.title : 'Select template'}
              </span>
              <span className="badge">Email test recipient: {localDemoRecipient}</span>
            </div>
            <ReminderEmailPreview model={previewModel} />
            {selectedChannels.includes('telegram') ? (
              <div style={{ marginTop: 18 }}>
                <TelegramReminderPreview message={telegramPreview} />
              </div>
            ) : null}
          </div>

          {formError ? <p className="muted" style={{ color: '#b42318' }}>{formError}</p> : null}
          {formSuccess ? <p className="muted" style={{ color: '#027a48' }}>{formSuccess}</p> : null}
          {latestSummary ? <CampaignDeliverySummary summary={latestSummary} /> : null}

          <div className="action-row">
            <span className={`pill-badge ${category === 'loan' ? 'loan' : 'insurance'}`}>
              {formatLabel(category)}
            </span>
            <button
              onClick={() => void handleSend()}
              type="button"
              disabled={isSending}
            >
              {isSending ? 'Sending Reminder...' : 'Send Reminder'}
            </button>
          </div>
        </Panel>

        <Panel
          title="Insurance Alerts"
          description="Expiring, expired, and missing loan-linked insurance coverage."
        >
          <SimpleTable
            headers={['Customer', 'Alert', 'Policy', 'Action']}
            rows={
              alerts.length > 0
                ? alerts.map((item) => [
                    `${item.memberName} (${item.customerId})`,
                    formatLabel(item.alertType),
                    item.policyNumber ?? 'No linked policy',
                    item.requiresManagerAction ? 'Review now' : 'Tracked',
                  ])
                : [['Loading', '...', '...', '...']]
            }
          />
        </Panel>
      </div>

      <div className="two-column-grid">
        <Panel
          title="Campaigns"
          description="Manual reminder campaigns with current send state."
        >
          <SimpleTable
            headers={['Category', 'Template', 'Channels', 'Status']}
            rows={
              campaigns.length > 0
                ? campaigns.map((item) => [
                    formatLabel(item.category),
                    formatLabel(item.templateType),
                    item.channels.map(formatLabel).join(', '),
                    formatLabel(item.status),
                  ])
                : [['Loading', '...', '...', '...']]
            }
          />
        </Panel>

        <Panel
          title="Delivery Logs"
          description="Per-recipient delivery result tracking across channels."
        >
          <SimpleTable
            headers={['Channel', 'Recipient', 'Status', 'Error']}
            rows={
              logs.length > 0
                ? logs.map((item) => [
                    formatLabel(item.channel),
                    item.recipient,
                    formatLabel(item.status),
                    item.errorMessage ?? 'None',
                  ])
                : [['Loading', '...', '...', '...']]
            }
          />
        </Panel>
      </div>
    </div>
  );
}

function CampaignDeliverySummary({ summary }: { summary: NonNullable<NotificationCampaignItem['deliverySummary']> }) {
  return (
    <div
      style={{
        marginTop: 14,
        border: '1px solid #d7e2e5',
        borderRadius: 18,
        background: '#eef4f5',
        padding: 16,
      }}
    >
      <div style={{ fontWeight: 700, color: '#103244', marginBottom: 8 }}>Campaign Results</div>
      <div className="muted" style={{ marginBottom: 12 }}>
        Targets: {summary.totalTargets} | Channels: {summary.totalChannels} | Attempts: {summary.totalAttempts}
      </div>
      <div style={{ display: 'grid', gap: 10 }}>
        {Object.entries(summary.channels).map(([channel, stats]) => (
          <div key={channel} style={{ color: '#243844' }}>
            <strong>{formatLabel(channel)}:</strong> {stats.sent} sent, {stats.delivered} delivered, {stats.skipped} skipped, {stats.failed} failed
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
        {summary.perRecipientResults.map((recipient) => (
          <div key={recipient.memberId} style={{ borderTop: '1px solid #d7e2e5', paddingTop: 10 }}>
            <div style={{ fontWeight: 700, color: '#103244' }}>{recipient.customerId}</div>
            <div className="muted" style={{ marginTop: 4 }}>
              {Object.entries(recipient.channels).map(([channel, result]) => `${formatLabel(channel)}: ${result.status}${result.errorMessage ? ` (${result.errorMessage})` : ''}`).join(' | ')}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function buildFilters(session: AdminSession) {
  return {};
}

function formatLabel(value: string) {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

type ReminderPreviewModel = {
  title: string;
  subject: string;
  intro: string;
  englishLabel: string;
  amharicIntro: string;
  details: Array<{ label: string; value: string }>;
  amharicDetails: Array<{ label: string; value: string }>;
  englishFooter: string;
  amharicFooter: string;
};

function formatCampaignSuccess(campaign: NotificationCampaignItem) {
  const summary = campaign.deliverySummary;
  if (!summary) {
    return `Reminder sent successfully. Campaign status: ${campaign.status}.`;
  }

  const totalFailed = Object.values(summary.channels).reduce(
    (sum, stats) => sum + stats.failed,
    0,
  );
  const totalSkipped = Object.values(summary.channels).reduce(
    (sum, stats) => sum + stats.skipped,
    0,
  );

  const channelLines = Object.entries(summary.channels).map(([channel, stats]) => {
    const parts = [];
    if (stats.sent) parts.push(`${stats.sent} sent`);
    if (stats.delivered) parts.push(`${stats.delivered} delivered`);
    if (stats.skipped) parts.push(`${stats.skipped} skipped`);
    if (stats.failed) parts.push(`${stats.failed} failed`);
    return `${formatLabel(channel)}: ${parts.join(', ') || 'no activity'}`;
  });

  const outcomeLabel =
    totalFailed > 0
      ? 'completed with partial delivery'
      : totalSkipped > 0
        ? 'completed with channel skips'
        : 'completed successfully';

  return `Reminder campaign ${outcomeLabel}. Targets: ${summary.totalTargets}. ${channelLines.join(' | ')}`;
}

function buildTelegramPreview(category: 'loan' | 'insurance') {
  if (category === 'insurance') {
    return [
      'Tsedey Bank',
      '',
      'Insurance Renewal Reminder',
      '',
      'Dear Abebe Kebede,',
      'Your insurance policy is approaching renewal.',
      '',
      'Provider: Amhara Insurance',
      'Policy Number: TSEDEY-100001-INS-001',
      'Renewal Due Date: March 19, 2026',
      '',
      'Please complete the renewal before the deadline.',
    ].join('\n');
  }

  return [
    'Tsedey Bank',
    '',
    'Loan Payment Reminder',
    '',
    'Dear Abebe Kebede,',
    'Your loan payment is due soon.',
    '',
    'Amount: ETB 502,346.00',
    'Due Date: March 17, 2026',
    'Reference: TSEDEY-100001',
    '',
    'Please make your payment before the due date.',
  ].join('\n');
}

function buildReminderPreview(
  category: 'loan' | 'insurance',
  subject: string,
  intro: string,
): ReminderPreviewModel {
  if (category === 'insurance') {
    return {
      title: 'Insurance Renewal Reminder',
      subject: subject || 'Insurance Renewal Reminder',
      intro:
        intro ||
        'Your insurance policy is approaching its renewal date. Please review the policy details below and submit the required renewal documents before the deadline.',
      englishLabel: 'Insurance Renewal Reminder',
      amharicIntro:
        'የኢንሹራንስ ፖሊሲዎ የማደስ ጊዜ ቀርቧል። ከታች ያለውን መረጃ ይመልከቱ እና ሰነዶቹን በወቅቱ ያቅርቡ።',
      details: [
        { label: 'Customer', value: 'Abebe Kebede' },
        { label: 'Provider', value: 'Amhara Insurance' },
        { label: 'Policy Number', value: 'TSEDEY-100001-INS-001' },
        { label: 'Renewal Due Date', value: 'March 19, 2026' },
      ],
      amharicDetails: [
        { label: 'ደንበኛ', value: 'Abebe Kebede' },
        { label: 'አቅራቢ', value: 'Amhara Insurance' },
        { label: 'ፖሊሲ ቁጥር', value: 'TSEDEY-100001-INS-001' },
        { label: 'የማደስ ቀን', value: 'March 19, 2026' },
      ],
      englishFooter: 'Thank you, Insurance Service Department, Tsedey Bank.',
      amharicFooter: 'እናመሰግናለን፣ የኢንሹራንስ አገልግሎት ቡድን፣ ፀደይ ባንክ።',
    };
  }

  return {
    title: 'Loan Due Soon Reminder',
    subject: subject || 'Your Loan Payment Reminder',
    intro:
      intro ||
      'This is a reminder that your loan installment is due soon. Please review the payment details below and arrange settlement before the due date.',
    englishLabel: 'Loan Due Soon Reminder',
    amharicIntro:
      'የብድር ክፍያዎ ቀን ቀርቧል። እባክዎ ከታች ያለውን የክፍያ መረጃ ይመልከቱ እና ክፍያውን በወቅቱ ያጠናቅቁ።',
    details: [
      { label: 'Customer', value: 'Abebe Kebede' },
      { label: 'Payment Amount', value: 'ETB 502,346.00' },
      { label: 'Due Date', value: 'March 17, 2026' },
    ],
    amharicDetails: [
      { label: 'ደንበኛ', value: 'Abebe Kebede' },
      { label: 'የክፍያ መጠን', value: 'ETB 502,346.00' },
      { label: 'የመጨረሻ ቀን', value: 'March 17, 2026' },
    ],
    englishFooter: 'Thank you, Loan Service Department, Tsedey Bank.',
    amharicFooter: 'እናመሰግናለን፣ የብድር አገልግሎት ዳይሬክቶሬት፣ ፀደይ ባንክ።',
  };
}

function TelegramReminderPreview({ message }: { message: string }) {
  return (
    <div
      style={{
        border: '1px solid #d7e2e5',
        borderRadius: 20,
        background: '#eef4f5',
        padding: 18,
      }}
    >
      <div
        style={{
          fontSize: 12,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#667985',
          fontWeight: 800,
          marginBottom: 10,
        }}
      >
        Telegram Preview
      </div>
      <div className="muted" style={{ marginBottom: 10 }}>
        Telegram reminders are delivered only to customers who have connected the Tsedey Bank Telegram bot.
      </div>
      <pre
        style={{
          margin: 0,
          whiteSpace: 'pre-wrap',
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          fontSize: 13,
          lineHeight: 1.6,
          color: '#103244',
        }}
      >
        {message}
      </pre>
    </div>
  );
}

function ReminderEmailPreview({ model }: { model: ReminderPreviewModel }) {
  const brandBlue = '#2FA4A9';
  const brandBlueDeep = '#237D81';
  const brandTeal = '#2FA4A9';
  const brandGold = '#F2D21B';
  const pageBackground = '#F7FBFB';
  const cardBackground = '#FFFFFF';
  const sectionBackground = '#EEF8F8';
  const borderColor = '#CFE2E2';
  const titleText = '#17343A';
  const bodyText = '#244148';
  const mutedText = '#61797F';

  return (
    <div
      style={{
        marginTop: 12,
        border: `1px solid ${borderColor}` ,
        borderRadius: 24,
        background: cardBackground,
        overflow: 'hidden',
        boxShadow: '0 18px 34px rgba(3, 57, 84, 0.08)',
      }}
    >
      <div
        style={{
          padding: 24,
          background: brandBlue,
          color: '#FFFFFF',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <img
            src={TSEDEY_LOGO_DATA_URL}
            alt="Tsedey Bank"
            width={60}
            height={60}
            style={{
              display: 'block',
              width: 60,
              height: 60,
              objectFit: 'contain',
              borderRadius: 18,
              background: '#FFFFFF',
              padding: 6,
            }}
          />
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 10px',
                borderRadius: 999,
                background: brandGold,
                color: brandBlueDeep,
                fontSize: 11,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                fontWeight: 800,
              }}
            >
              TSEDEY BANK
            </div>
            <div
              style={{
                marginTop: 10,
                fontSize: 26,
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: '#FFFFFF',
              }}
            >
              {model.title}
            </div>
            <div style={{ marginTop: 6, color: 'rgba(255,255,255,0.88)', fontSize: 14 }}>
              {model.subject}
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: 24, background: cardBackground }}>
        <div
          style={{
            marginBottom: 18,
            padding: 14,
            borderRadius: 14,
            border: `1px solid ${borderColor}` ,
            background: pageBackground,
            color: bodyText,
            lineHeight: 1.7,
          }}
        >
          {model.intro}
        </div>

        <div style={{ color: bodyText, lineHeight: 1.7, marginBottom: 18 }}>
          Dear Abebe Kebede,
        </div>

        <div
          style={{
            marginBottom: 20,
            padding: 18,
            border: `1px solid ${borderColor}` ,
            borderRadius: 18,
            background: sectionBackground,
          }}
        >
          <div
            style={{
              fontSize: 12,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: mutedText,
              fontWeight: 800,
              marginBottom: 12,
            }}
          >
            {model.englishLabel}
          </div>
          {model.details.map((item) => (
            <div key={item.label} style={{ marginBottom: 10, color: bodyText }}>
              <strong>{item.label}:</strong> {item.value}
            </div>
          ))}
        </div>
        <div style={{ color: bodyText, lineHeight: 1.7 }}>{model.englishFooter}</div>

        <div
          style={{
            margin: '24px 0 16px',
            paddingBottom: 12,
            borderBottom: `1px solid ${borderColor}` ,
            fontSize: 12,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: mutedText,
            fontWeight: 800,
          }}
        >
          አማርኛ
        </div>

        <div style={{ color: bodyText, lineHeight: 1.8, marginBottom: 18 }}>
          {model.amharicIntro}
        </div>
        <div
          style={{
            marginBottom: 20,
            padding: 18,
            border: `1px solid ${borderColor}` ,
            borderRadius: 18,
            background: sectionBackground,
          }}
        >
          {model.amharicDetails.map((item) => (
            <div key={item.label} style={{ marginBottom: 10, color: bodyText }}>
              <strong>{item.label}:</strong> {item.value}
            </div>
          ))}
        </div>
        <div style={{ color: bodyText, lineHeight: 1.8 }}>{model.amharicFooter}</div>

        <div
          style={{
            marginTop: 22,
            paddingTop: 14,
            borderTop: `1px solid ${borderColor}` ,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            color: titleText,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <span>Tsedey Bank</span>
          <span style={{ color: brandTeal }}>Email Preview</span>
        </div>
      </div>
    </div>
  );
}
