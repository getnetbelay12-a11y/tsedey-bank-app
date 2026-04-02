import 'package:flutter/material.dart';

import '../../../../theme/tsedey_bank_theme.dart';
import '../../../../widgets/tsedey_bank_logo.dart';
import '../../../app/app_scope.dart';
import '../../../core/models/member_session.dart';
import '../../chat/presentation/support_home_screen.dart';
import '../../help_support/presentation/help_support_screen.dart';
import '../../home/presentation/home_dashboard_screen.dart';
import '../../loans/presentation/my_loans_screen.dart';
import '../../membership/presentation/fayda_verification_screen.dart';
import '../../notifications/presentation/notifications_screen.dart';
import '../../payments/presentation/payments_screen.dart';
import '../../profile/presentation/profile_screen.dart';
import '../../settings/presentation/settings_screen.dart';

const Color _shellPrimary = tsedeyPrimary;
const Color _shellDeep = tsedeyPrimaryDark;
const Color _shellMuted = tsedeyTextSoft;

class MemberShell extends StatefulWidget {
  const MemberShell({
    super.key,
    required this.session,
  });

  final MemberSession session;

  @override
  State<MemberShell> createState() => _MemberShellState();
}

class _MemberShellState extends State<MemberShell> {
  int _currentIndex = 0;

  @override
  Widget build(BuildContext context) {
    final controller = AppScope.of(context);
    final tabs = _buildTabs(widget.session);
    final currentTab = tabs[_currentIndex];

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(6),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(14),
                border: Border.all(color: tsedeyBorder),
              ),
              child: const TsedeyBankLogo(width: 44, height: 32),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(currentTab.label),
                  Text(
                    widget.session.branchName,
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: _shellMuted,
                          fontWeight: FontWeight.w600,
                        ),
                  ),
                ],
              ),
            ),
          ],
        ),
        toolbarHeight: 72,
        actions: [
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 4),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              decoration: BoxDecoration(
                color: tsedeyAccentSoft,
                borderRadius: BorderRadius.circular(999),
                border: Border.all(color: tsedeyBorder),
              ),
              alignment: Alignment.center,
              child: const Text(
                'TSEDEY',
                style: TextStyle(
                  color: _shellDeep,
                  fontWeight: FontWeight.w800,
                ),
              ),
            ),
          ),
          IconButton(
            icon: const Icon(Icons.notifications_none_rounded),
            onPressed: () {
              controller.markInteraction();
              Navigator.of(context).push(
                MaterialPageRoute<void>(
                  builder: (_) => const NotificationsScreen(),
                ),
              );
            },
          ),
        ],
        leading: Builder(
          builder: (context) => IconButton(
            icon: const Icon(Icons.menu_rounded),
            onPressed: () {
              controller.markInteraction();
              Scaffold.of(context).openDrawer();
            },
          ),
        ),
      ),
      drawer: Drawer(
        child: SafeArea(
          child: Column(
            children: [
              Container(
                width: double.infinity,
                padding: const EdgeInsets.fromLTRB(20, 18, 20, 18),
                decoration: const BoxDecoration(
                  gradient: LinearGradient(
                    colors: [tsedeyPrimary, tsedeyPrimaryDark],
                    begin: Alignment.topLeft,
                    end: Alignment.bottomRight,
                  ),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Container(
                      padding: const EdgeInsets.all(8),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(18),
                      ),
                      child: const TsedeyBankLogo(width: 96, height: 52),
                    ),
                    const SizedBox(height: 14),
                    Text(
                      widget.session.fullName,
                      style: Theme.of(context).textTheme.titleLarge?.copyWith(
                            fontWeight: FontWeight.w800,
                            color: Colors.white,
                          ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      widget.session.customerId,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: Colors.white.withValues(alpha: 0.82),
                          ),
                    ),
                    const SizedBox(height: 12),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 12,
                        vertical: 8,
                      ),
                      decoration: BoxDecoration(
                        color: Colors.white.withValues(alpha: 0.12),
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Text(
                        widget.session.branchName,
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
              const Divider(),
              _DrawerItem(
                label: 'Payments',
                icon: Icons.payments_rounded,
                onTap: () => _switchTab(context, 1),
              ),
              _DrawerItem(
                label: 'Loans',
                icon: Icons.account_balance_wallet_rounded,
                onTap: () => _switchTab(context, 2),
              ),
              _DrawerItem(
                label: 'Live Chat',
                icon: Icons.chat_bubble_rounded,
                onTap: () => _switchTab(context, 3),
              ),
              _DrawerItem(
                label: 'Profile',
                icon: Icons.person_rounded,
                onTap: () => _switchTab(context, 4),
              ),
              _DrawerItem(
                label: 'Notifications',
                icon: Icons.notifications_none_rounded,
                onTap: () {
                  Navigator.of(context).pop();
                  Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => const NotificationsScreen(),
                    ),
                  );
                },
              ),
              _DrawerItem(
                label: 'KYC Verification',
                icon: Icons.verified_user_rounded,
                onTap: () {
                  Navigator.of(context).pop();
                  Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => const FaydaVerificationScreen(),
                    ),
                  );
                },
              ),
              _DrawerItem(
                label: 'Security Settings',
                icon: Icons.lock_rounded,
                onTap: () {
                  Navigator.of(context).pop();
                  Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => const SettingsScreen(),
                    ),
                  );
                },
              ),
              _DrawerItem(
                label: 'Help & Support',
                icon: Icons.help_outline_rounded,
                onTap: () {
                  Navigator.of(context).pop();
                  Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => const HelpSupportScreen(),
                    ),
                  );
                },
              ),
              _DrawerItem(
                label: 'About',
                icon: Icons.info_outline_rounded,
                onTap: () {
                  Navigator.of(context).pop();
                  showAboutDialog(
                    context: context,
                    applicationName: 'Tsedey Bank',
                    applicationVersion: '0.1.0',
                    children: const [
                      Text(
                        'Simple Ethiopian banking-style mobile experience for members, KYC, loans, and notifications.',
                      ),
                    ],
                  );
                },
              ),
              const Spacer(),
              Padding(
                padding: const EdgeInsets.all(16),
                child: FilledButton.icon(
                  onPressed: () {
                    Navigator.of(context).pop();
                    controller.logout();
                  },
                  icon: const Icon(Icons.logout_rounded),
                  label: const Text('Logout'),
                ),
              ),
            ],
          ),
        ),
      ),
      body: SafeArea(
        child: AnimatedSwitcher(
          duration: const Duration(milliseconds: 220),
          child: KeyedSubtree(
            key: ValueKey(currentTab.label),
            child: currentTab.screen,
          ),
        ),
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        selectedItemColor: _shellPrimary,
        unselectedItemColor: _shellMuted,
        type: BottomNavigationBarType.fixed,
        items: [
          for (final tab in tabs)
            BottomNavigationBarItem(
              icon: Icon(tab.icon),
              label: tab.label,
            ),
        ],
        onTap: (index) {
          controller.markInteraction();
          setState(() {
            _currentIndex = index;
          });
        },
      ),
    );
  }

  List<_MemberTab> _buildTabs(MemberSession session) {
    return [
      _MemberTab(
        label: 'Home',
        icon: Icons.home_rounded,
        screen: HomeDashboardScreen(session: session),
      ),
      const _MemberTab(
        label: 'Payments',
        icon: Icons.payments_rounded,
        screen: PaymentsScreen(),
      ),
      const _MemberTab(
        label: 'Loans',
        icon: Icons.account_balance_wallet_rounded,
        screen: MyLoansScreen(),
      ),
      const _MemberTab(
        label: 'Live Chat',
        icon: Icons.chat_bubble_rounded,
        screen: SupportHomeScreen(),
      ),
      _MemberTab(
        label: 'Profile',
        icon: Icons.person_rounded,
        screen: ProfileScreen(session: session),
      ),
    ];
  }

  void _switchTab(BuildContext context, int index) {
    AppScope.of(context).markInteraction();
    Navigator.of(context).pop();
    setState(() {
      _currentIndex = index;
    });
  }
}

class _MemberTab {
  const _MemberTab({
    required this.label,
    required this.icon,
    required this.screen,
  });

  final String label;
  final IconData icon;
  final Widget screen;
}

class _DrawerItem extends StatelessWidget {
  const _DrawerItem({
    required this.label,
    required this.icon,
    required this.onTap,
  });

  final String label;
  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return ListTile(
      leading: Icon(icon, color: _shellPrimary),
      title: Text(label),
      onTap: onTap,
    );
  }
}
