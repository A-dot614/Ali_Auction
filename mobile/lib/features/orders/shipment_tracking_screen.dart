import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';

class ShipmentTrackingScreen extends StatefulWidget {
  const ShipmentTrackingScreen({
    super.key,
    required this.orderId,
    required this.endpoints,
  });

  final int orderId;
  final Endpoints endpoints;

  @override
  State<ShipmentTrackingScreen> createState() => _ShipmentTrackingScreenState();
}

class _ShipmentTrackingScreenState extends State<ShipmentTrackingScreen> {
  late Future<List<Shipment>> _shipments;

  @override
  void initState() {
    super.initState();
    _shipments = widget.endpoints.shipments(widget.orderId);
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.shipments(widget.orderId);
    if (mounted) {
      setState(() {
        _shipments = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Shipment tracking · Order #${widget.orderId}')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Shipment>>(
          future: _shipments,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading shipment tracking…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load shipment tracking.'),
                _refresh,
              );
            }

            final shipments = snapshot.data ?? const <Shipment>[];
            if (shipments.isEmpty) {
              return emptyState(
                'No shipment has been recorded. Carrier events are only shown when '
                'the seller records them.',
                icon: Icons.local_shipping_outlined,
              );
            }

            return ListView.builder(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: shipments.length,
              itemBuilder: (context, index) {
                final shipment = shipments[index];
                return Card(
                  child: ListTile(
                    leading: const Icon(Icons.local_shipping_outlined),
                    title: Text('${shipment.carrier} · ${shipment.status}'),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          shipment.trackingNumber == null || shipment.trackingNumber!.isEmpty
                              ? 'No tracking number supplied'
                              : 'Tracking: ${shipment.trackingNumber}',
                        ),
                        if (shipment.shippedAt != null) Text('Shipped: ${shipment.shippedAt}'),
                        if (shipment.deliveredAt != null)
                          Text('Delivered: ${shipment.deliveredAt}'),
                        if (shipment.createdAt != null) Text('Recorded: ${shipment.createdAt}'),
                      ],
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
