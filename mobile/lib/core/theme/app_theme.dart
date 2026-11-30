import 'package:material_ui/material_ui.dart';

/// AliAuction.ca house design tokens — Obsidian Black, Ember Orange, Sunburst Yellow & Warm Ivory.
class AppColors {
  static const forest = Color(0xFFD9480F);
  static const forestDeep = Color(0xFF9A3412);
  static const forestMid = Color(0xFFF97316);
  static const forestSoft = Color(0xFFFFF4ED);

  static const ink = Color(0xFF0B0B0C);
  static const ink800 = Color(0xFF161618);
  static const ink700 = Color(0xFF27272A);

  static const brass = Color(0xFFFACC15);
  static const brass500 = Color(0xFFEAB308);
  static const brass700 = Color(0xFFA16207);
  static const brass100 = Color(0xFFFEF9C3);
  static const brass50 = Color(0xFFFEFCE8);

  static const cream = Color(0xFFFFFCF5);
  static const cream100 = Color(0xFFFFF7E6);
  static const cream200 = Color(0xFFF5E8CC);
  static const cream300 = Color(0xFFE8D4AC);

  static const danger = Color(0xFFB91C1C);
  static const dangerSoft = Color(0xFFFEF2F2);
  static const success = Color(0xFFC2410C);
  static const successSoft = Color(0xFFFFF4ED);
}

class AppTheme {
  static const seed = Color(0xFFEA580C);

  /// Accessibility: all interactive controls get a 48px minimum target.
  static const minTouchTarget = Size(48, 48);

  static TextStyle displayStyle({
    double size = 24,
    FontWeight weight = FontWeight.w600,
    Color color = AppColors.ink,
    double? height,
  }) =>
      TextStyle(
        fontFamily: 'Georgia',
        fontFamilyFallback: const ['serif'],
        fontSize: size,
        fontWeight: weight,
        letterSpacing: -0.3,
        color: color,
        height: height,
      );

  static TextStyle eyebrowStyle({Color color = AppColors.brass500}) => TextStyle(
        fontSize: 11,
        fontWeight: FontWeight.w700,
        letterSpacing: 1.8,
        color: color,
      );

  static ThemeData light() {
    const scheme = ColorScheme(
      brightness: Brightness.light,
      primary: AppColors.forest,
      onPrimary: AppColors.cream,
      primaryContainer: AppColors.forestSoft,
      onPrimaryContainer: AppColors.forestDeep,
      secondary: AppColors.brass,
      onSecondary: AppColors.ink,
      secondaryContainer: AppColors.brass50,
      onSecondaryContainer: AppColors.brass700,
      tertiary: AppColors.ink700,
      onTertiary: AppColors.cream,
      error: AppColors.danger,
      onError: Colors.white,
      errorContainer: AppColors.dangerSoft,
      onErrorContainer: AppColors.danger,
      surface: Colors.white,
      onSurface: AppColors.ink,
      onSurfaceVariant: Color(0xFF52525B),
      outline: AppColors.cream300,
      outlineVariant: AppColors.cream200,
      surfaceContainerLowest: Colors.white,
      surfaceContainerLow: AppColors.cream,
      surfaceContainer: AppColors.cream100,
      surfaceContainerHigh: AppColors.cream200,
      surfaceContainerHighest: AppColors.cream300,
    );

    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: AppColors.cream,
      appBarTheme: AppBarTheme(
        backgroundColor: AppColors.ink,
        foregroundColor: AppColors.cream,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: displayStyle(
          size: 20,
          weight: FontWeight.w600,
          color: AppColors.cream,
        ),
        iconTheme: const IconThemeData(color: AppColors.cream),
        surfaceTintColor: Colors.transparent,
      ),
      cardTheme: CardThemeData(
        color: Colors.white,
        elevation: 0,
        margin: EdgeInsets.zero,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: AppColors.cream200),
        ),
      ),
      dividerTheme: const DividerThemeData(
        color: AppColors.cream200,
        thickness: 1,
        space: 24,
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: Colors.white,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        labelStyle: const TextStyle(color: Color(0xFF52525B), fontWeight: FontWeight.w500),
        hintStyle: const TextStyle(color: Color(0xFF71717A)),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.cream300),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.cream300),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.forestMid, width: 1.6),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.danger),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: const BorderSide(color: AppColors.danger, width: 1.6),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: AppColors.forest,
          foregroundColor: AppColors.cream,
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w600),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.brass,
          foregroundColor: AppColors.ink,
          elevation: 0,
          minimumSize: const Size.fromHeight(48),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontSize: 15, fontWeight: FontWeight.w700),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: AppColors.forest,
          minimumSize: minTouchTarget,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          textStyle: const TextStyle(fontWeight: FontWeight.w600),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.ink800,
          backgroundColor: Colors.white,
          minimumSize: minTouchTarget,
          side: const BorderSide(color: AppColors.cream300),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
          textStyle: const TextStyle(fontWeight: FontWeight.w600),
        ),
      ),
      iconButtonTheme: IconButtonThemeData(
        style: IconButton.styleFrom(minimumSize: minTouchTarget),
      ),
      chipTheme: ChipThemeData(
        backgroundColor: Colors.white,
        selectedColor: AppColors.forest,
        side: const BorderSide(color: AppColors.cream300),
        shape: const StadiumBorder(),
        labelStyle: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: AppColors.ink800),
      ),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: AppColors.ink,
        contentTextStyle: const TextStyle(color: AppColors.cream, fontWeight: FontWeight.w500),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
      textTheme: TextTheme(
        headlineMedium: displayStyle(size: 28, weight: FontWeight.w600),
        headlineSmall: displayStyle(size: 22, weight: FontWeight.w600),
        titleLarge: displayStyle(size: 20, weight: FontWeight.w600),
        titleMedium: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, color: AppColors.ink),
        bodyMedium: const TextStyle(fontSize: 14, color: AppColors.ink800, height: 1.45),
        bodySmall: const TextStyle(fontSize: 12, color: Color(0xFF52525B), height: 1.4),
      ),
    );
  }
}
