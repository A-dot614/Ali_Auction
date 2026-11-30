import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';

class SellerShipmentScreen extends StatefulWidget {
  const SellerShipmentScreen({
    super.key,
    required this.endpoints,
    required this.orderId,
    this.shipmentId,
  });

  final Endpoints endpoints;
  final int orderId;
  final int? shipmentId;

  @override
  State<SellerShipmentScreen> createState() => _SellerShipmentScreenState();
}

class _SellerShipmentScreenState extends State<SellerShipmentScreen> {
  static const statuses = <String>[
    'pending',
    'packed',
    'shipped',
    'in_transit',
    'delivered',
  ];

  late Future<List<Shipment>> _shipments;
  final _formKey = GlobalKey<FormState>();
  final _carrier = TextEditingController();
  final _tracking = TextEditingController();
  String _status = 'shipped';
  bool _isSaving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _shipments = widget.endpoints.shipments(widget.orderId);
  }

  @override
  void dispose() {
    _carrier.dispose();
    _tracking.dispose();
    super.dispose();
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

  void _prefill(Shipment shipment) {
    if (widget.shipmentId != shipment.id) return;
    _carrier.text = shipment.carrier;
    _tracking.text = shipment.trackingNumber ?? '';
    _status = statuses.contains(shipment.status) ? shipment.status : 'shipped';
  }

  Future<void> _save() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isSaving = true;
      _error = null;
    });

    try {
      if (widget.shipmentId != null) {
        await widget.endpoints.updateShipment(
          widget.shipmentId!,
          carrier: _carrier.text.trim(),
          trackingNumber: _tracking.text.trim().isEmpty ? null : _tracking.text.trim(),
          status: _status,
        );
      } else {
        await widget.endpoints.createShipment(
          widget.orderId,
          carrier: _carrier.text.trim(),
          trackingNumber: _tracking.text.trim().isEmpty ? null : _tracking.text.trim(),
          status: _status,
        );
      }
      await _refresh();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Shipment saved. The buyer will be notified.')),
        );
        Navigator.of(context).pop();
      }
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = apiMessage(error, 'Unable to save this shipment.'));
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text(widget.shipmentId == null
            ? 'Add shipment · Order #${widget.orderId}'
            : 'Edit shipment #${widget.shipmentId}'),
      ),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Shipment>>(
          future: _shipments,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading shipments…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load shipments.'),
                _refresh,
              );
            }

            final shipments = snapshot.data ?? const <Shipment>[];
            for (final shipment in shipments) {
              _prefill(shipment);
            }

            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(20),
              children: [
                Text('Recorded shipments', style: Theme.of(context).textTheme.titleMedium),
                if (shipments.isEmpty)
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 12),
                    child: Text('No shipment recorded yet.'),
                  ),
                for (final shipment in shipments)
                  Card(
                    child: ListTile(
                      leading: const Icon(Icons.local_shipping_outlined),
                      title: Text('${shipment.carrier} · ${shipment.status}'),
                      subtitle: Text(
                        'Tracking: ${shipment.trackingNumber ?? 'none'} · '
                        'Shipped: ${shipment.shippedAt ?? 'not recorded'} · '
                        'Delivered: ${shipment.deliveredAt ?? 'not recorded'}',
                      ),
                      trailing: Semantics(
                        button: true,
                        label: 'Edit shipment ${shipment.id}',
                        child: IconButton(
                          icon: const Icon(Icons.edit_outlined),
                          tooltip: 'Edit shipment',
                          onPressed: () => Navigator.of(context).pushReplacementNamed(
                            '/seller/shipment',
                            arguments: <String, dynamic>{
                              'orderId': widget.orderId,
                              'shipmentId': shipment.id,
                            },
                          ),
                        ),
                      ),
                    ),
                  ),
                const Divider(height: 32),
                Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text(
                        widget.shipmentId == null ? 'Add a shipment' : 'Edit shipment',
                        style: Theme.of(context).textTheme.titleMedium,
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _carrier,
                        decoration: const InputDecoration(labelText: 'Carrier'),
                        validator: (value) => value == null || value.trim().isEmpty
                            ? 'Enter a carrier.'
                            : null,
                      ),
                      const SizedBox(height: 16),
                      TextFormField(
                        controller: _tracking,
                        decoration: const InputDecoration(labelText: 'Tracking number (optional)'),
                      ),
                      const SizedBox(height: 16),
                      DropdownButtonFormField<String>(
                        initialValue: _status,
                        isExpanded: true,
                        decoration: const InputDecoration(labelText: 'Status'),
                        items: statuses
                            .map((status) =>
                                DropdownMenuItem(value: status, child: Text(status)))
                            .toList(),
                        onChanged: (value) => setState(() => _status = value ?? 'shipped'),
                      ),
                      const SizedBox(height: 8),
                      const Text(
                        'Tracking details are entered manually. No carrier event is '
                        'fetched or invented by this app.',
                      ),
                      if (_error != null) ...[
                        const SizedBox(height: 12),
                        Text(_error!,
                            style: TextStyle(color: Theme.of(context).colorScheme.error)),
                      ],
                      const SizedBox(height: 20),
                      FilledButton(
                        onPressed: _isSaving ? null : _save,
                        child: _isSaving
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : const Text('Save shipment'),
                      ),
                    ],
                  ),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}
