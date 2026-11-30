import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/widgets/async_states.dart';

/// Email verification UI. Native app links are not enabled in this build;
/// route arguments or pasted link details are used instead.
class VerificationScreen extends StatefulWidget {
  const VerificationScreen({
    super.key,
    required this.endpoints,
    this.email = '',
    this.id = '',
    this.hash = '',
    this.token = '',
    this.expires = '',
    this.signature = '',
  });

  final Endpoints endpoints;
  final String email;
  final String id;
  final String hash;
  final String token;
  final String expires;
  final String signature;

  @override
  State<VerificationScreen> createState() => _VerificationScreenState();
}

class _VerificationScreenState extends State<VerificationScreen> {
  final _id = TextEditingController();
  final _hash = TextEditingController();
  final _token = TextEditingController();
  final _expires = TextEditingController();
  final _signature = TextEditingController();
  bool _isVerifying = false;
  bool _isResending = false;
  bool _autoVerified = false;
  String? _message;
  String? _error;

  @override
  void initState() {
    super.initState();
    _id.text = widget.id;
    _hash.text = widget.hash;
    _token.text = widget.token;
    _expires.text = widget.expires;
    _signature.text = widget.signature;

    final hasLink = widget.id.isNotEmpty &&
        (widget.hash.isNotEmpty || widget.token.isNotEmpty) &&
        widget.signature.isNotEmpty;
    if (hasLink) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && !_autoVerified) _verify();
      });
    }
  }

  @override
  void dispose() {
    _id.dispose();
    _hash.dispose();
    _token.dispose();
    _expires.dispose();
    _signature.dispose();
    super.dispose();
  }

  Future<void> _verify() async {
    if (_isVerifying) return;
    if (_id.text.trim().isEmpty ||
        (_hash.text.trim().isEmpty && _token.text.trim().isEmpty)) {
      setState(() => _error = 'Enter the user ID and verification hash from your link.');
      return;
    }

    setState(() {
      _autoVerified = true;
      _isVerifying = true;
      _error = null;
      _message = null;
    });

    try {
      await widget.endpoints.verifyEmail(
        id: _id.text.trim(),
        hash: _hash.text.trim(),
        token: _token.text.trim().isEmpty ? null : _token.text.trim(),
        expires: _expires.text.trim().isEmpty ? null : _expires.text.trim(),
        signature: _signature.text.trim().isEmpty ? null : _signature.text.trim(),
      );
      if (mounted) setState(() => _message = 'Email verified by the server.');
    } on ApiException catch (error) {
      if (mounted) {
        setState(() => _error = apiMessage(error, 'Unable to verify your email.'));
      }
    } finally {
      if (mounted) setState(() => _isVerifying = false);
    }
  }

  Future<void> _resend() async {
    if (_isResending) return;
    setState(() {
      _isResending = true;
      _error = null;
      _message = null;
    });

    try {
      await widget.endpoints.resendVerification();
      if (mounted) {
        setState(() => _message = 'The server accepted the resend request.');
      }
    } on ApiException catch (error) {
      if (mounted) {
        setState(() => _error = apiMessage(error, 'Unable to request verification.'));
      }
    } finally {
      if (mounted) setState(() => _isResending = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Verify email')),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Text('Verify your email address',
                style: Theme.of(context).textTheme.titleLarge),
            const SizedBox(height: 8),
            const Text(
              'Verification messages are sent by the server where email delivery '
              'is configured. Native app links are not enabled in this build: '
              'paste the link details below instead.',
            ),
            const SizedBox(height: 24),
            if (widget.email.isNotEmpty)
              Text('Account email: ${widget.email}'),
            if (widget.email.isNotEmpty) const SizedBox(height: 16),
            TextFormField(
              controller: _id,
              decoration: const InputDecoration(labelText: 'User ID'),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _hash,
              decoration: const InputDecoration(labelText: 'Verification hash'),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _token,
              decoration: const InputDecoration(labelText: 'Token (optional)'),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _expires,
              decoration: const InputDecoration(labelText: 'Expires (optional)'),
            ),
            const SizedBox(height: 12),
            TextFormField(
              controller: _signature,
              decoration: const InputDecoration(labelText: 'Signature (optional)'),
            ),
            if (_error != null) ...[
              const SizedBox(height: 16),
              statusMessage(context, _error!, isError: true),
            ],
            if (_message != null) ...[
              const SizedBox(height: 16),
              statusMessage(context, _message!),
            ],
            const SizedBox(height: 24),
            FilledButton(
              onPressed: _isVerifying ? null : _verify,
              child: _isVerifying
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Text('Verify email'),
            ),
            const SizedBox(height: 8),
            OutlinedButton(
              onPressed: _isResending ? null : _resend,
              child: _isResending
                  ? const SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  : const Text('Resend verification request'),
            ),
          ],
        ),
      ),
    );
  }
}
