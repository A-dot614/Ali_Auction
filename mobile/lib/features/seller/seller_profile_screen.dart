import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';

class SellerProfileScreen extends StatefulWidget {
  const SellerProfileScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<SellerProfileScreen> createState() => _SellerProfileScreenState();
}

class _SellerProfileScreenState extends State<SellerProfileScreen> {
  static const sellerTypes = <String>[
    'individual',
    'business',
    'institutional',
  ];

  late Future<SellerProfile?> _profile;
  late Future<PayoutAccount?> _payout;
  final _formKey = GlobalKey<FormState>();
  final _storeName = TextEditingController();
  final _legalName = TextEditingController();
  final _description = TextEditingController();
  String _sellerType = sellerTypes.first;
  bool _isSaving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _profile = _loadProfile();
    _payout = _loadPayout();
  }

  @override
  void dispose() {
    _storeName.dispose();
    _legalName.dispose();
    _description.dispose();
    super.dispose();
  }

  Future<SellerProfile?> _loadProfile() async {
    try {
      return await widget.endpoints.sellerProfile();
    } on ApiException catch (error) {
      if (error.statusCode == 404 || error.code == 'SELLER_PROFILE_NOT_FOUND') {
        return null;
      }
      rethrow;
    }
  }

  Future<PayoutAccount?> _loadPayout() async {
    try {
      return await widget.endpoints.sellerPayoutAccount();
    } on ApiException {
      return null;
    }
  }

  Future<void> _refresh() async {
    final profile = _loadProfile();
    final payout = _loadPayout();
    if (mounted) {
      setState(() {
        _profile = profile;
        _payout = payout;
        _error = null;
      });
    }
    try {
      await Future.wait([profile, payout]);
    } on ApiException catch (_) {}
  }

  void _prefill(SellerProfile profile) {
    _storeName.text = profile.storeName;
    _legalName.text = profile.legalName ?? '';
    _description.text = profile.description;
    _sellerType = profile.sellerType;
  }

  Future<void> _save({required bool create}) async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isSaving = true;
      _error = null;
    });

    try {
      if (create) {
        await widget.endpoints.createSellerProfile(
          sellerType: _sellerType,
          storeName: _storeName.text.trim(),
          legalName: _legalName.text.trim().isEmpty ? null : _legalName.text.trim(),
          description: _description.text.trim().isEmpty ? null : _description.text.trim(),
        );
      } else {
        await widget.endpoints.updateSellerProfile({
          'store_name': _storeName.text.trim(),
          'description': _description.text.trim(),
          'legal_name': _legalName.text.trim().isEmpty ? null : _legalName.text.trim(),
        });
      }
      await _refresh();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(create ? 'Seller profile created.' : 'Seller profile updated.')),
        );
      }
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = apiMessage(error, 'Unable to save your seller profile.'));
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Seller profile')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<SellerProfile?>(
          future: _profile,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading seller profile…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load your seller profile.'),
                _refresh,
              );
            }

            final profile = snapshot.data;
            if (profile != null && _storeName.text.isEmpty) _prefill(profile);

            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(20),
              children: [
                if (profile != null) _statusCard(context, profile),
                _formCard(context, create: profile == null),
                const SizedBox(height: 20),
                _payoutCard(context),
                const SizedBox(height: 20),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).pushNamed('/seller/dashboard'),
                  icon: const Icon(Icons.analytics_outlined),
                  label: const Text('Seller dashboard and analytics'),
                ),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).pushNamed('/seller/listings'),
                  icon: const Icon(Icons.inventory_2_outlined),
                  label: const Text('My listings'),
                ),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).pushNamed('/seller/auctions'),
                  icon: const Icon(Icons.gavel),
                  label: const Text('My auctions'),
                ),
                OutlinedButton.icon(
                  onPressed: () => Navigator.of(context).pushNamed('/seller/payouts'),
                  icon: const Icon(Icons.payments_outlined),
                  label: const Text('Payouts'),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _statusCard(BuildContext context, SellerProfile profile) => Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(profile.storeName, style: Theme.of(context).textTheme.titleLarge),
              Text('Store slug: ${profile.storeSlug}'),
              Text('Verification status: ${profile.verificationStatus}'),
              Text('Profile status: ${profile.status}'),
              const SizedBox(height: 8),
              const Text(
                'Verification status is reported by the server. This app does not '
                'submit identity documents or claim verified status.',
              ),
            ],
          ),
        ),
      );

  Widget _formCard(BuildContext context, {required bool create}) => Card(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Form(
            key: _formKey,
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  create ? 'Create your seller profile' : 'Edit store details',
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                const SizedBox(height: 16),
                if (create)
                  DropdownButtonFormField<String>(
                    initialValue: _sellerType,
                    isExpanded: true,
                    decoration: const InputDecoration(labelText: 'Seller type'),
                    items: sellerTypes
                        .map((type) => DropdownMenuItem(value: type, child: Text(type)))
                        .toList(),
                    onChanged: (value) => setState(() => _sellerType = value ?? sellerTypes.first),
                  ),
                if (create) const SizedBox(height: 16),
                TextFormField(
                  controller: _storeName,
                  decoration: const InputDecoration(labelText: 'Store name'),
                  validator: (value) => value == null || value.trim().isEmpty
                      ? 'Enter a store name.'
                      : null,
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _legalName,
                  decoration: const InputDecoration(labelText: 'Legal name (optional)'),
                ),
                const SizedBox(height: 16),
                TextFormField(
                  controller: _description,
                  maxLines: 4,
                  decoration: const InputDecoration(
                    labelText: 'Description (optional)',
                    alignLabelWithHint: true,
                  ),
                ),
                if (_error != null) ...[
                  const SizedBox(height: 12),
                  Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                ],
                const SizedBox(height: 16),
                FilledButton(
                  onPressed: _isSaving ? null : () => _save(create: create),
                  child: _isSaving
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : Text(create ? 'Create seller profile' : 'Save changes'),
                ),
              ],
            ),
          ),
        ),
      );

  Widget _payoutCard(BuildContext context) => FutureBuilder<PayoutAccount?>(
        future: _payout,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError || snapshot.data == null) {
            return Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Text(
                  apiMessage(
                    snapshot.error ?? Object(),
                    'Payout onboarding status is unavailable right now.',
                  ),
                ),
              ),
            );
          }

          final account = snapshot.data!;
          return Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('Payout onboarding', style: Theme.of(context).textTheme.titleMedium),
                  Text('Provider: ${account.provider}'),
                  Text('Status: ${account.onboardingStatus}'),
                  Text('Charges enabled: ${account.chargesEnabled}'),
                  Text('Payouts enabled: ${account.payoutsEnabled}'),
                  Text('Account configured: ${account.configured}'),
                  Text('Payout release approved: ${account.payoutReleaseApproved}'),
                  const SizedBox(height: 8),
                  const Text(
                    'No payout is released by this app. Stripe Connect onboarding and '
                    'payout approval are controlled by the server and provider.',
                  ),
                ],
              ),
            ),
          );
        },
      );
}
