import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';

class SellerDashboardScreen extends StatefulWidget {
  const SellerDashboardScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<SellerDashboardScreen> createState() => _SellerDashboardScreenState();
}

class _SellerDashboardScreenState extends State<SellerDashboardScreen> {
  late Future<_SellerData> _data;

  @override
  void initState() {
    super.initState();
    _data = _load();
  }

  Future<_SellerData> _load() async {
    final results = await Future.wait([
      widget.endpoints.sellerDashboard(),
      widget.endpoints.sellerAnalytics(),
    ]);
    return _SellerData(results[0] as SellerDashboard, results[1] as SellerAnalytics);
  }

  Future<void> _refresh() async {
    final future = _load();
    if (mounted) {
      setState(() {
        _data = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Seller dashboard')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<_SellerData>(
          future: _data,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your seller dashboard…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load seller metrics.'),
                _refresh,
              );
            }

            final data = snapshot.data;
            if (data == null) {
              return emptyState('No seller metrics are available.',
                  actionLabel: 'Try again', onAction: _refresh);
            }

            final metrics = data.dashboard;
            final analytics = data.analytics;

            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              children: [
                const HouseHeroBanner(
                  eyebrow: 'Seller workspace',
                  title: 'Store performance',
                  subtitle: 'Listings, auction momentum and settlement readiness.',
                ),
                const SizedBox(height: 18),
                Text('Overview', style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 12),
                metricTable(context, [
                  MapEntry('Listings', '${metrics.listings}'),
                  MapEntry('Published listings', '${metrics.publishedListings}'),
                  MapEntry('Pending listings', '${metrics.pendingListings}'),
                  MapEntry('Active auctions', '${metrics.activeAuctions}'),
                  MapEntry('Ended auctions', '${metrics.endedAuctions}'),
                  MapEntry('Sold auctions', '${metrics.soldAuctions}'),
                  MapEntry('Bids received', '${metrics.bidsReceived}'),
                  MapEntry('Unique bidders', '${metrics.uniqueBidders}'),
                  MapEntry('Orders', '${metrics.orders}'),
                  MapEntry('GMV', formatMinor(metrics.gmvMinor, 'CAD')),
                  MapEntry('Pending payout', formatMinor(metrics.pendingPayoutMinor, 'CAD')),
                ]),
                const SizedBox(height: 20),
                Text('Analytics', style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 12),
                metricTable(context, [
                  MapEntry(
                    'Sell-through rate',
                    '${(analytics.sellThroughRate * 100).toStringAsFixed(1)}%',
                  ),
                ]),
                const SizedBox(height: 12),
                Text('Sales by month', style: Theme.of(context).textTheme.titleMedium),
                if (analytics.salesByMonth.isEmpty)
                  const Text('No paid orders recorded yet.')
                else
                  metricTable(
                    context,
                    analytics.salesByMonth
                        .map((sale) => MapEntry(
                              sale.month,
                              '${sale.orders} orders · ${formatMinor(sale.totalMinor, 'CAD')}',
                            ))
                        .toList(),
                  ),
                const SizedBox(height: 12),
                Text('Top listings', style: Theme.of(context).textTheme.titleMedium),
                if (analytics.topListings.isEmpty)
                  const Text('No listings with bids yet.')
                else
                  metricTable(
                    context,
                    analytics.topListings
                        .map((listing) => MapEntry(
                              listing.title,
                              '${listing.bidCount} bids · '
                              '${formatMinor(listing.hammerPriceMinor, 'CAD')}',
                            ))
                        .toList(),
                  ),
                const SizedBox(height: 20),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).pushNamed('/seller/listings'),
                  icon: const Icon(Icons.inventory_2_outlined),
                  label: const Text('My listings'),
                ),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).pushNamed('/seller/orders'),
                  icon: const Icon(Icons.local_shipping_outlined),
                  label: const Text('My orders and shipping'),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}

class _SellerData {
  const _SellerData(this.dashboard, this.analytics);

  final SellerDashboard dashboard;
  final SellerAnalytics analytics;
}
