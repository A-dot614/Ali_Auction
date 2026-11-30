import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';

class SellerListingsScreen extends StatefulWidget {
  const SellerListingsScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<SellerListingsScreen> createState() => _SellerListingsScreenState();
}

class _SellerListingsScreenState extends State<SellerListingsScreen> {
  late Future<List<Listing>> _items;

  @override
  void initState() {
    super.initState();
    _items = widget.endpoints.listings(mine: true);
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.listings(mine: true);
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
      appBar: AppBar(title: const Text('My listings')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<Listing>>(
          future: _items,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading your listings…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load your listings.'),
                _refresh,
              );
            }

            final listings = snapshot.data ?? const <Listing>[];
            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              children: [
                Container(
                  margin: const EdgeInsets.only(bottom: 14),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    color: AppColors.brass50,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.brass100),
                  ),
                  child: const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Icon(Icons.info_outline, color: AppColors.brass700, size: 20),
                      SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          'Listing creation with photo uploads is available in the web app. '
                          'This mobile build has no image-picker dependency, so photos '
                          'cannot be attached here.',
                          style: TextStyle(fontSize: 13, color: AppColors.brass700, height: 1.4),
                        ),
                      ),
                    ],
                  ),
                ),
                if (listings.isEmpty)
                  emptyState('You have no listings yet.', icon: Icons.inventory_2_outlined)
                else
                  for (final listing in listings) ...[
                    Card(
                      child: ListTile(
                        contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                        leading: ClipRRect(
                          borderRadius: BorderRadius.circular(10),
                          child: Container(
                            width: 56,
                            height: 56,
                            color: AppColors.cream100,
                            child: listing.primaryImageUrl != null
                                ? Semantics(
                                    label: 'Image for ${listing.title}',
                                    child: Image.network(
                                      listing.primaryImageUrl!,
                                      width: 56,
                                      height: 56,
                                      cacheWidth: 128,
                                      cacheHeight: 128,
                                      fit: BoxFit.cover,
                                      errorBuilder: (_, __, ___) =>
                                          const Icon(Icons.image_not_supported),
                                    ),
                                  )
                                : const Icon(Icons.inventory_2_outlined, color: AppColors.forestMid),
                          ),
                        ),
                        title: Text(
                          listing.title,
                          style: AppTheme.displayStyle(size: 17),
                        ),
                        subtitle: Padding(
                          padding: const EdgeInsets.only(top: 6),
                          child: Wrap(
                            spacing: 6,
                            runSpacing: 6,
                            crossAxisAlignment: WrapCrossAlignment.center,
                            children: [
                              HouseStatusBadge(status: listing.status),
                              Text(
                                '${listing.categoryName ?? 'Uncategorised'} · ${listing.currency}',
                                style: Theme.of(context).textTheme.bodySmall,
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 10),
                  ],
              ],
            );
          },
        ),
      ),
    );
  }
}
