import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';

class SellerOrdersScreen extends StatefulWidget {
  const SellerOrdersScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<SellerOrdersScreen> createState() => _SellerOrdersScreenState();
}

class _SellerOrdersScreenState extends State<SellerOrdersScreen> {
  late Future<List<Order>> _orders;

  @override
  void initState() {
    super.initState();
    _orders = widget.endpoints.sellerOrders();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.sellerOrders();
    if (mounted) {
      setState(() {
        _orders = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Seller orders')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Order>>(
          future: _orders,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your seller orders…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load seller orders.'),
                _refresh,
              );
            }

            final orders = snapshot.data ?? const <Order>[];
            if (orders.isEmpty) {
              return emptyState('No orders for your listings yet.', icon: Icons.receipt_long);
            }

            return ListView.builder(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: orders.length,
              itemBuilder: (context, index) {
                final order = orders[index];
                return Card(
                  child: ListTile(
                    leading: const Icon(Icons.local_shipping_outlined),
                    title: Text('Order #${order.trackingReference}'),
                    subtitle: Text(
                      '${order.status} · Payment: ${order.paymentStatus}'
                      '${order.shippingStatus == null ? '' : ' · Shipping: ${order.shippingStatus}'}',
                    ),
                    trailing: Text(formatMinor(order.totalMinor, order.currency)),
                    onTap: () => Navigator.of(context).pushNamed(
                      '/seller/shipment',
                      arguments: <String, dynamic>{'orderId': order.id},
                    ),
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
