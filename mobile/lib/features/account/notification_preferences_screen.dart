import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';

class NotificationPreferencesScreen extends StatefulWidget {
  const NotificationPreferencesScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<NotificationPreferencesScreen> createState() =>
      _NotificationPreferencesScreenState();
}

class _NotificationPreferencesScreenState extends State<NotificationPreferencesScreen> {
  late Future<NotificationPreferences> _preferences;
  NotificationPreferences? _draft;
  bool _isSaving = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _preferences = widget.endpoints.notificationPreferences();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.notificationPreferences();
    if (mounted) {
      setState(() {
        _preferences = future;
        _draft = null;
        _error = null;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  void _setTopic(String key, {bool? inApp, bool? email}) {
    final current = _draft;
    if (current == null) return;
    final updated = current.topics[key];
    if (updated == null) return;

    setState(() {
      _draft = current.copyWith(
        topics: {
          ...current.topics,
          key: updated.copyWith(inApp: inApp, email: email),
        },
      );
    });
  }

  Future<void> _save() async {
    final draft = _draft;
    if (draft == null) return;

    setState(() {
      _isSaving = true;
      _error = null;
    });

    try {
      final saved = await widget.endpoints.updateNotificationPreferences(draft);
      if (mounted) {
        setState(() {
          _draft = saved;
          _preferences = Future.value(saved);
        });
      }
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Notification preferences saved.')),
        );
      }
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = apiMessage(error, 'Unable to save preferences.'));
    } finally {
      if (mounted) setState(() => _isSaving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Notification preferences')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<NotificationPreferences>(
          future: _preferences,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting && _draft == null) {
              return loadingState('Loading your preferences…');
            }
            if (snapshot.hasError && _draft == null) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load notification preferences.'),
                _refresh,
              );
            }

            final preferences = _draft ?? snapshot.data;
            if (preferences == null) {
              return emptyState('No notification preferences are available.',
                  actionLabel: 'Try again', onAction: _refresh);
            }

            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              children: [
                SwitchListTile(
                  value: preferences.emailEnabled,
                  title: const Text('Email notifications'),
                  subtitle: const Text('Allow non-security emails about your activity.'),
                  onChanged: (value) => setState(
                    () => _draft = preferences.copyWith(emailEnabled: value),
                  ),
                ),
                SwitchListTile(
                  value: preferences.inAppEnabled,
                  title: const Text('In-app notifications'),
                  onChanged: (value) => setState(
                    () => _draft = preferences.copyWith(inAppEnabled: value),
                  ),
                ),
                const Divider(),
                Text('Topics', style: Theme.of(context).textTheme.titleMedium),
                for (final key in NotificationPreferences.topicKeys)
                  _topicSwitch(key, preferences),
                const SizedBox(height: 12),
                const Text(
                  'Security notices such as email verification are always delivered.',
                ),
                if (_error != null) ...[
                  const SizedBox(height: 12),
                  Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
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
                      : const Text('Save preferences'),
                ),
              ],
            );
          },
        ),
      ),
    );
  }

  Widget _topicSwitch(String key, NotificationPreferences preferences) {
    final topic = preferences.topics[key];
    if (topic == null) return const SizedBox.shrink();

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        SwitchListTile(
          value: topic.inApp,
          title: Text(_label(key)),
          subtitle: const Text('In-app'),
          onChanged: (value) => _setTopic(key, inApp: value),
        ),
        SwitchListTile(
          value: topic.email,
          title: Text(_label(key)),
          subtitle: const Text('Email'),
          onChanged: preferences.emailEnabled
              ? (value) => _setTopic(key, email: value)
              : null,
        ),
      ],
    );
  }

  String _label(String key) => switch (key) {
        'auction_result' => 'Auction result',
        'outbid' => 'Outbid',
        'extension' => 'Auction extension',
        'payment' => 'Payment',
        'shipping' => 'Shipping',
        'dispute' => 'Dispute',
        'marketing' => 'Marketing',
        _ => key,
      };
}
