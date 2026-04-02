import 'package:flutter/material.dart';

import '../../../../theme/tsedey_bank_theme.dart';
import '../../../app/app_scope.dart';
import '../../../core/models/index.dart';
import '../../../shared/widgets/banking_activity_tile.dart';
import '../../account_relationships/presentation/account_relationships_screen.dart';
import '../../atm_card_order/presentation/atm_card_order_screen.dart';
import '../../autopay/presentation/auto_payment_screen.dart';
import '../../chat/presentation/live_chat_list_screen.dart';
import '../../loans/presentation/loan_detail_screen.dart';
import '../../membership/presentation/fayda_verification_screen.dart';
import '../../notifications/presentation/notifications_screen.dart';
import '../../payments/presentation/payments_screen.dart';
import '../../phone_number_update/presentation/phone_number_update_screen.dart';
import '../../settings/presentation/settings_screen.dart';
import '../../voting/presentation/voting_screen.dart';

const Color _homePrimaryBlue = tsedeyPrimary;
const Color _homeDeepBlue = tsedeyPrimaryDark;
const Color _homeLightBlue = tsedeyBackground;
const Color _homeSoftBlue = tsedeySurfaceAlt;
const Color _homeAccentGold = tsedeyAccent;
const Color _homeMutedText = tsedeyTextSoft;

class HomeDashboardScreen extends StatefulWidget {
  const HomeDashboardScreen({
    super.key,
    required this.session,
  });

  final MemberSession session;

  @override
  State<HomeDashboardScreen> createState() => _HomeDashboardScreenState();
}

class _HomeDashboardScreenState extends State<HomeDashboardScreen> {
  bool _hideBalance = true;
  int _recommendationsRefreshKey = 0;

  @override
  Widget build(BuildContext context) {
    final services = AppScope.of(context).services;
    final theme = Theme.of(context);

    return FutureBuilder<MemberHomeData>(
      future: _loadHomeData(
        services,
        widget.session,
        recommendationsRefreshKey: _recommendationsRefreshKey,
      ),
      builder: (context, snapshot) {
        final homeData = snapshot.data;
        final session = widget.session;
        final display = _HomeDisplayData.resolve(
          session: session,
          homeData: homeData,
        );
        final savingsLabel = _hideBalance
            ? '${display.currency} ••••••••'
            : '${display.currency} ${display.balanceLabel}';

        final serviceItems = _buildServiceItems(context, session);

        return Material(
          color: _homeLightBlue,
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(20, 16, 20, 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(22),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      colors: [_homePrimaryBlue, _homeDeepBlue],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.circular(28),
                    boxShadow: const [
                      BoxShadow(
                        color: Color(0x1C2FA4A9),
                        blurRadius: 20,
                        offset: Offset(0, 10),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  'Welcome back',
                                  style: theme.textTheme.titleMedium?.copyWith(
                                    color: tsedeyAccentSoft,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  display.customerName,
                                  style:
                                      theme.textTheme.headlineSmall?.copyWith(
                                    fontWeight: FontWeight.w800,
                                    color: Colors.white,
                                  ),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  '${display.branchName} • ${display.customerId}',
                                  style: theme.textTheme.bodyLarge?.copyWith(
                                    color: Colors.white.withValues(alpha: 0.78),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 8,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(999),
                            ),
                            child: const Text(
                              'Primary',
                              style: TextStyle(
                                color: Colors.white,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 18),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(20),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.10),
                          borderRadius: BorderRadius.circular(24),
                          border: Border.all(
                            color: Colors.white.withValues(alpha: 0.10),
                          ),
                        ),
                        child: Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Available Balance',
                                    style:
                                        theme.textTheme.titleMedium?.copyWith(
                                      color: tsedeyAccentSoft,
                                      fontWeight: FontWeight.w700,
                                    ),
                                  ),
                                  const SizedBox(height: 10),
                                  Text(
                                    savingsLabel,
                                    style:
                                        theme.textTheme.headlineSmall?.copyWith(
                                      color: Colors.white,
                                      fontWeight: FontWeight.w800,
                                    ),
                                  ),
                                  const SizedBox(height: 6),
                                  Text(
                                    display.accountType,
                                    style: theme.textTheme.bodyMedium?.copyWith(
                                      color:
                                          Colors.white.withValues(alpha: 0.78),
                                    ),
                                  ),
                                  const SizedBox(height: 8),
                                  Text(
                                    display.maskedAccountNumber,
                                    style: theme.textTheme.bodyMedium?.copyWith(
                                      color:
                                          Colors.white.withValues(alpha: 0.78),
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            IconButton(
                              onPressed: () {
                                setState(() {
                                  _hideBalance = !_hideBalance;
                                });
                              },
                              icon: Icon(
                                _hideBalance
                                    ? Icons.visibility_off_rounded
                                    : Icons.visibility_rounded,
                                color: Colors.white,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      Wrap(
                        spacing: 10,
                        runSpacing: 10,
                        children: [
                          _SummaryChip(
                            label: 'Loans',
                            value: '${homeData?.loans.length ?? 0} active',
                          ),
                          _SummaryChip(
                            label: 'Alerts',
                            value:
                                '${homeData?.recentNotificationsCount ?? 0} new',
                          ),
                          const _SummaryChip(
                            label: 'Channel',
                            value: 'Mobile secure',
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                if (homeData != null &&
                    homeData.recommendations.isNotEmpty) ...[
                  Row(
                    children: [
                      Text(
                        'Recommended for You',
                        style: theme.textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 10,
                          vertical: 4,
                        ),
                        decoration: BoxDecoration(
                          color: tsedeyAccentSoft,
                          borderRadius: BorderRadius.circular(999),
                        ),
                        child: Text(
                          '${homeData.recommendations.length} live',
                          style: const TextStyle(
                            color: _homePrimaryBlue,
                            fontWeight: FontWeight.w700,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    'Smart next steps based on your recent banking activity and service setup.',
                    style: theme.textTheme.bodyMedium?.copyWith(
                      color: _homeMutedText,
                    ),
                  ),
                  const SizedBox(height: 12),
                  for (final recommendation in homeData.recommendations) ...[
                    _RecommendationCard(
                      recommendation: recommendation,
                      onDismiss: () async {
                        await services.recommendationApi.dismiss(
                          recommendation.id,
                        );
                        if (!mounted) {
                          return;
                        }
                        setState(() {
                          _recommendationsRefreshKey += 1;
                        });
                      },
                      onOpen: () async {
                        await services.recommendationApi.markViewed(
                          recommendation.id,
                        );
                        if (!mounted) {
                          return;
                        }
                        await _openRecommendationFlow(
                          services,
                          recommendation,
                        );
                      },
                    ),
                    const SizedBox(height: 12),
                  ],
                  const SizedBox(height: 8),
                ],
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(24),
                    border: Border.all(color: tsedeyBorder),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Quick actions',
                        style: theme.textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.w800,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Fast entry points for the services members use most often.',
                        style: theme.textTheme.bodyMedium?.copyWith(
                          color: _homeMutedText,
                        ),
                      ),
                      const SizedBox(height: 16),
                      GridView.count(
                        crossAxisCount: 3,
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        mainAxisSpacing: 12,
                        crossAxisSpacing: 12,
                        childAspectRatio: 1.02,
                        children: [
                          _QuickShortcut(
                            icon: Icons.swap_horiz_rounded,
                            label: 'Send Money',
                            onTap: () {
                              Navigator.of(context).push(
                                MaterialPageRoute<void>(
                                  builder: (_) => const PaymentsScreen(),
                                ),
                              );
                            },
                          ),
                          _QuickShortcut(
                            icon: Icons.receipt_long_rounded,
                            label: 'Pay Bills',
                            onTap: () {
                              Navigator.of(context).push(
                                MaterialPageRoute<void>(
                                  builder: (_) => const PaymentsScreen(),
                                ),
                              );
                            },
                          ),
                          _QuickShortcut(
                            icon: Icons.account_balance_wallet_rounded,
                            label: 'Apply Loan',
                            onTap: () {
                              Navigator.of(context).push(
                                MaterialPageRoute<void>(
                                  builder: (_) => const LoanDetailScreen(),
                                ),
                              );
                            },
                          ),
                        ],
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                Row(
                  children: [
                    Text(
                      'Services',
                      style: theme.textTheme.titleLarge?.copyWith(
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: tsedeyAccentSoft,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: const Text(
                        'New',
                        style: TextStyle(
                          color: _homePrimaryBlue,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  'Manage new digital services from one clean grid without crowding the Home screen.',
                  style: theme.textTheme.bodyMedium?.copyWith(
                    color: _homeMutedText,
                  ),
                ),
                const SizedBox(height: 12),
                GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: serviceItems.length,
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    childAspectRatio: 1.28,
                  ),
                  itemBuilder: (context, index) {
                    final item = serviceItems[index];
                    return _ServiceTile(item: item);
                  },
                ),
                const SizedBox(height: 20),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(22),
                    boxShadow: const [
                      BoxShadow(
                        color: Color(0x0F000000),
                        blurRadius: 12,
                        offset: Offset(0, 6),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(
                            'Notifications',
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                          const Spacer(),
                          TextButton(
                            onPressed: () {
                              Navigator.of(context).push(
                                MaterialPageRoute<void>(
                                  builder: (_) => const NotificationsScreen(),
                                ),
                              );
                            },
                            child: const Text('View all'),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      if (homeData == null || homeData.notifications.isEmpty)
                        Text(
                          'Loan, insurance, payment, and announcement alerts will appear here.',
                          style: theme.textTheme.bodyMedium,
                        )
                      else
                        Column(
                          children: [
                            for (final item
                                in homeData.notifications.take(2)) ...[
                              _NotificationPreviewTile(notification: item),
                              if (item != homeData.notifications.take(2).last)
                                const SizedBox(height: 12),
                            ],
                          ],
                        ),
                    ],
                  ),
                ),
                const SizedBox(height: 20),
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(22),
                    boxShadow: const [
                      BoxShadow(
                        color: Color(0x0F000000),
                        blurRadius: 12,
                        offset: Offset(0, 6),
                      ),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Text(
                            'Promotions & Announcements',
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w800,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Digital service upgrades are rolling out gradually. Auto Payment, Live Chat, shareholder services, and remote account updates are now easier to access from Home.',
                      ),
                      const SizedBox(height: 12),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: const Color(0xFFE8F5FF),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: const Color(0xFFB9DBFF)),
                        ),
                        child: const Text(
                          'Use the Services grid above to open new banking features. Features still under rollout will show an in-app placeholder message.',
                          style: TextStyle(
                            color: _homePrimaryBlue,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  Future<MemberHomeData> _loadHomeData(dynamic services, MemberSession session,
      {required int recommendationsRefreshKey}) async {
    final profile = await services.memberApi.fetchMyProfile(session.memberId);
    final results = await Future.wait<dynamic>([
      services.savingsApi.fetchMyAccounts(session.memberId),
      services.loanApi.fetchMyLoans(),
      services.notificationApi.fetchMyNotifications(),
      services.recommendationApi.fetchMyRecommendations(),
    ]);
    final accounts = results[0] as List<SavingsAccount>;
    final loans = results[1] as List<LoanSummary>;
    final notifications = results[2] as List<AppNotification>;
    final recommendations = results[3] as List<SmartRecommendation>;

    return MemberHomeData(
      profile: profile,
      accounts: accounts,
      loans: loans,
      notifications: notifications,
      recommendations: recommendations.take(5).toList(),
      recentNotificationsCount:
          notifications.where((item) => item.status != 'read').length,
    );
  }

  Future<void> _openRecommendationFlow(
    dynamic services,
    SmartRecommendation recommendation,
  ) async {
    final navigator = Navigator.of(context);
    await services.recommendationApi.act(recommendation.id);

    if (!mounted) {
      return;
    }

    switch (recommendation.actionRoute) {
      case '/payments/autopay':
        await navigator.push(
          MaterialPageRoute<void>(
            builder: (_) => const AutoPaymentScreen(),
          ),
        );
        break;
      case '/cards/request':
        await navigator.push(
          MaterialPageRoute<void>(
            builder: (_) => const AtmCardOrderScreen(),
          ),
        );
        break;
      case '/profile/security':
        await navigator.push(
          MaterialPageRoute<void>(
            builder: (_) => const PhoneNumberUpdateScreen(),
          ),
        );
        break;
      case '/kyc/fayda':
        await navigator.push(
          MaterialPageRoute<void>(
            builder: (_) => const FaydaVerificationScreen(),
          ),
        );
        break;
      case '/savings/plans':
        await navigator.push(
          MaterialPageRoute<void>(
            builder: (_) => const AccountRelationshipsScreen(),
          ),
        );
        break;
      case '/loans/offers':
        await navigator.push(
          MaterialPageRoute<void>(
            builder: (_) => const LoanDetailScreen(),
          ),
        );
        break;
      default:
        await navigator.push(
          MaterialPageRoute<void>(
            builder: (_) => const PaymentsScreen(),
          ),
        );
    }
  }

  List<_ServiceItem> _buildServiceItems(
    BuildContext context,
    MemberSession session,
  ) {
    final items = <_ServiceItem>[
      _ServiceItem(
        title: 'Auto Payment',
        icon: Icons.receipt_long_rounded,
        description: 'Water, electricity, DSTV, and school fees.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const AutoPaymentScreen(),
          ),
        ),
      ),
      _ServiceItem(
        title: 'Account Lock',
        icon: Icons.lock_rounded,
        description: 'Enable or disable account lock.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const SettingsScreen(),
          ),
        ),
      ),
      _ServiceItem(
        title: 'ATM Card Order',
        icon: Icons.credit_card_rounded,
        description: 'Request a new ATM card from the app.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const AtmCardOrderScreen(),
          ),
        ),
      ),
      _ServiceItem(
        title: 'Notifications',
        icon: Icons.notifications_none_rounded,
        description: 'Loan, insurance, payment, and bank updates.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const NotificationsScreen(),
          ),
        ),
      ),
      _ServiceItem(
        title: 'Live Chat',
        icon: Icons.chat_bubble_outline_rounded,
        description: 'Talk to support agents through the console flow.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const LiveChatListScreen(),
          ),
        ),
      ),
      _ServiceItem(
        title: 'Loan Workflow',
        icon: Icons.description_outlined,
        description: 'Track loan status and timeline updates.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const LoanDetailScreen(),
          ),
        ),
      ),
      _ServiceItem(
        title: 'Update Phone',
        icon: Icons.phone_iphone_rounded,
        description: 'Change your phone with Fayda and selfie checks.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const PhoneNumberUpdateScreen(),
          ),
        ),
      ),
      _ServiceItem(
        title: 'Add Member',
        icon: Icons.person_add_alt_1_rounded,
        description: 'Add family or co-members to your account.',
        onTap: () => Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const AccountRelationshipsScreen(),
          ),
        ),
      ),
    ];

    if (session.canVote) {
      items.insert(
        6,
        _ServiceItem(
          title: 'Voting',
          icon: Icons.how_to_vote_rounded,
          description: 'Shareholder-only annual voting and proposals.',
          onTap: () => Navigator.of(context).push(
            MaterialPageRoute<void>(
              builder: (_) => const VotingScreen(),
            ),
          ),
        ),
      );
    }

    return items;
  }
}

class _QuickShortcut extends StatelessWidget {
  const _QuickShortcut({
    required this.icon,
    required this.label,
    required this.onTap,
  });

  final IconData icon;
  final String label;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: onTap,
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 54,
            height: 54,
            decoration: BoxDecoration(
              color: tsedeyAccentSoft,
              borderRadius: BorderRadius.circular(18),
            ),
            child: Icon(icon, color: _homePrimaryBlue),
          ),
          const SizedBox(height: 6),
          Text(
            label,
            textAlign: TextAlign.center,
            maxLines: 2,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.labelLarge?.copyWith(
                  fontWeight: FontWeight.w700,
                  fontSize: 12,
                ),
          ),
        ],
      ),
    );
  }
}

class MemberHomeData {
  const MemberHomeData({
    required this.profile,
    required this.accounts,
    required this.loans,
    required this.notifications,
    required this.recommendations,
    required this.recentNotificationsCount,
  });

  final MemberProfile profile;
  final List<SavingsAccount> accounts;
  final List<LoanSummary> loans;
  final List<AppNotification> notifications;
  final List<SmartRecommendation> recommendations;
  final int recentNotificationsCount;

  String get primaryBalanceLabel {
    if (accounts.isEmpty) {
      return '0';
    }

    return accounts.first.balance.toStringAsFixed(0);
  }
}

class _RecommendationCard extends StatelessWidget {
  const _RecommendationCard({
    required this.recommendation,
    required this.onOpen,
    required this.onDismiss,
  });

  final SmartRecommendation recommendation;
  final Future<void> Function() onOpen;
  final Future<void> Function() onDismiss;

  @override
  Widget build(BuildContext context) {
    final badgeColors = _badgePalette(recommendation.badge);

    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(22),
        border: Border.all(color: badgeColors.$2.withValues(alpha: 0.35)),
        boxShadow: const [
          BoxShadow(
            color: Color(0x112FA4A9),
            blurRadius: 14,
            offset: Offset(0, 8),
          ),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Wrap(
                  spacing: 8,
                  runSpacing: 8,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 7,
                      ),
                      decoration: BoxDecoration(
                        color: badgeColors.$1,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        recommendation.badge,
                        style: TextStyle(
                          color: badgeColors.$2,
                          fontWeight: FontWeight.w800,
                          fontSize: 12,
                        ),
                      ),
                    ),
                    Text(
                      '${(recommendation.score * 100).round()}% match',
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: _homeMutedText,
                            fontWeight: FontWeight.w700,
                          ),
                    ),
                  ],
                ),
              ),
              IconButton(
                onPressed: onDismiss,
                icon: const Icon(Icons.close_rounded),
                tooltip: 'Dismiss',
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            recommendation.title,
            style: Theme.of(context).textTheme.titleMedium?.copyWith(
                  fontWeight: FontWeight.w800,
                ),
          ),
          const SizedBox(height: 6),
          Text(
            recommendation.description,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: _homeMutedText,
                ),
          ),
          const SizedBox(height: 10),
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: const Color(0xFFF3F8F9),
              borderRadius: BorderRadius.circular(16),
            ),
            child: Text(
              recommendation.reason,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: _homePrimaryBlue,
                    fontWeight: FontWeight.w700,
                  ),
            ),
          ),
          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: FilledButton(
                  onPressed: onOpen,
                  child: Text(recommendation.actionLabel),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  (Color, Color) _badgePalette(String badge) {
    switch (badge) {
      case 'Action needed':
      case 'Complete now':
        return (tsedeyWarningBg, tsedeyWarning);
      case 'High relevance':
        return (tsedeyAccentSoft, _homePrimaryBlue);
      case 'Opportunity':
        return (tsedeyInfoBg, tsedeyInfo);
      default:
        return (tsedeySuccessBg, tsedeySuccess);
    }
  }
}

class _ServiceItem {
  const _ServiceItem({
    required this.title,
    required this.icon,
    required this.description,
    required this.onTap,
  });

  final String title;
  final IconData icon;
  final String description;
  final VoidCallback onTap;
}

class _ServiceTile extends StatelessWidget {
  const _ServiceTile({
    required this.item,
  });

  final _ServiceItem item;

  @override
  Widget build(BuildContext context) {
    return InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: item.onTap,
      child: Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(color: const Color(0xFFD7E2F2)),
          boxShadow: const [
            BoxShadow(
              color: Color(0x0C000000),
              blurRadius: 10,
              offset: Offset(0, 4),
            ),
          ],
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              width: 42,
              height: 42,
              decoration: BoxDecoration(
                color: _homeSoftBlue,
                borderRadius: BorderRadius.circular(14),
              ),
              child: Icon(item.icon, color: _homePrimaryBlue),
            ),
            const Spacer(),
            Text(
              item.title,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(context).textTheme.titleSmall?.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
            ),
            const SizedBox(height: 4),
            Text(
              item.description,
              maxLines: 2,
              overflow: TextOverflow.ellipsis,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                    color: const Color(0xFF64748B),
                  ),
            ),
          ],
        ),
      ),
    );
  }
}

class _NotificationPreviewTile extends StatelessWidget {
  const _NotificationPreviewTile({
    required this.notification,
  });

  final AppNotification notification;

  @override
  Widget build(BuildContext context) {
    return BankingActivityTile(
      icon: Icons.notifications_active_outlined,
      title: notification.title,
      dateLabel:
          '${notification.createdAt.month}/${notification.createdAt.day}',
      trailingLabel: notification.status == 'read' ? 'Read' : 'New',
      description: notification.message,
      badgeLabel: notification.type.replaceAll('_', ' ').toUpperCase(),
      badgeColor:
          notification.status == 'read' ? _homeMutedText : _homeAccentGold,
      onTap: () {
        Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => const NotificationsScreen(),
          ),
        );
      },
    );
  }
}

class _SummaryChip extends StatelessWidget {
  const _SummaryChip({
    required this.label,
    required this.value,
  });

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
      decoration: BoxDecoration(
        color: Colors.white.withValues(alpha: 0.12),
        borderRadius: BorderRadius.circular(18),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            label,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  color: Colors.white.withValues(alpha: 0.78),
                  fontWeight: FontWeight.w600,
                ),
          ),
          const SizedBox(height: 2),
          Text(
            value,
            style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                  color: Colors.white,
                  fontWeight: FontWeight.w700,
                ),
          ),
        ],
      ),
    );
  }
}

class _HomeDisplayData {
  const _HomeDisplayData({
    required this.customerName,
    required this.branchName,
    required this.customerId,
    required this.accountType,
    required this.maskedAccountNumber,
    required this.balanceLabel,
    required this.currency,
  });

  final String customerName;
  final String branchName;
  final String customerId;
  final String accountType;
  final String maskedAccountNumber;
  final String balanceLabel;
  final String currency;

  static const _sample = _HomeDisplayData(
    customerName: 'Abebe Kebede',
    branchName: 'Piassa Branch',
    customerId: 'TSEDEY-100001',
    accountType: 'Primary Savings Account',
    maskedAccountNumber: '1000******45',
    balanceLabel: '245,860.75',
    currency: 'ETB',
  );

  static _HomeDisplayData resolve({
    required MemberSession session,
    required MemberHomeData? homeData,
  }) {
    final profile = homeData?.profile;
    final isDemoLike = (profile?.fullName ?? session.fullName)
            .toLowerCase()
            .contains('demo') ||
        (profile?.branchName ?? session.branchName)
            .toLowerCase()
            .contains('demo') ||
        session.customerId.toUpperCase() == _sample.customerId;

    if (homeData == null || isDemoLike) {
      return _sample;
    }

    final maskedAccountNumber = homeData.accounts.isNotEmpty
        ? _maskAccountNumber(homeData.accounts.first.accountNumber)
        : _sample.maskedAccountNumber;

    return _HomeDisplayData(
      customerName: profile?.fullName.isNotEmpty == true
          ? profile!.fullName
          : _sample.customerName,
      branchName: profile?.branchName.isNotEmpty == true
          ? profile!.branchName
          : _sample.branchName,
      customerId: profile?.customerId.isNotEmpty == true
          ? profile!.customerId
          : session.customerId,
      accountType: 'Primary Savings Account',
      maskedAccountNumber: maskedAccountNumber,
      balanceLabel: homeData.primaryBalanceLabel,
      currency: homeData.accounts.isNotEmpty
          ? homeData.accounts.first.currency
          : _sample.currency,
    );
  }
}

String _maskAccountNumber(String accountNumber) {
  if (accountNumber.length <= 4) {
    return accountNumber;
  }

  final prefix =
      accountNumber.length >= 4 ? accountNumber.substring(0, 4) : accountNumber;
  final suffix = accountNumber.substring(accountNumber.length - 2);
  return '$prefix******$suffix';
}
