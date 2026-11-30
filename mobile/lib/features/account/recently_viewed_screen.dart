import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';

class RecentlyViewedScreen extends StatefulWidget {
  const RecentlyViewedScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<RecentlyViewedScreen> createState() => _RecentlyViewedScreenState();
}

class _RecentlyViewedScreenState extends State<RecentlyViewedScreen> {
  late Future<List<Auction>> _items;
  bool _isClearing = false;

  @override
  void initState() {
    super.initState();
    _items = widget.endpoints.recentlyViewed();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.recentlyViewed();
    if (mounted) {
      setState(() {
        _items = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  Future<void> _clear() async {
    setState(() => _isClearing = true);
    try {
      await widget.endpoints.clearRecentlyViewed();
      await _refresh();
    } on ApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(apiMessage(error, 'Unable to clear recently viewed.'))),
        );
      }
    } finally {
      if (mounted) setState(() => _isClearing = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Recently viewed'),
        actions: [
          Semantics(
            button: true,
            label: 'Clear recently viewed',
            child: IconButton(
              icon: const Icon(Icons.delete_outline),
              tooltip: 'Clear recently viewed',
              onPressed: _isClearing ? null : _clear,
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Auction>>(
          future: _items,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading recently viewed auctions…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load recently viewed auctions.'),
                _refresh,
              );
            }

            final auctions = snapshot.data ?? const <Auction>[];
            if (auctions.isEmpty) {
              return emptyState('You have not viewed any auctions yet.',
                  icon: Icons.history);
            }

            return ListView.separated(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: auctions.length,
              separatorBuilder: (_, __) => const SizedBox(height: 14),
              itemBuilder: (context, index) {
                final auction = auctions[index];
                return AuctionLotCard(
                  auction: auction,
                  onTap: () => Navigator.of(context).pushNamed('/auction', arguments: auction),
                );
              },
            );
          },
        ),
      ),
    );
  }
}
