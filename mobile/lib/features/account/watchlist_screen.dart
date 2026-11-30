import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';

class WatchlistScreen extends StatefulWidget {
  const WatchlistScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<WatchlistScreen> createState() => _WatchlistScreenState();
}

class _WatchlistScreenState extends State<WatchlistScreen> {
  late Future<List<Auction>> _items;
  final Set<int> _removing = {};

  @override
  void initState() {
    super.initState();
    _items = widget.endpoints.watchlist();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.watchlist();
    if (mounted) {
      setState(() {
        _items = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  Future<void> _remove(Auction auction) async {
    setState(() => _removing.add(auction.id));
    try {
      await widget.endpoints.removeFromWatchlist(auction.id);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Removed from your watchlist.')),
        );
      }
      await _refresh();
    } on ApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(apiMessage(error, 'Unable to remove this auction.'))),
        );
      }
    } finally {
      if (mounted) setState(() => _removing.remove(auction.id));
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Watchlist')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Auction>>(
          future: _items,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your watchlist…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load your watchlist.'),
                _refresh,
              );
            }

            final auctions = snapshot.data ?? const <Auction>[];
            if (auctions.isEmpty) {
              return emptyState(
                'Your watchlist is empty. Save an auction from its detail page.',
                icon: Icons.bookmark_border,
              );
            }

            return ListView.separated(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: auctions.length,
              separatorBuilder: (_, __) => const SizedBox(height: 14),
              itemBuilder: (context, index) {
                final auction = auctions[index];
                final listing = auction.listing;
                final isRemoving = _removing.contains(auction.id);

                return AuctionLotCard(
                  auction: auction,
                  onTap: () => Navigator.of(context).pushNamed('/auction', arguments: auction),
                  trailingAction: isRemoving
                      ? const SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : Semantics(
                          button: true,
                          label: 'Remove ${listing?.title ?? 'auction'} from watchlist',
                          child: IconButton(
                            icon: const Icon(Icons.bookmark_remove_outlined),
                            tooltip: 'Remove from watchlist',
                            onPressed: () => _remove(auction),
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
