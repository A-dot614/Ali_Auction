import 'package:material_ui/material_ui.dart';

import '../api/api_exception.dart';
import '../theme/app_theme.dart';

String apiMessage(Object error, String fallback) =>
    error is ApiException ? error.message : fallback;

/// Shared loading/empty/error branches so every screen behaves the same way
/// when the API is slow, empty or unavailable. They are scrollable so large
/// system font sizes never clip the message or retry action.

Widget loadingState([String message = 'Loading…']) => Semantics(
      liveRegion: true,
      label: message,
      child: SafeArea(
        child: Center(
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const CircularProgressIndicator(),
                const SizedBox(height: 16),
                Text(message, textAlign: TextAlign.center),
              ],
            ),
          ),
        ),
      ),
    );

/// Changing form feedback should be announced once it appears.
Widget statusMessage(
  BuildContext context,
  String message, {
  bool isError = false,
  TextAlign textAlign = TextAlign.start,
}) =>
    Semantics(
      liveRegion: true,
      label: message,
      child: Text(
        message,
        textAlign: textAlign,
        style: TextStyle(
          color: isError
              ? Theme.of(context).colorScheme.error
              : Theme.of(context).colorScheme.primary,
        ),
      ),
    );

Widget errorState(
  BuildContext context,
  String message,
  VoidCallback onRetry, {
  String title = 'Something went wrong',
}) =>
    SafeArea(
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(24),
        child: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 420),
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: AppColors.cream200),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 52,
                  height: 52,
                  decoration: BoxDecoration(
                    color: AppColors.dangerSoft,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: const Icon(Icons.error_outline, size: 28, color: AppColors.danger),
                ),
                const SizedBox(height: 14),
                Text(
                  title,
                  style: Theme.of(context).textTheme.titleLarge,
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 8),
                Text(message, textAlign: TextAlign.center),
                const SizedBox(height: 18),
                FilledButton(onPressed: onRetry, child: const Text('Try again')),
              ],
            ),
          ),
        ),
      ),
    );

Widget emptyState(
  String message, {
  IconData icon = Icons.inbox_outlined,
  String? actionLabel,
  VoidCallback? onAction,
}) =>
    SafeArea(
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(24),
        child: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 420),
            padding: const EdgeInsets.all(24),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(20),
              border: Border.all(color: AppColors.cream200),
            ),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 52,
                  height: 52,
                  decoration: BoxDecoration(
                    color: AppColors.brass50,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Icon(icon, size: 28, color: AppColors.brass500),
                ),
                const SizedBox(height: 14),
                Text(message, textAlign: TextAlign.center),
                if (onAction != null && actionLabel != null) ...[
                  const SizedBox(height: 18),
                  FilledButton.tonal(onPressed: onAction, child: Text(actionLabel)),
                ],
              ],
            ),
          ),
        ),
      ),
    );

/// Small helper for consistent, semantic icon buttons.
Widget iconAction({
  required IconData icon,
  required String tooltip,
  required VoidCallback? onPressed,
  Color? color,
}) =>
    Semantics(
      button: true,
      label: tooltip,
      child: IconButton(
        icon: Icon(icon, color: color),
        tooltip: tooltip,
        onPressed: onPressed,
      ),
    );

/// A two-column read-only metric table without any chart dependency.
Widget metricTable(BuildContext context, List<MapEntry<String, String>> rows) {
  if (rows.isEmpty) {
    return const Text('No metrics available.');
  }

  return Container(
    decoration: BoxDecoration(
      color: Colors.white,
      borderRadius: BorderRadius.circular(18),
      border: Border.all(color: AppColors.cream200),
    ),
    child: Column(
      children: [
        for (var i = 0; i < rows.length; i++) ...[
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 13),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    rows[i].key,
                    style: const TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w500,
                      color: Color(0xFF52525B),
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Text(
                  rows[i].value,
                  style: AppTheme.displayStyle(size: 18, weight: FontWeight.w700)
                      .copyWith(fontFeatures: const [FontFeature.tabularFigures()]),
                ),
              ],
            ),
          ),
          if (i < rows.length - 1) const Divider(height: 1),
        ],
      ],
    ),
  );
}
