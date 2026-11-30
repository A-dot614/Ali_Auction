import 'dart:async';

import 'package:intl/intl.dart';
import 'package:material_ui/material_ui.dart';
import 'package:provider/provider.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/theme/app_theme.dart';
import '../../core/utils/format.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';
import '../auth/auth_provider.dart';
import 'auction_countdown.dart';

class AuctionDetailScreen extends StatefulWidget {
  const AuctionDetailScreen({
    super.key,
    required this.endpoints,
    this.auction,
    this.auctionId,
  }) : assert(auction != null || auctionId != null,
            'Provide either an auction or an auction id');

  final Auction? auction;
  final int? auctionId;
  final Endpoints endpoints;

  @override
  State<AuctionDetailScreen> createState() => _AuctionDetailScreenState();
}

class _AuctionDetailScreenState extends State<AuctionDetailScreen> {
  Auction? _auction;
  late Future<List<Bid>> _bids;
  final _amount = TextEditingController();
  String? _error;
  String? _success;
  String? _loadError;
  bool _isSubmitting = false;
  bool _useMaximum = false;
  bool _isWatched = false;
  bool _watchBusy = false;
  bool _viewRecorded = false;
  bool _watchStateLoaded = false;
  DateTime _fetchedAt = DateTime.now();

  @override
  void initState() {
    super.initState();
    _auction = widget.auction;
    _bids = _auction == null ? Future.value(const <Bid>[]) : _loadBids();
    if (_auction == null) {
      _loadInitial();
    } else {
      _loadAuxiliaryState();
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _loadAuxiliaryState();
  }

  @override
  void dispose() {
    _amount.dispose();
    super.dispose();
  }

  int get _auctionId => _auction?.id ?? widget.auctionId!;

  Future<void> _loadInitial() async {
    try {
      final auction = await widget.endpoints.auction(_auctionId);
      if (!mounted) return;
      setState(() {
        _auction = auction;
        _fetchedAt = DateTime.now();
        _bids = _loadBids();
        _loadError = null;
      });
      _loadAuxiliaryState();
    } on ApiException catch (error) {
      if (mounted) setState(() => _loadError = error.message);
    }
  }

  Future<void> _loadAuxiliaryState() async {
    if (!mounted || _auction == null || !context.read<AuthProvider>().isAuthenticated) {
      return;
    }

    if (!_viewRecorded) {
      _viewRecorded = true;
      // Fire-and-forget, but never leave an unhandled async error behind.
      unawaited(
        widget.endpoints
            .recordRecentlyViewed(_auctionId)
            .catchError((Object _) {}),
      );
    }

    if (!_watchStateLoaded) {
      _watchStateLoaded = true;
      try {
        final items = await widget.endpoints.watchlist();
        if (mounted) {
          setState(() => _isWatched = items.any((item) => item.id == _auctionId));
        }
      } on ApiException catch (_) {
        // The watchlist button remains usable; membership state is optional.
      }
    }
  }

  Future<List<Bid>> _loadBids() => widget.endpoints.bids(_auctionId);

  Future<void> _refresh() async {
    try {
      final updated = await widget.endpoints.auction(_auctionId);
      if (mounted) {
        setState(() {
          _auction = updated;
          _fetchedAt = DateTime.now();
          _bids = _loadBids();
          _loadError = null;
        });
      }
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    }
  }

  Future<void> _toggleWatchlist() async {
    if (!context.read<AuthProvider>().isAuthenticated) {
      Navigator.of(context).pushNamed('/login');
      return;
    }

    setState(() => _watchBusy = true);
    try {
      if (_isWatched) {
        await widget.endpoints.removeFromWatchlist(_auctionId);
      } else {
        await widget.endpoints.addToWatchlist(_auctionId);
      }
      if (mounted) {
        setState(() => _isWatched = !_isWatched);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(_isWatched
                ? 'Saved to your watchlist.'
                : 'Removed from your watchlist.'),
          ),
        );
      }
    } on ApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(apiMessage(error, 'Unable to update your watchlist.'))),
        );
      }
    } finally {
      if (mounted) setState(() => _watchBusy = false);
    }
  }

  Future<void> _submitBid() async {
    if (!context.read<AuthProvider>().isAuthenticated) {
      Navigator.of(context).pushNamed('/login');
      return;
    }

    final amount = double.tryParse(_amount.text.replaceAll(',', ''));
    final minimum = _auction!.minimumNextBidMinor / 100;

    if (amount == null || amount < minimum) {
      setState(() => _error =
          'Enter at least ${formatMinor(_auction!.minimumNextBidMinor, _auction!.currency)}.');
      return;
    }

    setState(() {
      _isSubmitting = true;
      _error = null;
      _success = null;
    });

    try {
      final amountMinor = (amount * 100).round();
      if (_useMaximum) {
        await widget.endpoints.placeProxyBid(_auctionId, amountMinor, _auction!.currency);
      } else {
        await widget.endpoints.placeBid(_auctionId, amountMinor, _auction!.currency);
      }
      await _refresh();
      if (mounted) {
        setState(() {
          _amount.clear();
          _success = _useMaximum
              ? 'Your confidential maximum was accepted.'
              : 'Your bid was accepted.';
        });
      }
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = error.message);
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final auction = _auction;
    if (auction == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Auction')),
        body: _loadError != null
            ? errorState(context, _loadError!, _loadInitial)
            : loadingState('Loading auction…'),
      );
    }

    final listing = auction.listing;
    final endsAt = DateTime.tryParse(auction.endsAt)?.toLocal();
    final fulfilment = <String>[
      if (listing?.shippingAvailable ?? false) 'Shipping available',
      if (listing?.pickupAvailable ?? false) 'Pickup available',
      if (listing?.shippingCostMinor != null && listing!.shippingCostMinor > 0)
        'Shipping ${formatMinor(listing.shippingCostMinor, auction.currency)}',
      if (listing?.locationCity != null || listing?.locationProvince != null)
        'Location: ${[
          listing?.locationCity,
          listing?.locationProvince,
        ].whereType<String>().join(', ')}',
    ];

    return Scaffold(
      appBar: AppBar(
        title: Text(listing?.title ?? 'Auction #${auction.id}'),
        actions: [
          Semantics(
            button: true,
            label: _isWatched ? 'Remove from watchlist' : 'Add to watchlist',
            child: IconButton(
              icon: Icon(_isWatched ? Icons.bookmark : Icons.bookmark_border),
              tooltip: _isWatched ? 'Remove from watchlist' : 'Add to watchlist',
              onPressed: _watchBusy ? null : _toggleWatchlist,
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              if (listing?.primaryImageUrl != null)
                Container(
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppColors.cream200),
                  ),
                  padding: const EdgeInsets.all(8),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(14),
                    child: Semantics(
                      label: 'Image for ${listing!.title}',
                      child: Image.network(
                        listing.primaryImageUrl!,
                        height: 240,
                        fit: BoxFit.contain,
                        errorBuilder: (_, __, ___) => const SizedBox(height: 220),
                      ),
                    ),
                  ),
                ),
              const SizedBox(height: 16),
              Container(
                decoration: BoxDecoration(
                  color: AppColors.ink,
                  borderRadius: BorderRadius.circular(22),
                  border: Border.all(color: AppColors.ink700),
                ),
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text(
                          'CURRENT BID',
                          style: AppTheme.eyebrowStyle(color: AppColors.brass),
                        ),
                        HouseStatusBadge(status: auction.status),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      formatMinor(auction.currentPriceMinor, auction.currency),
                      style: AppTheme.displayStyle(
                        size: 34,
                        weight: FontWeight.w700,
                        color: AppColors.cream,
                      ).copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'Current bid · ${auction.bidCount ?? 0} bids · ${auction.status}',
                      style: TextStyle(
                        fontSize: 12.5,
                        color: AppColors.cream.withValues(alpha: 0.7),
                      ),
                    ),
                    if (auction.endsAt.isNotEmpty) ...[
                      const SizedBox(height: 14),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.06),
                          borderRadius: BorderRadius.circular(12),
                          border: Border.all(color: Colors.white.withValues(alpha: 0.1)),
                        ),
                        child: DefaultTextStyle(
                          style: const TextStyle(
                            color: AppColors.brass,
                            fontWeight: FontWeight.w700,
                            fontSize: 14,
                            fontFeatures: [FontFeature.tabularFigures()],
                          ),
                          child: AuctionCountdown(
                            endsAt: auction.endsAt,
                            serverTime: auction.serverTime,
                            fetchedAt: _fetchedAt,
                          ),
                        ),
                      ),
                    ],
                    if (endsAt != null) ...[
                      const SizedBox(height: 8),
                      Text(
                        'Ends ${DateFormat.yMMMd().add_jm().format(endsAt)}',
                        style: TextStyle(
                          fontSize: 12,
                          color: AppColors.cream.withValues(alpha: 0.55),
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              if (listing?.description != null && listing!.description.isNotEmpty) ...[
                const SizedBox(height: 16),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(18),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('About this lot', style: Theme.of(context).textTheme.titleLarge),
                        const SizedBox(height: 10),
                        Text(listing.description),
                      ],
                    ),
                  ),
                ),
              ],
              if (listing?.sellerStoreName != null || fulfilment.isNotEmpty) ...[
                const SizedBox(height: 14),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(18),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Seller and fulfilment',
                            style: Theme.of(context).textTheme.titleMedium),
                        const SizedBox(height: 10),
                        if (listing?.sellerStoreName != null)
                          Text('Seller: ${listing!.sellerStoreName}',
                              style: const TextStyle(fontWeight: FontWeight.w600)),
                        if (listing?.sellerVerificationStatus != null) ...[
                          const SizedBox(height: 4),
                          Text('Verification status: ${listing!.sellerVerificationStatus}'),
                        ],
                        for (final line in fulfilment) ...[
                          const SizedBox(height: 4),
                          Text(line),
                        ],
                      ],
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 14),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text('Place a bid', style: Theme.of(context).textTheme.titleLarge),
                      const SizedBox(height: 6),
                      Text(
                        'Minimum next bid: ${formatMinor(auction.minimumNextBidMinor, auction.currency)}',
                        style: Theme.of(context).textTheme.bodySmall,
                      ),
                      const SizedBox(height: 12),
                      SwitchListTile(
                        contentPadding: EdgeInsets.zero,
                        value: _useMaximum,
                        title: const Text('Use automatic maximum'),
                        subtitle: const Text('Bid only as much as needed, up to your maximum.'),
                        onChanged: (value) {
                          setState(() {
                            _useMaximum = value;
                            _error = null;
                            _success = null;
                          });
                        },
                      ),
                      const SizedBox(height: 8),
                      TextField(
                        controller: _amount,
                        keyboardType: const TextInputType.numberWithOptions(decimal: true),
                        decoration: InputDecoration(
                          labelText: _useMaximum
                              ? 'Your maximum (${auction.currency})'
                              : 'Your bid (${auction.currency})',
                          prefixText: '\$',
                          errorText: _error,
                        ),
                      ),
                      const SizedBox(height: 14),
                      FilledButton(
                        onPressed: auction.isOpen && !_isSubmitting ? _submitBid : null,
                        child: _isSubmitting
                            ? const SizedBox(
                                height: 20,
                                width: 20,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : Text(auction.isOpen
                                ? (_useMaximum ? 'Set maximum' : 'Submit bid')
                                : 'Bidding closed'),
                      ),
                      if (_success != null) ...[
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: AppColors.successSoft,
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            _success!,
                            style: const TextStyle(
                              color: AppColors.success,
                              fontWeight: FontWeight.w600,
                            ),
                            textAlign: TextAlign.center,
                          ),
                        ),
                      ],
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 14),
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(18),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      Text('Bid history', style: Theme.of(context).textTheme.titleLarge),
                      const SizedBox(height: 10),
                      FutureBuilder<List<Bid>>(
                        future: _bids,
                        builder: (context, snapshot) {
                          if (snapshot.connectionState == ConnectionState.waiting) {
                            return const Center(child: CircularProgressIndicator());
                          }
                          if (snapshot.hasError) {
                            return Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    apiMessage(snapshot.error!, 'Unable to load bid history.'),
                                  ),
                                ),
                                TextButton(
                                  onPressed: () => setState(() {
                                    _bids = _loadBids();
                                  }),
                                  child: const Text('Retry'),
                                ),
                              ],
                            );
                          }

                          final bids = snapshot.data ?? const <Bid>[];
                          if (bids.isEmpty) return const Text('No bids yet.');

                          return Column(
                            children: [
                              for (var i = 0; i < bids.length; i++) ...[
                                ListTile(
                                  contentPadding: EdgeInsets.zero,
                                  leading: CircleAvatar(
                                    radius: 16,
                                    backgroundColor: AppColors.cream100,
                                    child: Text(
                                      bids[i].bidderName.isEmpty
                                          ? 'B'
                                          : bids[i].bidderName.substring(0, 1).toUpperCase(),
                                      style: const TextStyle(
                                        fontSize: 12,
                                        fontWeight: FontWeight.w700,
                                        color: AppColors.forest,
                                      ),
                                    ),
                                  ),
                                  title: Text(bids[i].bidderName),
                                  trailing: Text(
                                    formatMinor(bids[i].amountMinor, bids[i].currency),
                                    style: const TextStyle(
                                      fontWeight: FontWeight.w700,
                                      fontFeatures: [FontFeature.tabularFigures()],
                                    ),
                                  ),
                                ),
                                if (i < bids.length - 1) const Divider(height: 1),
                              ],
                            ],
                          );
                        },
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24),
            ],
          ),
        ),
      ),
    );
  }
}
