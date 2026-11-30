import 'package:intl/intl.dart';

String formatMinor(int amountMinor, String currency) {
  return NumberFormat.currency(
    locale: 'en_CA',
    symbol: currency == 'CAD' ? '\$' : '$currency ',
    decimalDigits: 2,
  ).format(amountMinor / 100);
}
