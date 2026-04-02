import type {
  AuditApi,
  AuthApi,
  DashboardApi,
  NotificationApi,
  PerformanceSummaryItem,
  RecommendationApi,
  RolePerformanceItem,
  RolePerformanceOverview,
  SupportApi,
  VotingApi,
} from './contracts';
import {
  DemoAuditApi,
  DemoAuthApi,
  DemoDashboardApi,
  DemoNotificationApi,
  DemoRecommendationApi,
  DemoSupportApi,
  DemoVotingApi,
} from './demoApi';
import {
  HttpAuditApi,
  HttpAuthApi,
  HttpDashboardApi,
  HttpNotificationApi,
  HttpRecommendationApi,
  HttpSupportApi,
  HttpVotingApi,
} from './httpApi';
import { HttpClient } from './httpClient';

export interface AppClient {
  authApi: AuthApi;
  dashboardApi: DashboardApi;
  votingApi: VotingApi;
  notificationApi: NotificationApi;
  recommendationApi: RecommendationApi;
  auditApi: AuditApi;
  supportApi: SupportApi;
}

export function createDemoAppClient(): AppClient {
  return {
    authApi: new DemoAuthApi(),
    dashboardApi: new DemoDashboardApi(),
    votingApi: new DemoVotingApi(),
    notificationApi: new DemoNotificationApi(),
    recommendationApi: new DemoRecommendationApi(),
    auditApi: new DemoAuditApi(),
    supportApi: new DemoSupportApi(),
  };
}

export function createAppClient(): AppClient {
  const baseUrl = resolveApiBaseUrl();

  if (!baseUrl) {
    return createDemoAppClient();
  }

  const httpClient = new HttpClient(baseUrl);
  const demoClient = createDemoAppClient();

  return {
    authApi: new FallbackAuthApi(new HttpAuthApi(httpClient), demoClient.authApi),
    dashboardApi: new FallbackDashboardApi(
      new HttpDashboardApi(httpClient),
      demoClient.dashboardApi,
    ),
    votingApi: new FallbackVotingApi(
      new HttpVotingApi(httpClient),
      demoClient.votingApi,
    ),
    notificationApi: new FallbackNotificationApi(
      new HttpNotificationApi(httpClient),
      demoClient.notificationApi,
    ),
    recommendationApi: new FallbackRecommendationApi(
      new HttpRecommendationApi(httpClient),
      demoClient.recommendationApi,
    ),
    auditApi: new FallbackAuditApi(
      new HttpAuditApi(httpClient),
      demoClient.auditApi,
    ),
    supportApi: new FallbackSupportApi(
      new HttpSupportApi(httpClient),
      demoClient.supportApi,
    ),
  };
}

function resolveApiBaseUrl() {
  const explicitBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
  if (explicitBaseUrl) {
    return explicitBaseUrl;
  }

  if (typeof window === 'undefined') {
    return '';
  }

  const isLocalHost = ['127.0.0.1', 'localhost'].includes(window.location.hostname);
  if (!isLocalHost) {
    return '';
  }

  return 'http://127.0.0.1:7012';
}

function isLocalPreviewRuntime() {
  if (import.meta.env.DEV) {
    return true;
  }

  if (typeof window === 'undefined') {
    return false;
  }

  const params = new URLSearchParams(window.location.search);
  return ['127.0.0.1', 'localhost'].includes(window.location.hostname) || params.get('preview') === 'admin';
}

function isPerformanceSummaryEmpty(items: PerformanceSummaryItem[]) {
  return (
    items.length === 0 ||
    items.every(
      (item) =>
        item.customersServed === 0 &&
        item.transactionsCount === 0 &&
        item.loanApprovedCount === 0 &&
        item.loanRejectedCount === 0 &&
        item.schoolPaymentsCount === 0 &&
        item.totalTransactionAmount === 0,
    )
  );
}

function isRolePerformanceOverviewEmpty(overview: RolePerformanceOverview | null | undefined) {
  if (!overview) {
    return true;
  }

  const kpis = overview.kpis;
  return (
    overview.items.length === 0 ||
    (kpis.membersServed === 0 &&
      kpis.loansHandled === 0 &&
      kpis.kycCompleted === 0 &&
      kpis.pendingApprovals === 0 &&
      kpis.transactionsProcessed === 0 &&
      kpis.responseTimeMinutes === 0)
  );
}

function isRolePerformanceItemsEmpty(items: RolePerformanceItem[]) {
  return (
    items.length === 0 ||
    items.every(
      (item) =>
        item.membersServed === 0 &&
        item.loansHandled === 0 &&
        item.kycCompleted === 0 &&
        item.transactionsProcessed === 0 &&
        item.score === 0,
    )
  );
}

function logDashboardFallback(message: string, details: Record<string, unknown>) {
  if (!isLocalPreviewRuntime() || typeof console === 'undefined') {
    return;
  }

  console.info('[district-demo-fallback]', message, details);
}

export class FallbackAuthApi implements AuthApi {
  constructor(
    private readonly primary: AuthApi,
    private readonly fallback: AuthApi,
  ) {}

  async login(payload: Parameters<AuthApi['login']>[0]) {
    try {
      return await this.primary.login(payload);
    } catch (error) {
      if (!shouldUseAuthFallback(error)) {
        throw error;
      }

      return this.fallback.login(payload);
    }
  }
}

function shouldUseAuthFallback(error: unknown) {
  if (!isLocalPreviewRuntime()) {
    return false;
  }

  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes('failed to fetch') ||
    message.includes('cannot connect to backend') ||
    message.includes('networkerror') ||
    message.includes('load failed')
  );
}

export class FallbackDashboardApi implements DashboardApi {
  constructor(
    private readonly primary: DashboardApi,
    private readonly fallback: DashboardApi,
  ) {}

  async getSummary(role: Parameters<DashboardApi['getSummary']>[0]) {
    try {
      return await this.primary.getSummary(role);
    } catch {
      return this.fallback.getSummary(role);
    }
  }

  async getBranchPerformance(
    role: Parameters<DashboardApi['getBranchPerformance']>[0],
  ) {
    try {
      return await this.primary.getBranchPerformance(role);
    } catch {
      return this.fallback.getBranchPerformance(role);
    }
  }

  async getDistrictPerformance(
    role: Parameters<DashboardApi['getDistrictPerformance']>[0],
  ) {
    try {
      const result = await this.primary.getDistrictPerformance(role);
      const empty = isPerformanceSummaryEmpty(result);
      logDashboardFallback('district performance received', {
        previewMode: isLocalPreviewRuntime(),
        apiDataEmpty: empty,
        rowCount: result.length,
      });
      if (empty && isLocalPreviewRuntime()) {
        const fallbackResult = await this.fallback.getDistrictPerformance(role);
        logDashboardFallback('using demo district performance fallback', {
          rowCount: fallbackResult.length,
        });
        return fallbackResult;
      }
      return result;
    } catch {
      return this.fallback.getDistrictPerformance(role);
    }
  }

  async getStaffRanking(role: Parameters<DashboardApi['getStaffRanking']>[0]) {
    try {
      return await this.primary.getStaffRanking(role);
    } catch {
      return this.fallback.getStaffRanking(role);
    }
  }

  async getVotingSummary() {
    try {
      return await this.primary.getVotingSummary();
    } catch {
      return this.fallback.getVotingSummary();
    }
  }

  async getHeadOfficeDistrictSummary(
    role: Parameters<DashboardApi['getHeadOfficeDistrictSummary']>[0],
    period?: Parameters<DashboardApi['getHeadOfficeDistrictSummary']>[1],
  ) {
    try {
      const result = await this.primary.getHeadOfficeDistrictSummary(role, period);
      const empty = isRolePerformanceOverviewEmpty(result);
      logDashboardFallback('head office district summary received', {
        previewMode: isLocalPreviewRuntime(),
        apiDataEmpty: empty,
        rowCount: result.items.length,
        kpis: result.kpis,
      });
      if (empty && isLocalPreviewRuntime()) {
        const fallbackResult = await this.fallback.getHeadOfficeDistrictSummary(role, period);
        logDashboardFallback('using demo head office district summary fallback', {
          rowCount: fallbackResult.items.length,
          kpis: fallbackResult.kpis,
        });
        return fallbackResult;
      }
      return result;
    } catch {
      return this.fallback.getHeadOfficeDistrictSummary(role, period);
    }
  }

  async getHeadOfficeTopDistricts(
    role: Parameters<DashboardApi['getHeadOfficeTopDistricts']>[0],
    period?: Parameters<DashboardApi['getHeadOfficeTopDistricts']>[1],
  ) {
    try {
      const result = await this.primary.getHeadOfficeTopDistricts(role, period);
      const empty = isRolePerformanceItemsEmpty(result);
      logDashboardFallback('head office top districts received', {
        previewMode: isLocalPreviewRuntime(),
        apiDataEmpty: empty,
        rowCount: result.length,
      });
      if (empty && isLocalPreviewRuntime()) {
        const fallbackResult = await this.fallback.getHeadOfficeTopDistricts(role, period);
        logDashboardFallback('using demo head office top districts fallback', {
          rowCount: fallbackResult.length,
        });
        return fallbackResult;
      }
      return result;
    } catch {
      return this.fallback.getHeadOfficeTopDistricts(role, period);
    }
  }

  async getHeadOfficeDistrictWatchlist(
    role: Parameters<DashboardApi['getHeadOfficeDistrictWatchlist']>[0],
    period?: Parameters<DashboardApi['getHeadOfficeDistrictWatchlist']>[1],
  ) {
    try {
      const result = await this.primary.getHeadOfficeDistrictWatchlist(role, period);
      const empty = isRolePerformanceItemsEmpty(result);
      logDashboardFallback('head office district watchlist received', {
        previewMode: isLocalPreviewRuntime(),
        apiDataEmpty: empty,
        rowCount: result.length,
      });
      if (empty && isLocalPreviewRuntime()) {
        const fallbackResult = await this.fallback.getHeadOfficeDistrictWatchlist(role, period);
        logDashboardFallback('using demo head office district watchlist fallback', {
          rowCount: fallbackResult.length,
        });
        return fallbackResult;
      }
      return result;
    } catch {
      return this.fallback.getHeadOfficeDistrictWatchlist(role, period);
    }
  }

  async getDistrictBranchSummary(
    role: Parameters<DashboardApi['getDistrictBranchSummary']>[0],
    period?: Parameters<DashboardApi['getDistrictBranchSummary']>[1],
  ) {
    try {
      return await this.primary.getDistrictBranchSummary(role, period);
    } catch {
      return this.fallback.getDistrictBranchSummary(role, period);
    }
  }

  async getDistrictTopBranches(
    role: Parameters<DashboardApi['getDistrictTopBranches']>[0],
    period?: Parameters<DashboardApi['getDistrictTopBranches']>[1],
  ) {
    try {
      return await this.primary.getDistrictTopBranches(role, period);
    } catch {
      return this.fallback.getDistrictTopBranches(role, period);
    }
  }

  async getDistrictBranchWatchlist(
    role: Parameters<DashboardApi['getDistrictBranchWatchlist']>[0],
    period?: Parameters<DashboardApi['getDistrictBranchWatchlist']>[1],
  ) {
    try {
      return await this.primary.getDistrictBranchWatchlist(role, period);
    } catch {
      return this.fallback.getDistrictBranchWatchlist(role, period);
    }
  }

  async getBranchEmployeeSummary(
    role: Parameters<DashboardApi['getBranchEmployeeSummary']>[0],
    period?: Parameters<DashboardApi['getBranchEmployeeSummary']>[1],
  ) {
    try {
      return await this.primary.getBranchEmployeeSummary(role, period);
    } catch {
      return this.fallback.getBranchEmployeeSummary(role, period);
    }
  }

  async getBranchTopEmployees(
    role: Parameters<DashboardApi['getBranchTopEmployees']>[0],
    period?: Parameters<DashboardApi['getBranchTopEmployees']>[1],
  ) {
    try {
      return await this.primary.getBranchTopEmployees(role, period);
    } catch {
      return this.fallback.getBranchTopEmployees(role, period);
    }
  }

  async getBranchEmployeeWatchlist(
    role: Parameters<DashboardApi['getBranchEmployeeWatchlist']>[0],
    period?: Parameters<DashboardApi['getBranchEmployeeWatchlist']>[1],
  ) {
    try {
      return await this.primary.getBranchEmployeeWatchlist(role, period);
    } catch {
      return this.fallback.getBranchEmployeeWatchlist(role, period);
    }
  }
}

export class FallbackNotificationApi implements NotificationApi {
  constructor(
    private readonly primary: NotificationApi,
    private readonly fallback: NotificationApi,
  ) {}

  async getNotifications(role: Parameters<NotificationApi['getNotifications']>[0]) {
    try {
      return await this.primary.getNotifications(role);
    } catch {
      return this.fallback.getNotifications(role);
    }
  }

  async getTemplates() {
    try {
      return await this.primary.getTemplates();
    } catch {
      return this.fallback.getTemplates();
    }
  }

  async getCampaigns() {
    try {
      return await this.primary.getCampaigns();
    } catch (error) {
      if (!shouldUseNotificationFallback(error)) {
        throw error;
      }

      return this.fallback.getCampaigns();
    }
  }

  async createCampaign(payload: Parameters<NotificationApi['createCampaign']>[0]) {
    return this.primary.createCampaign(payload);
  }

  async sendCampaign(campaignId: string) {
    return this.primary.sendCampaign(campaignId);
  }

  async getLogs(campaignId?: string) {
    try {
      return await this.primary.getLogs(campaignId);
    } catch (error) {
      if (!shouldUseNotificationFallback(error)) {
        throw error;
      }

      return this.fallback.getLogs(campaignId);
    }
  }

  async getInsuranceAlerts() {
    try {
      return await this.primary.getInsuranceAlerts();
    } catch {
      return this.fallback.getInsuranceAlerts();
    }
  }
}

function shouldUseNotificationFallback(error: unknown) {
  if (!isLocalPreviewRuntime()) {
    return false;
  }

  const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    message.includes('unauthorized') ||
    message.includes('forbidden') ||
    message.includes('http 401') ||
    message.includes('http 403') ||
    message.includes('cannot connect to backend')
  );
}

export class FallbackVotingApi implements VotingApi {
  constructor(
    private readonly primary: VotingApi,
    private readonly fallback: VotingApi,
  ) {}

  async getVotes(role: Parameters<VotingApi['getVotes']>[0]) {
    try {
      return await this.primary.getVotes(role);
    } catch {
      return this.fallback.getVotes(role);
    }
  }

  async createVote() {
    return this.fallback.createVote();
  }

  async getParticipation(voteId: Parameters<VotingApi['getParticipation']>[0]) {
    try {
      return await this.primary.getParticipation(voteId);
    } catch {
      return this.fallback.getParticipation(voteId);
    }
  }
}

export class FallbackAuditApi implements AuditApi {
  constructor(
    private readonly primary: AuditApi,
    private readonly fallback: AuditApi,
  ) {}

  async getByEntity(role: Parameters<AuditApi['getByEntity']>[0]) {
    try {
      return await this.primary.getByEntity(role);
    } catch {
      return this.fallback.getByEntity(role);
    }
  }

  async getByActor(role: Parameters<AuditApi['getByActor']>[0]) {
    try {
      return await this.primary.getByActor(role);
    } catch {
      return this.fallback.getByActor(role);
    }
  }
}

export class FallbackRecommendationApi implements RecommendationApi {
  constructor(
    private readonly primary: RecommendationApi,
    private readonly fallback: RecommendationApi,
  ) {}

  async getDashboardSummary() {
    try {
      return await this.primary.getDashboardSummary();
    } catch {
      return this.fallback.getDashboardSummary();
    }
  }

  async getCustomerRecommendations(memberId: string) {
    try {
      return await this.primary.getCustomerRecommendations(memberId);
    } catch {
      return this.fallback.getCustomerRecommendations(memberId);
    }
  }

  async generateForCustomer(memberId: string) {
    try {
      await this.primary.generateForCustomer(memberId);
    } catch {
      await this.fallback.generateForCustomer(memberId);
    }
  }
}

export class FallbackSupportApi implements SupportApi {
  constructor(
    private readonly primary: SupportApi,
    private readonly fallback: SupportApi,
  ) {}

  async getOpenChats() {
    try {
      return await this.primary.getOpenChats();
    } catch {
      return this.fallback.getOpenChats();
    }
  }

  async getAssignedChats() {
    try {
      return await this.primary.getAssignedChats();
    } catch {
      return this.fallback.getAssignedChats();
    }
  }

  async getResolvedChats() {
    try {
      return await this.primary.getResolvedChats();
    } catch {
      return this.fallback.getResolvedChats();
    }
  }

  async getChat(chatId: string) {
    try {
      return await this.primary.getChat(chatId);
    } catch {
      return this.fallback.getChat(chatId);
    }
  }

  async assignChat(chatId: string) {
    try {
      return await this.primary.assignChat(chatId);
    } catch {
      return this.fallback.assignChat(chatId);
    }
  }

  async reply(chatId: string, message: string) {
    try {
      return await this.primary.reply(chatId, message);
    } catch {
      return this.fallback.reply(chatId, message);
    }
  }

  async resolve(chatId: string) {
    try {
      return await this.primary.resolve(chatId);
    } catch {
      return this.fallback.resolve(chatId);
    }
  }

  async close(chatId: string) {
    try {
      return await this.primary.close(chatId);
    } catch {
      return this.fallback.close(chatId);
    }
  }

  async updateStatus(chatId: string, status: string) {
    try {
      return await this.primary.updateStatus(chatId, status);
    } catch {
      return this.fallback.updateStatus(chatId, status);
    }
  }
}
