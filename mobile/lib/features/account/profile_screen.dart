import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../../core/theme/app_theme.dart';
import '../../core/widgets/house_widgets.dart';
import '../auth/auth_provider.dart';

class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  bool _isLoggingOut = false;

  Future<void> _logout() async {
    if (_isLoggingOut) return;
    setState(() => _isLoggingOut = true);
    try {
      await context.read<AuthProvider>().logout();
      if (mounted) {
        Navigator.of(context).popUntil((route) => route.isFirst);
      }
    } catch (_) {
      // A failed logout must not crash the screen; the provider clears local
      // state itself, and the button is re-enabled below.
    } finally {
      // A failed logout must not leave the button permanently disabled.
      if (mounted) setState(() => _isLoggingOut = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auth = context.watch<AuthProvider>();
    final user = auth.user;

    return Scaffold(
      appBar: AppBar(title: const Text('My profile')),
      body: RefreshIndicator(
        onRefresh: () => auth.refresh(),
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(20),
          child: user == null
              ? const Padding(
                  padding: EdgeInsets.only(top: 80),
                  child: Center(child: Text('Not logged in.')),
                )
              : Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Container(
                      decoration: BoxDecoration(
                        color: AppColors.ink,
                        borderRadius: BorderRadius.circular(22),
                        border: Border.all(color: AppColors.ink700),
                      ),
                      padding: const EdgeInsets.all(20),
                      child: Row(
                        children: [
                          CircleAvatar(
                            radius: 28,
                            backgroundColor: AppColors.brass,
                            child: Text(
                              user.name.isEmpty ? 'A' : user.name.substring(0, 1).toUpperCase(),
                              style: AppTheme.displayStyle(
                                size: 24,
                                weight: FontWeight.w700,
                                color: AppColors.ink,
                              ),
                            ),
                          ),
                          const SizedBox(width: 14),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  user.name,
                                  style: AppTheme.displayStyle(
                                    size: 22,
                                    color: AppColors.cream,
                                  ),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  user.email,
                                  style: TextStyle(
                                    fontSize: 13,
                                    color: AppColors.cream.withValues(alpha: 0.7),
                                  ),
                                ),
                                const SizedBox(height: 8),
                                HouseStatusBadge(status: user.status),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    Card(
                      child: Column(
                        children: [
                          ListTile(
                            leading: const Icon(Icons.person_outline),
                            title: const Text('Name'),
                            subtitle: Text(user.name),
                          ),
                          const Divider(height: 1),
                          ListTile(
                            leading: const Icon(Icons.email_outlined),
                            title: const Text('Email'),
                            subtitle: Text(user.email),
                          ),
                          const Divider(height: 1),
                          ListTile(
                            leading: const Icon(Icons.phone_outlined),
                            title: const Text('Phone'),
                            subtitle: Text(user.phone ?? 'Not provided'),
                          ),
                          const Divider(height: 1),
                          ListTile(
                            leading: const Icon(Icons.place_outlined),
                            title: const Text('Province'),
                            subtitle: Text(user.provinceCode ?? 'Not provided'),
                          ),
                          const Divider(height: 1),
                          ListTile(
                            leading: const Icon(Icons.verified_user_outlined),
                            title: const Text('Account status'),
                            subtitle: Text(user.status),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                    OutlinedButton.icon(
                      onPressed: () => Navigator.of(context).pushNamed(
                            '/verify-email',
                            arguments: {'email': user.email},
                          ),
                      icon: const Icon(Icons.mark_email_read_outlined),
                      label: const Text('Verify email'),
                    ),
                    const SizedBox(height: 8),
                    OutlinedButton.icon(
                      onPressed: () => Navigator.of(context).pushNamed('/mfa/settings'),
                      icon: const Icon(Icons.shield_outlined),
                      label: const Text('Two-factor authentication'),
                    ),
                    const SizedBox(height: 8),
                    FilledButton.tonal(
                      onPressed: () => Navigator.of(context).pushNamed('/profile/edit'),
                      child: const Text('Edit profile'),
                    ),
                    const SizedBox(height: 16),
                    OutlinedButton.icon(
                      onPressed: () => Navigator.of(context).pushNamed('/dashboard'),
                      icon: const Icon(Icons.dashboard_outlined),
                      label: const Text('My dashboard'),
                    ),
                    const SizedBox(height: 8),
                    OutlinedButton.icon(
                      onPressed: () => Navigator.of(context).pushNamed('/watchlist'),
                      icon: const Icon(Icons.bookmark_border),
                      label: const Text('Watchlist'),
                    ),
                    const SizedBox(height: 8),
                    OutlinedButton.icon(
                      onPressed: () => Navigator.of(context).pushNamed('/notifications'),
                      icon: const Icon(Icons.notifications_none),
                      label: const Text('Notifications'),
                    ),
                    const SizedBox(height: 8),
                    OutlinedButton.icon(
                      onPressed: () => Navigator.of(context).pushNamed('/recently-viewed'),
                      icon: const Icon(Icons.history),
                      label: const Text('Recently viewed'),
                    ),
                    if (user.canAccessSellerArea) ...[
                      const Divider(),
                      Text('Seller tools', style: Theme.of(context).textTheme.titleMedium),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        onPressed: () => Navigator.of(context).pushNamed('/seller/profile'),
                        icon: const Icon(Icons.storefront_outlined),
                        label: const Text('Seller profile and onboarding'),
                      ),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        onPressed: () => Navigator.of(context).pushNamed('/seller/dashboard'),
                        icon: const Icon(Icons.analytics_outlined),
                        label: const Text('Seller dashboard'),
                      ),
                      const SizedBox(height: 8),
                      OutlinedButton.icon(
                        onPressed: () => Navigator.of(context).pushNamed('/seller/orders'),
                        icon: const Icon(Icons.local_shipping_outlined),
                        label: const Text('Seller orders'),
                      ),
                    ],
                    const Divider(),
                    const SizedBox(height: 8),
                    FilledButton.tonal(
                      onPressed: _isLoggingOut ? null : _logout,
                      child: _isLoggingOut
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Text('Log out'),
                    ),
                  ],
                ),
        ),
      ),
    );
  }
}
