import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/widgets/async_states.dart';

class DisputeCreateScreen extends StatefulWidget {
  const DisputeCreateScreen({
    super.key,
    required this.orderId,
    required this.endpoints,
  });

  final int orderId;
  final Endpoints endpoints;

  @override
  State<DisputeCreateScreen> createState() => _DisputeCreateScreenState();
}

class _DisputeCreateScreenState extends State<DisputeCreateScreen> {
  static const reasons = <String, String>{
    'item_not_as_described': 'Item not as described',
    'not_received': 'Not received',
    'damaged': 'Damaged',
    'other': 'Other',
  };

  final _formKey = GlobalKey<FormState>();
  final _description = TextEditingController();
  String _reason = reasons.keys.first;
  bool _isSubmitting = false;
  String? _error;

  @override
  void dispose() {
    _description.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) return;

    setState(() {
      _isSubmitting = true;
      _error = null;
    });

    try {
      final dispute = await widget.endpoints.createDispute(
        widget.orderId,
        reasonCode: _reason,
        description: _description.text.trim(),
      );
      if (!mounted) return;
      Navigator.of(context).pushReplacementNamed('/dispute', arguments: dispute);
    } on ApiException catch (error) {
      if (mounted) setState(() => _error = apiMessage(error, 'Unable to open a dispute.'));
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Open a dispute')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('Order #${widget.orderId}', style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 16),
              DropdownButtonFormField<String>(
                initialValue: _reason,
                isExpanded: true,
                decoration: const InputDecoration(labelText: 'Reason'),
                items: reasons.entries
                    .map((entry) => DropdownMenuItem(
                          value: entry.key,
                          child: Text(entry.value),
                        ))
                    .toList(),
                onChanged: (value) => setState(() => _reason = value ?? reasons.keys.first),
              ),
              const SizedBox(height: 16),
              TextFormField(
                controller: _description,
                maxLines: 5,
                decoration: const InputDecoration(
                  labelText: 'Describe the problem',
                  alignLabelWithHint: true,
                ),
                validator: (value) => value == null || value.trim().length < 10
                    ? 'Please describe the problem (at least 10 characters).'
                    : null,
              ),
              if (_error != null) ...[
                const SizedBox(height: 12),
                Text(_error!, style: TextStyle(color: Theme.of(context).colorScheme.error)),
              ],
              const SizedBox(height: 24),
              FilledButton(
                onPressed: _isSubmitting ? null : _submit,
                child: _isSubmitting
                    ? const SizedBox(
                        height: 20,
                        width: 20,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : const Text('Submit dispute'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
