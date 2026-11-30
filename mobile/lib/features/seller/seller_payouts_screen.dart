import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';

class SellerPayoutsScreen extends StatefulWidget {
  const SellerPayoutsScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<SellerPayoutsScreen> createState() => _SellerPayoutsScreenState();
}

class _SellerPayoutsScreenState extends State<SellerPayoutsScreen> {
  late Future<List<Payout>> _items;

  @override
  void initState() {
    super.initState();
    _items = widget.endpoints.sellerPayouts();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.sellerPayouts();
    if (mounted) {
      setState(() {
        _items = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Payouts')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Payout>>(
          future: _items,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading payouts…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load payouts.'),
                _refresh,
              );
            }

            final payouts = snapshot.data ?? const <Payout>[];
            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              children: [
                const Card(
                  child: Padding(
                    padding: EdgeInsets.all(16),
                    child: Text(
                      'Payout rows are created by the financial system and are shown '
                      'read-only. This app cannot release or approve a payout.',
                    ),
                  ),
                ),
                if (payouts.isEmpty)
                  emptyState('No payouts have been recorded yet.', icon: Icons.payments_outlined)
                else
                  for (final payout in payouts)
                    Card(
                      child: ListTile(
                        leading: const Icon(Icons.payments_outlined),
                        title: Text(formatMinor(payout.amountMinor, payout.currency)),
                        subtitle: Text('${payout.status} · ${payout.createdAt}'),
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
