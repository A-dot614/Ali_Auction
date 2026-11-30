import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';
import '../auth/auth_provider.dart';

class DashboardScreen extends StatefulWidget {
  const DashboardScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<DashboardScreen> createState() => _DashboardScreenState();
}

class _DashboardScreenState extends State<DashboardScreen> {
  late Future<BuyerDashboard> _dashboard;

  @override
  void initState() {
    super.initState();
    _dashboard = widget.endpoints.dashboard();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.dashboard();
    if (mounted) {
      setState(() {
        _dashboard = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {
      // FutureBuilder renders the error; do not let RefreshIndicator throw.
    }
  }

  @override
  Widget build(BuildContext context) {
    final user = context.watch<AuthProvider>().user;

    return Scaffold(
      appBar: AppBar(title: const Text('My dashboard')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<BuyerDashboard>(
          future: _dashboard,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your dashboard…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load your dashboard.'),
                _refresh,
              );
            }

            final data = snapshot.data;
            if (data == null) {
              return emptyState(
                'No dashboard data is available yet.',
                actionLabel: 'Try again',
                onAction: _refresh,
              );
            }

            return SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  HouseHeroBanner(
                    eyebrow: 'Buyer workspace',
                    title: 'Welcome back${user == null ? '' : ', ${user.name}'}',
                    subtitle: 'Your live bidding momentum, watchlist and order overview.',
                  ),
                  const SizedBox(height: 16),
                  metricTable(context, [
                    MapEntry('Active bids', '${data.activeBids}'),
                    MapEntry('Leading bids', '${data.leadingBids}'),
                    MapEntry('Won auctions', '${data.wonAuctions}'),
                    MapEntry('Orders', '${data.orders}'),
                    MapEntry('Awaiting payment', '${data.awaitingPayment}'),
                    MapEntry('Unread notifications', '${data.unreadNotifications}'),
                    MapEntry('Watchlist', '${data.watchlistCount}'),
                  ]),
                  const SizedBox(height: 20),
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(18),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('Shortcuts', style: Theme.of(context).textTheme.titleLarge),
                          const SizedBox(height: 12),
                          Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: [
                              _shortcut(context, Icons.bookmark_border, 'Watchlist', '/watchlist'),
                              _shortcut(
                                  context, Icons.history, 'Recently viewed', '/recently-viewed'),
                              _shortcut(context, Icons.notifications_none, 'Notifications',
                                  '/notifications'),
                              _shortcut(context, Icons.gavel, 'My bids', '/my-bids'),
                              _shortcut(context, Icons.receipt_long, 'My orders', '/orders'),
                              if (user != null && user.canAccessSellerArea)
                                _shortcut(context, Icons.storefront_outlined, 'Seller centre',
                                    '/seller/profile'),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _shortcut(BuildContext context, IconData icon, String label, String route) => Semantics(
        button: true,
        label: label,
        child: ActionChip(
          avatar: Icon(icon, size: 20),
          label: Text(label),
          onPressed: () => Navigator.of(context).pushNamed(route),
        ),
      );
}
