import 'package:material_ui/material_ui.dart';

import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';

class OrdersScreen extends StatefulWidget {
  const OrdersScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<OrdersScreen> createState() => _OrdersScreenState();
}

class _OrdersScreenState extends State<OrdersScreen> {
  late Future<List<Order>> _orders;

  @override
  void initState() {
    super.initState();
    _orders = widget.endpoints.orders();
  }

  Future<void> _refresh() async {
    setState(() {
      _orders = widget.endpoints.orders();
    });
    await _orders;
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My orders')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Order>>(
          future: _orders,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your orders…');
            }

            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load your orders.'),
                _refresh,
              );
            }

            final orders = snapshot.data ?? const [];

            if (orders.isEmpty) {
              return emptyState('You have no orders yet.', icon: Icons.receipt_long_outlined);
            }

            return ListView.separated(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: orders.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final order = orders[index];

                return Card(
                  child: ListTile(
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                    title: Text(
                      'Order #${order.trackingReference}',
                      style: AppTheme.displayStyle(size: 17),
                    ),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Wrap(
                        spacing: 6,
                        runSpacing: 6,
                        children: [
                          HouseStatusBadge(status: order.status),
                          HouseStatusBadge(status: order.paymentStatus),
                        ],
                      ),
                    ),
                    trailing: Text(
                      formatMinor(order.totalMinor, order.currency),
                      style: AppTheme.displayStyle(size: 18, weight: FontWeight.w700)
                          .copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
                    ),
                    onTap: () => Navigator.of(context).pushNamed('/order', arguments: order.id),
                  ),
                );
              },
            );
          },
        ),
      ),
    );
  }
}
