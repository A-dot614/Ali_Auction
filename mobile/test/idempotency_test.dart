import 'package:flutter_test/flutter_test.dart';

import 'package:aliauction_mobile/core/utils/idempotency.dart';

void main() {
  group('newIdempotencyKey', () {
    test('generates unique RFC 4122 version 4 identifiers', () {
      final keys = List<String>.generate(50, (_) => newIdempotencyKey('bid'));

      expect(keys.toSet().length, 50);
      for (final key in keys) {
        final uuid = key.substring('bid-'.length);
        expect(uuid, matches(RegExp(r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$')));
      }
    });

    test('supports an unprefixed key', () {
      expect(
        newIdempotencyKey(''),
        matches(RegExp(r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$')),
      );
    });
  });
}
