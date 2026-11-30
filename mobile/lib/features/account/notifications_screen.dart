import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/theme/app_theme.dart';
import '../../core/widgets/async_states.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  late Future<List<AppNotification>> _items;
  final Set<int> _busy = {};
  bool _markingAll = false;

  @override
  void initState() {
    super.initState();
    _items = widget.endpoints.notifications();
  }

  Future<void> _refresh() async {
    final future = widget.endpoints.notifications();
    if (mounted) {
      setState(() {
        _items = future;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  Future<void> _markRead(AppNotification notification) async {
    setState(() => _busy.add(notification.id));
    try {
      await widget.endpoints.markNotificationRead(notification.id);
      await _refresh();
    } on ApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(apiMessage(error, 'Unable to mark this notification as read.'))),
        );
      }
    } finally {
      if (mounted) setState(() => _busy.remove(notification.id));
    }
  }

  Future<void> _markAll() async {
    setState(() => _markingAll = true);
    try {
      await widget.endpoints.markAllNotificationsRead();
      await _refresh();
    } on ApiException catch (error) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(apiMessage(error, 'Unable to mark all notifications as read.'))),
        );
      }
    } finally {
      if (mounted) setState(() => _markingAll = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          Semantics(
            button: true,
            label: 'Notification preferences',
            child: IconButton(
              icon: const Icon(Icons.tune),
              tooltip: 'Notification preferences',
              onPressed: () => Navigator.of(context).pushNamed('/notifications/preferences'),
            ),
          ),
          Semantics(
            button: true,
            label: 'Mark all as read',
            child: IconButton(
              icon: _markingAll
                  ? const SizedBox(
                      width: 20,
                      height: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Icon(Icons.done_all),
              tooltip: 'Mark all as read',
              onPressed: _markingAll ? null : _markAll,
            ),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<List<AppNotification>>(
          future: _items,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading notifications…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load notifications.'),
                _refresh,
              );
            }

            final notifications = snapshot.data ?? const <AppNotification>[];
            if (notifications.isEmpty) {
              return emptyState('You have no notifications yet.',
                  icon: Icons.notifications_none);
            }

            return ListView.separated(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(16),
              itemCount: notifications.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final notification = notifications[index];
                final busy = _busy.contains(notification.id);

                return Card(
                  color: notification.isRead ? Colors.white : AppColors.brass50,
                  child: ListTile(
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    leading: Container(
                      width: 36,
                      height: 36,
                      decoration: BoxDecoration(
                        color: notification.isRead ? AppColors.cream100 : AppColors.ink,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Icon(
                        notification.isRead
                            ? Icons.mark_email_read_outlined
                            : Icons.notifications_active_outlined,
                        size: 18,
                        color: notification.isRead ? AppColors.forestMid : AppColors.brass,
                      ),
                    ),
                    title: Text(
                      notification.title,
                      style: const TextStyle(fontWeight: FontWeight.w600),
                    ),
                    subtitle: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const SizedBox(height: 2),
                        Text(notification.body),
                        if (notification.createdAt != null) ...[
                          const SizedBox(height: 4),
                          Text(notification.createdAt!,
                              style: Theme.of(context).textTheme.bodySmall),
                        ],
                      ],
                    ),
                    trailing: notification.isRead
                        ? const Icon(Icons.check, size: 20, color: AppColors.forestMid)
                        : Semantics(
                            button: true,
                            label: 'Mark ${notification.title} as read',
                            child: IconButton(
                              icon: const Icon(Icons.mark_email_read_outlined),
                              tooltip: 'Mark as read',
                              onPressed: busy ? null : () => _markRead(notification),
                            ),
                          ),
                    onTap: notification.isRead ? null : () => _markRead(notification),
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
