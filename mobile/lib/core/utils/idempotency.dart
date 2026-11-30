import 'dart:math';

/// Generate an RFC 4122 version-4 UUID for write idempotency keys.
/// Using a fresh key per attempt makes retries safe; reusing the same key
/// for a retried request lets the server deduplicate it.
String newIdempotencyKey([String prefix = 'mobile']) {
  final random = Random.secure();
  final bytes = List<int>.generate(16, (_) => random.nextInt(256));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  final hex = bytes.map((byte) => byte.toRadixString(16).padLeft(2, '0')).join();
  final uuid = '${hex.substring(0, 8)}-${hex.substring(8, 12)}-'
      '${hex.substring(12, 16)}-${hex.substring(16, 20)}-${hex.substring(20)}';

  return prefix.isEmpty ? uuid : '$prefix-$uuid';
}
