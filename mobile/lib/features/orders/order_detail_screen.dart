import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';

class OrderDetailScreen extends StatefulWidget {
  const OrderDetailScreen({super.key, required this.orderId, required this.endpoints});

  final int orderId;
  final Endpoints endpoints;

  @override
  State<OrderDetailScreen> createState() => _OrderDetailScreenState();
}

class _OrderDetailScreenState extends State<OrderDetailScreen> {
  late Future<Order> _order;
  late Future<List<Shipment>> _shipments;
  String? _error;
  String? _checkoutUrl;
  bool _isCheckingOut = false;

  @override
  void initState() {
    super.initState();
    _order = widget.endpoints.order(widget.orderId);
    _shipments = widget.endpoints.shipments(widget.orderId);
  }

  Future<void> _refresh() async {
    final order = widget.endpoints.order(widget.orderId);
    final shipments = widget.endpoints.shipments(widget.orderId);
    if (mounted) {
      setState(() {
        _order = order;
        _shipments = shipments;
        _error = null;
      });
    }
    try {
      await Future.wait([order, shipments]);
    } on ApiException catch (_) {
      // Branch widgets show the error; pull-to-refresh completes normally.
    }
  }

  Future<void> _checkout() async {
    setState(() {
      _isCheckingOut = true;
      _error = null;
      _checkoutUrl = null;
    });

    try {
      final result = await widget.endpoints.checkout(widget.orderId);
      if (mounted) setState(() => _checkoutUrl = result['checkout_url']);
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } finally {
      if (mounted) setState(() => _isCheckingOut = false);
    }
  }

  Future<void> _copyLink() async {
    final url = _checkoutUrl;
    if (url == null || url.isEmpty) return;

    try {
      await Clipboard.setData(ClipboardData(text: url));
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Checkout link copied to clipboard.')),
        );
      }
    } catch (_) {
      // Clipboard is unavailable on some platforms/test bindings; the URL
      // remains selectable on screen so it can still be copied manually.
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Select the link below to copy it manually.')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Order detail'),
        actions: [
          Semantics(
            button: true,
            label: 'Shipment tracking',
            child: IconButton(
              icon: const Icon(Icons.local_shipping_outlined),
              tooltip: 'Shipment tracking',
              onPressed: () => Navigator.of(context).pushNamed(
                '/shipments',
                arguments: widget.orderId,
              ),
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<Order>(
          future: _order,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading order…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load this order.'),
                _refresh,
              );
            }

            final order = snapshot.data;
            if (order == null) {
              return emptyState('Order not found.', actionLabel: 'Try again', onAction: _refresh);
            }

            final canCheckout = order.status == 'awaiting_payment';

            return SingleChildScrollView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    formatMinor(order.totalMinor, order.currency),
                    style: Theme.of(context).textTheme.headlineMedium,
                  ),
                  const SizedBox(height: 8),
                  Text('Reference: ${order.trackingReference}'),
                  Text('Order status: ${order.status}'),
                  Text('Payment status: ${order.paymentStatus}'),
                  if (order.shippingStatus != null)
                    Text('Shipping status: ${order.shippingStatus}'),
                  Text('Placed: ${order.createdAt}'),
                  const SizedBox(height: 24),
                  Text('Shipment tracking', style: Theme.of(context).textTheme.titleMedium),
                  const SizedBox(height: 8),
                  _shipmentTimeline(context),
                  const SizedBox(height: 20),
                  if (canCheckout)
                    FilledButton(
                      onPressed: _isCheckingOut ? null : _checkout,
                      child: _isCheckingOut
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(strokeWidth: 2),
                            )
                          : const Text('Start secure checkout'),
                    ),
                  if (!canCheckout)
                    const Text(
                      'This order is not awaiting payment. Payment status is set by the provider, not by this app.',
                    ),
                  if (_error != null) ...[
                    const SizedBox(height: 12),
                    Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                  ],
                  if (_checkoutUrl != null && _checkoutUrl!.isNotEmpty) ...[
                    const SizedBox(height: 20),
                    Text('Open this secure URL to complete payment:',
                        style: Theme.of(context).textTheme.titleSmall),
                    const SizedBox(height: 8),
                    SelectableText(_checkoutUrl!),
                    const SizedBox(height: 8),
                    OutlinedButton.icon(
                      onPressed: _copyLink,
                      icon: const Icon(Icons.copy),
                      label: const Text('Copy link'),
                    ),
                  ],
                  const Divider(height: 32),
                  FilledButton.tonal(
                    onPressed: () => Navigator.of(context).pushNamed(
                      '/disputes/new',
                      arguments: order.id,
                    ),
                    child: const Text('Report a problem / open a dispute'),
                  ),
                ],
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _shipmentTimeline(BuildContext context) {
    return FutureBuilder<List<Shipment>>(
      future: _shipments,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return Row(
            children: [
              Expanded(
                child: Text(apiMessage(snapshot.error!, 'Unable to load shipments.')),
              ),
              TextButton(
                onPressed: () {
                  setState(() {
                  _shipments = widget.endpoints.shipments(widget.orderId);
                });
                },
                child: const Text('Retry'),
              ),
            ],
          );
        }

        final shipments = snapshot.data ?? const <Shipment>[];
        if (shipments.isEmpty) {
          return const Text('No shipment has been recorded for this order yet.');
        }

        return Column(
          children: shipments.map((shipment) {
            return Card(
              child: ListTile(
                leading: const Icon(Icons.local_shipping_outlined),
                title: Text('${shipment.carrier} · ${shipment.status}'),
                subtitle: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(shipment.trackingNumber == null || shipment.trackingNumber!.isEmpty
                        ? 'No tracking number supplied'
                        : 'Tracking: ${shipment.trackingNumber}'),
                    if (shipment.shippedAt != null) Text('Shipped: ${shipment.shippedAt}'),
                    if (shipment.deliveredAt != null) Text('Delivered: ${shipment.deliveredAt}'),
                    if (shipment.createdAt != null) Text('Recorded: ${shipment.createdAt}'),
                  ],
                ),
              ),
            );
          }).toList(),
        );
      },
    );
  }
}
