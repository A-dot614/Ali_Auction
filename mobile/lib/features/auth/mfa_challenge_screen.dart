import 'package:material_ui/material_ui.dart';

import '../../core/widgets/async_states.dart';
import 'auth_provider.dart';

/// The second step of login when the server returns an MFA challenge.
/// No verification is performed locally: the server validates the code.
class MfaChallengeScreen extends StatefulWidget {
  const MfaChallengeScreen({super.key, required this.auth});

  final AuthProvider auth;

  @override
  State<MfaChallengeScreen> createState() => _MfaChallengeScreenState();
}

class _MfaChallengeScreenState extends State<MfaChallengeScreen> {
  final _code = TextEditingController();
  final _recoveryCode = TextEditingController();
  bool _isSubmitting = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _error = widget.auth.mfaChallenge?.message.isNotEmpty == true
        ? widget.auth.mfaChallenge!.message
        : null;
  }

  @override
  void dispose() {
    _code.dispose();
    _recoveryCode.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_isSubmitting) return;
    final code = _code.text.trim();
    final recoveryCode = _recoveryCode.text.trim();
    if (code.isEmpty && recoveryCode.isEmpty) {
      setState(() => _error = 'Enter an authenticator code or a recovery code.');
      return;
    }

    setState(() {
      _isSubmitting = true;
      _error = null;
    });

    try {
      final success = await widget.auth.submitMfaChallenge(
        code: recoveryCode.isEmpty ? code : null,
        recoveryCode: recoveryCode.isEmpty ? null : recoveryCode,
      );
      if (success && mounted) {
        Navigator.of(context).pushReplacementNamed('/home');
      } else if (mounted) {
        setState(() => _error = widget.auth.error ?? 'Verification failed.');
      }
    } finally {
      if (mounted) setState(() => _isSubmitting = false);
    }
  }

  void _cancel() {
    widget.auth.cancelMfaChallenge();
    if (mounted) Navigator.of(context).pushReplacementNamed('/login');
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Two-factor verification')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Enter your second factor',
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            const Text(
              'Use a code from your authenticator app, or one recovery code. '
              'The server verifies it before issuing a session.',
            ),
            const SizedBox(height: 24),
            TextFormField(
              controller: _code,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(labelText: 'Authenticator code'),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _recoveryCode,
              decoration: const InputDecoration(labelText: 'Recovery code (optional)'),
              obscureText: true,
            ),
            if (_error != null) ...[
              const SizedBox(height: 16),
              statusMessage(context, _error!, isError: true),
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
                  : const Text('Verify and continue'),
            ),
            TextButton(onPressed: _isSubmitting ? null : _cancel, child: const Text('Cancel')),
          ],
        ),
      ),
    );
  }
}
