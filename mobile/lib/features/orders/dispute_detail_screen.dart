import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';

class DisputeDetailScreen extends StatefulWidget {
  const DisputeDetailScreen({
    super.key,
    required this.endpoints,
    this.disputeId,
    this.dispute,
  }) : assert(disputeId != null || dispute != null,
            'Provide either a dispute or a dispute id');

  final int? disputeId;
  final Dispute? dispute;
  final Endpoints endpoints;

  @override
  State<DisputeDetailScreen> createState() => _DisputeDetailScreenState();
}

class _DisputeDetailScreenState extends State<DisputeDetailScreen> {
  late Future<Dispute> _dispute;
  final _message = TextEditingController();
  bool _isPosting = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _dispute = widget.dispute != null
        ? Future.value(widget.dispute)
        : widget.endpoints.dispute(widget.disputeId!);
  }

  @override
  void dispose() {
    _message.dispose();
    super.dispose();
  }

  int get _id => widget.dispute?.id ?? widget.disputeId!;

  Future<void> _refresh() async {
    final future = widget.endpoints.dispute(_id);
    if (mounted) {
      setState(() {
        _dispute = future;
        _error = null;
      });
    }
    try {
      await future;
    } on ApiException catch (_) {}
  }

  Future<void> _postMessage() async {
    final text = _message.text.trim();
    if (text.isEmpty) return;

    setState(() {
      _isPosting = true;
      _error = null;
    });

    try {
      await widget.endpoints.postDisputeMessage(_id, text);
      if (mounted) {
        _message.clear();
      }
      await _refresh();
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = apiMessage(error, 'Unable to send your message.'));
    } finally {
      if (mounted) setState(() => _isPosting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Dispute')),
      body: RefreshIndicator(
        onRefresh: _refresh,
        child: FutureBuilder<Dispute>(
          future: _dispute,
          builder: (context, snapshot) {
            if (snapshot.connectionState == ConnectionState.waiting) {
              return loadingState('Loading dispute…');
            }
            if (snapshot.hasError) {
              return errorState(
                context,
                apiMessage(snapshot.error!, 'Unable to load this dispute.'),
                _refresh,
              );
            }

            final dispute = snapshot.data;
            if (dispute == null) {
              return emptyState('Dispute not found.',
                  actionLabel: 'Try again', onAction: _refresh);
            }

            return ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(20),
              children: [
                Text('Dispute #${dispute.id}', style: Theme.of(context).textTheme.titleLarge),
                const SizedBox(height: 8),
                Text('Order #${dispute.orderId}'),
                Text('Reason: ${dispute.reasonCode}'),
                Text('Status: ${dispute.status}'),
                if (dispute.resolution != null) Text('Resolution: ${dispute.resolution}'),
                const SizedBox(height: 8),
                Text(dispute.description),
                const Divider(height: 32),
                Text('Messages', style: Theme.of(context).textTheme.titleMedium),
                if (dispute.messages.isEmpty)
                  const Padding(
                    padding: EdgeInsets.symmetric(vertical: 12),
                    child: Text('No messages yet.'),
                  ),
                for (final message in dispute.messages)
                  Card(
                    child: ListTile(
                      leading: const Icon(Icons.chat_bubble_outline),
                      title: Text(message.body),
                      subtitle: Text('User #${message.userId} · ${message.createdAt}'),
                    ),
                  ),
                const Divider(height: 32),
                TextField(
                  controller: _message,
                  maxLines: 3,
                  decoration: const InputDecoration(
                    labelText: 'Add a message',
                    alignLabelWithHint: true,
                  ),
                ),
                if (_error != null) ...[
                  const SizedBox(height: 12),
                  Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
                ],
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: _isPosting ? null : _postMessage,
                  child: _isPosting
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(strokeWidth: 2),
                        )
                      : const Text('Send message'),
                ),
              ],
            );
          },
        ),
      ),
    );
  }
}
