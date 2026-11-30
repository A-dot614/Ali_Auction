import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';

class SellerAuctionsScreen extends StatefulWidget {
  const SellerAuctionsScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<SellerAuctionsScreen> createState() => _SellerAuctionsScreenState();
}

class _SellerAuctionsScreenState extends State<SellerAuctionsScreen> {
  static const filters = <String, String>{
    '': 'All',
    'scheduled': 'Scheduled',
    'active': 'Active',
    'ended': 'Ended',
    'sold': 'Sold',
    'cancelled': 'Cancelled',
  };

  late Future<List<Auction>> _items;
  String _status = '';

  @override
  void initState() {
    super.initState();
    _items = widget.endpoints.sellerAuctions();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.sellerAuctions(
      status: _status.isEmpty ? null : _status,
    );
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
      appBar: AppBar(title: const Text('My auctions')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Auction>>(
          future: _items,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your auctions…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load your auctions.'),
                _refresh,
              );
            }

            final auctions = snapshot.data ?? const <Auction>[];
            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              children: [
                DropdownButtonFormField<String>(
                  initialValue: _status,
                  isExpanded: true,
                  decoration: const InputDecoration(labelText: 'Status', isDense: true),
                  items: filters.entries
                      .map((entry) =>
                          DropdownMenuItem(value: entry.key, child: Text(entry.value)))
                      .toList(),
                  onChanged: (value) {
                    setState(() {
                      _status = value ?? '';
                      _items = widget.endpoints.sellerAuctions(
                        status: _status.isEmpty ? null : _status,
                      );
                    });
                  },
                ),
                const SizedBox(height: 16),
                if (auctions.isEmpty)
                  emptyState('No auctions match this status.', icon: Icons.gavel)
                else
                  for (final auction in auctions)
                    Card(
                      child: ListTile(
                        leading: const Icon(Icons.gavel),
                        title: Text(auction.listing?.title ?? 'Auction #${auction.id}'),
                        subtitle: Text(
                          '${formatMinor(auction.currentPriceMinor, auction.currency)} · '
                          '${auction.bidCount ?? 0} bids · ${auction.status}',
                        ),
                        onTap: () => Navigator.of(context).pushNamed(
                          '/auction',
                          arguments: auction,
                        ),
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
