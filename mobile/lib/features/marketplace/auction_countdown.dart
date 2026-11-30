import 'dart:async';

import 'package:material_ui/material_ui.dart';

/// Owns the one-second tick so the auction detail screen is not rebuilt every
/// second. Timing stays anchored to the server-supplied timestamp.
class AuctionCountdown extends StatefulWidget {
  const AuctionCountdown({
    super.key,
    required this.endsAt,
    required this.serverTime,
    required this.fetchedAt,
  });

  final String endsAt;
  final String serverTime;
  final DateTime fetchedAt;

  @override
  State<AuctionCountdown> createState() => _AuctionCountdownState();
}

class _AuctionCountdownState extends State<AuctionCountdown> {
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  String _remaining() {
    final endsAt = DateTime.tryParse(widget.endsAt);
    if (endsAt == null) return '';

    final serverNow = DateTime.tryParse(widget.serverTime) ?? DateTime.now();
    final adjustedNow = serverNow.add(DateTime.now().difference(widget.fetchedAt));
    final remaining = endsAt.difference(adjustedNow);

    if (remaining <= Duration.zero) return 'Ended';

    final days = remaining.inDays;
    final hours = remaining.inHours % 24;
    final minutes = remaining.inMinutes % 60;
    final seconds = remaining.inSeconds % 60;
    final time = '${hours.toString().padLeft(2, '0')}:'
        '${minutes.toString().padLeft(2, '0')}:'
        '${seconds.toString().padLeft(2, '0')}';
    return days > 0 ? '$days d $time' : time;
  }

  @override
  Widget build(BuildContext context) {
    final value = _remaining();
    if (value.isEmpty) return const SizedBox.shrink();

    return Semantics(
      label: 'Time remaining $value',
      child: Text('Time remaining: $value'),
    );
  }
}
