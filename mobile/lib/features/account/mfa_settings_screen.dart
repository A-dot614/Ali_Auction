import 'package:material_ui/material_ui.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/endpoints.dart';
import '../../core/models/models.dart';
import '../../core/widgets/async_states.dart';

/// Status, enrollment, confirmation, disable and recovery-code management.
/// All decisions come from the server; nothing is enforced locally.
class MfaSettingsScreen extends StatefulWidget {
  const MfaSettingsScreen({super.key, required this.endpoints});

  final Endpoints endpoints;

  @override
  State<MfaSettingsScreen> createState() => _MfaSettingsScreenState();
}

class _MfaSettingsScreenState extends State<MfaSettingsScreen> {
  final _code = TextEditingController();
  final _disableCode = TextEditingController();
  final _recoveryCode = TextEditingController();
  MfaStatus? _status;
  MfaEnrollment? _enrollment;
  List<String> _recoveryCodes = const [];
  bool _isBusy = false;
  String? _loadError;
  String? _message;
  String? _error;

  @override
  void initState() {
    super.initState();
    _loadStatus();
  }

  @override
  void dispose() {
    _code.dispose();
    _disableCode.dispose();
    _recoveryCode.dispose();
    super.dispose();
  }

  Future<void> _run(Future<void> Function() action) async {
    if (_isBusy) return;
    setState(() {
      _isBusy = true;
      _error = null;
      _message = null;
    });
    try {
      await action();
    } on ApiException catch (error) {
      if (mounted) {
        setState(() => _error = apiMessage(error, 'The request could not be completed.'));
      }
    } finally {
      if (mounted) setState(() => _isBusy = false);
    }
  }

  Future<void> _loadStatus() async {
    setState(() {
      _isBusy = true;
      _loadError = null;
    });
    try {
      final status = await widget.endpoints.mfaStatus();
      if (mounted) setState(() => _status = status);
    } on ApiException catch (error) {
      if (mounted) setState(() => _loadError = apiMessage(error, 'Unable to load MFA status.'));
    } finally {
      if (mounted) setState(() => _isBusy = false);
    }
  }

  Future<void> _enroll() => _run(() async {
        final enrollment = await widget.endpoints.enrollMfa();
        if (mounted) {
          setState(() {
            _enrollment = enrollment;
            _message = 'Add the secret to your authenticator app, then confirm a code.';
          });
        }
      });

  Future<void> _confirm() => _run(() async {
        final code = _code.text.trim();
        if (code.isEmpty) {
          setState(() => _error = 'Enter the code from your authenticator app.');
          return;
        }
        final confirmation = await widget.endpoints.confirmMfa(code);
        if (mounted) {
          setState(() {
            _recoveryCodes = confirmation.recoveryCodes;
            _enrollment = null;
            _code.clear();
            _status = MfaStatus(
              enabled: confirmation.enabled,
              enrolled: true,
              required: _status?.required ?? false,
              confirmedAt: _status?.confirmedAt,
            );
            _message = 'Two-factor authentication is enabled.';
          });
        }
      });

  Future<void> _disable() => _run(() async {
        final code = _disableCode.text.trim();
        final recoveryCode = _recoveryCode.text.trim();
        if (code.isEmpty && recoveryCode.isEmpty) {
          setState(() => _error = 'Enter a code or a recovery code to disable MFA.');
          return;
        }
        await widget.endpoints.disableMfa(
          code: recoveryCode.isEmpty ? code : null,
          recoveryCode: recoveryCode.isEmpty ? null : recoveryCode,
        );
        if (mounted) {
          setState(() {
            _status = const MfaStatus(
              enabled: false,
              enrolled: false,
              required: false,
            );
            _recoveryCodes = const [];
            _disableCode.clear();
            _recoveryCode.clear();
            _message = 'Two-factor authentication was disabled by the server.';
          });
        }
      });

  Future<void> _newRecoveryCodes() => _run(() async {
        final codes = await widget.endpoints.regenerateMfaRecoveryCodes();
        if (mounted) {
          setState(() {
            _recoveryCodes = codes;
            _message = 'New recovery codes are shown below. Store them safely.';
          });
        }
      });

  @override
  Widget build(BuildContext context) {
    final status = _status;

    return Scaffold(
      appBar: AppBar(title: const Text('Two-factor authentication')),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text('Account protection', style: Theme.of(context).textTheme.titleLarge),
              const SizedBox(height: 8),
              const Text(
                'Two-factor authentication is available when enabled by the server. '
                'Enrollment is not enforced by this app.',
              ),
              const SizedBox(height: 16),
              if (_loadError != null)
                statusMessage(context, _loadError!, isError: true)
              else if (status == null)
                loadingState('Loading MFA status…')
              else
                statusMessage(
                  context,
                  'Enabled: ${status.enabled} · Enrolled: ${status.enrolled} · '
                  'Required by server: ${status.required}',
                ),
              if (_error != null) ...[
                const SizedBox(height: 16),
                statusMessage(context, _error!, isError: true),
              ],
              if (_message != null) ...[
                const SizedBox(height: 16),
                statusMessage(context, _message!),
              ],
              if (_enrollment != null) ...[
                const SizedBox(height: 24),
                Text('Enroll', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                const Text('Secret (keep this private):'),
                SelectableText(_enrollment!.secret),
                const SizedBox(height: 8),
                const Text('Provisioning URI:'),
                SelectableText(_enrollment!.provisioningUri),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _code,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Confirmation code'),
                ),
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: _isBusy ? null : _confirm,
                  child: const Text('Confirm and enable'),
                ),
              ] else if (status != null && !status.enrolled) ...[
                const SizedBox(height: 24),
                FilledButton(
                  onPressed: _isBusy ? null : _enroll,
                  child: const Text('Start enrollment'),
                ),
              ],
              if (_recoveryCodes.isNotEmpty) ...[
                const SizedBox(height: 24),
                Text('Recovery codes', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                const Text('Shown once. Store them in a safe place.'),
                for (final code in _recoveryCodes) SelectableText(code),
              ],
              if (status != null && status.enabled) ...[
                const SizedBox(height: 24),
                Text('Disable two-factor authentication',
                    style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                TextFormField(
                  controller: _disableCode,
                  keyboardType: TextInputType.number,
                  decoration: const InputDecoration(labelText: 'Authenticator code'),
                ),
                const SizedBox(height: 12),
                TextFormField(
                  controller: _recoveryCode,
                  decoration: const InputDecoration(labelText: 'Or recovery code'),
                  obscureText: true,
                ),
                const SizedBox(height: 12),
                OutlinedButton(
                  onPressed: _isBusy ? null : _disable,
                  child: const Text('Disable MFA'),
                ),
                const SizedBox(height: 8),
                OutlinedButton(
                  onPressed: _isBusy ? null : _newRecoveryCodes,
                  child: const Text('Generate new recovery codes'),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
