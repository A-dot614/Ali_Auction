import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';

class MyBidsScreen extends StatefulWidget {
  const MyBidsScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<MyBidsScreen> createState() => _MyBidsScreenState();
}

class _MyBidsScreenState extends State<MyBidsScreen> {
  late Future<List<MyBid>> _bids;

  @override
  void initState() {
    super.initState();
    _bids = widget.endpoints.myBids();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.myBids();
    if (mounted) {
      setState(() {
        _bids = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('My bids')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<MyBid>>(
          future: _bids,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your bids…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load your bids.'),
                _refresh,
              );
            }

            final bids = snapshot.data ?? const <MyBid>[];
            if (bids.isEmpty) {
              return emptyState('You have not placed any bids yet.', icon: Icons.gavel);
            }

            return ListView.separated(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: bids.length,
              separatorBuilder: (_, __) => const SizedBox(height: 12),
              itemBuilder: (context, index) {
                final bid = bids[index];

                return Card(
                  child: ListTile(
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    title: Text(
                      bid.listingTitle ?? 'Auction #${bid.auctionId}',
                      style: AppTheme.displayStyle(size: 17),
                    ),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${formatMinor(bid.amountMinor, bid.currency)} · '
                            '${bid.bidType == 'proxy' ? 'Automatic maximum' : 'Manual bid'}',
                            style: const TextStyle(
                              fontWeight: FontWeight.w600,
                              fontFeatures: [FontFeature.tabularFigures()],
                            ),
                          ),
                          const SizedBox(height: 6),
                          Wrap(
                            spacing: 6,
                            runSpacing: 6,
                            children: [
                              if (bid.isLeading) const HouseStatusBadge(status: 'leading'),
                              HouseStatusBadge(status: bid.auctionStatus),
                            ],
                          ),
                        ],
                      ),
                    ),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => Navigator.of(context).pushNamed(
                      '/auction',
                      // Pass the id: the detail screen fetches a fresh snapshot
                      // if the row does not carry a full auction object.
                      arguments: bid.auctionId,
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
