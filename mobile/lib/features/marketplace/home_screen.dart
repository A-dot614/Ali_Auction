import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/async_states.dart';
import '../../core/widgets/house_widgets.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final _search = TextEditingController();
  late Future<List<Auction>> _auctions;
  late Future<List<Category>> _categories;
  String _category = '';
  String _sort = 'ending_soon';

  @override
  void initState() {
    super.initState();
    _auctions = _loadAuctions();
    _categories = widget.endpoints.categories();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<List<Auction>> _loadAuctions() => widget.endpoints.auctions(
        query: _search.text.trim(),
        category: _category.isEmpty ? null : _category,
        sort: _sort,
      );

  void _applyFilters() {
    setState(() {
      _auctions = _loadAuctions();
    });
  }

  Future<void> _refresh() async {
    final auctions = _loadAuctions();
    final categories = widget.endpoints.categories();
    if (mounted) {
      setState(() {
        _auctions = auctions;
        _categories = categories;
      });
    }
    try {
      await Future.wait([auctions, categories]);
    } on ApiException catch (_) {
      // FutureBuilder renders the auction error; the category row has its own.
    }
  }

  void _resetFilters() {
    _search.clear();
    setState(() {
      _category = '';
      _sort = 'ending_soon';
      _auctions = _loadAuctions();
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const HouseWordmark(),
        actions: [
          Semantics(
            button: true,
            label: 'My dashboard',
            child: IconButton(
              icon: const Icon(Icons.dashboard_outlined),
              tooltip: 'My dashboard',
              onPressed: () => Navigator.of(context).pushNamed('/dashboard'),
            ),
          ),
          Semantics(
            button: true,
            label: 'My bids',
            child: IconButton(
              icon: const Icon(Icons.gavel),
              tooltip: 'My bids',
              onPressed: () => Navigator.of(context).pushNamed('/my-bids'),
            ),
          ),
          Semantics(
            button: true,
            label: 'My orders',
            child: IconButton(
              icon: const Icon(Icons.receipt_long),
              tooltip: 'My orders',
              onPressed: () => Navigator.of(context).pushNamed('/orders'),
            ),
          ),
          Semantics(
            button: true,
            label: 'My profile',
            child: IconButton(
              icon: const Icon(Icons.person),
              tooltip: 'My profile',
              onPressed: () => Navigator.of(context).pushNamed('/profile'),
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: _buildBody(context),
      ),
    );
  }

  Widget _buildBody(BuildContext context) {
    return FutureBuilder<List<Auction>>(
      future: _auctions,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return loadingState('Loading auctions…');
        }
        if (snapshot.hasError) {
          return errorState(
            context,
            apiMessage(snapshot.error!, 'Unable to load auctions.'),
            _refresh,
          );
        }

        final auctions = snapshot.data ?? const <Auction>[];

        return CustomScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          slivers: [
            SliverToBoxAdapter(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(16, 16, 16, 4),
                child: HouseHeroBanner(
                  eyebrow: 'Canadian Saleroom',
                  title: 'Live curated auctions',
                  subtitle: 'Discover verified lots, transparent increments and CAD checkout.',
                  trailing: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                    decoration: BoxDecoration(
                      color: AppColors.brass.withValues(alpha: 0.18),
                      borderRadius: BorderRadius.circular(999),
                      border: Border.all(color: AppColors.brass.withValues(alpha: 0.4)),
                    ),
                    child: Text(
                      '${auctions.length} LOTS',
                      style: const TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 1.1,
                        color: AppColors.brass,
                      ),
                    ),
                  ),
                ),
              ),
            ),
            SliverToBoxAdapter(child: _filters(context)),
            if (auctions.isEmpty)
              SliverFillRemaining(
                hasScrollBody: false,
                child: emptyState(
                  'No auctions match these filters.',
                  actionLabel: 'Clear filters',
                  onAction: _resetFilters,
                ),
              )
            else
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
                sliver: SliverList.separated(
                  itemCount: auctions.length,
                  separatorBuilder: (_, __) => const SizedBox(height: 14),
                  itemBuilder: (context, index) {
                    final auction = auctions[index];
                    return AuctionLotCard(
                      auction: auction,
                      onTap: () => Navigator.of(context).pushNamed(
                        '/auction',
                        arguments: auction,
                      ),
                    );
                  },
                ),
              ),
          ],
        );
      },
    );
  }

  Widget _filters(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
      child: Column(
        children: [
          TextField(
            controller: _search,
            decoration: InputDecoration(
              labelText: 'Search auctions',
              prefixIcon: const Icon(Icons.search),
              suffixIcon: Semantics(
                button: true,
                label: 'Search',
                child: IconButton(
                  icon: const Icon(Icons.arrow_forward),
                  tooltip: 'Search',
                  onPressed: _applyFilters,
                ),
              ),
            ),
            onSubmitted: (_) => _applyFilters(),
          ),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(child: _categoryDropdown(context)),
              const SizedBox(width: 12),
              Expanded(child: _sortDropdown(context)),
            ],
          ),
        ],
      ),
    );
  }

  Widget _categoryDropdown(BuildContext context) {
    return FutureBuilder<List<Category>>(
      future: _categories,
      builder: (context, snapshot) {
        final categories = snapshot.data ?? const <Category>[];
        if (snapshot.hasError) {
          return OutlinedButton.icon(
            onPressed: _refresh,
            icon: const Icon(Icons.category_outlined),
            label: const Text('Categories unavailable'),
          );
        }

        return DropdownButtonFormField<String>(
          key: ValueKey('category-${categories.length}'),
          initialValue: _category,
          isExpanded: true,
          decoration: const InputDecoration(labelText: 'Category', isDense: true),
          items: [
            const DropdownMenuItem(value: '', child: Text('All categories')),
            for (final category in categories)
              DropdownMenuItem(value: category.slug, child: Text(category.name)),
          ],
          onChanged: (value) {
            setState(() {
              _category = value ?? '';
              _auctions = _loadAuctions();
            });
          },
        );
      },
    );
  }

  Widget _sortDropdown(BuildContext context) {
    return DropdownButtonFormField<String>(
      initialValue: _sort,
      isExpanded: true,
      decoration: const InputDecoration(labelText: 'Sort', isDense: true),
      items: const [
        DropdownMenuItem(value: 'ending_soon', child: Text('Ending soon')),
        DropdownMenuItem(value: 'newest', child: Text('Newest')),
        DropdownMenuItem(value: 'price_asc', child: Text('Price: low to high')),
        DropdownMenuItem(value: 'price_desc', child: Text('Price: high to low')),
      ],
      onChanged: (value) {
        setState(() {
          _sort = value ?? 'ending_soon';
          _auctions = _loadAuctions();
        });
      },
    );
  }
}
