import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppColors {
  // Sacred Heritage Color Palette
  static const Color primaryGold = Color(0xFFD4AF37);
  static const Color deepGold = Color(0xFF735C00);
  static const Color saffronRust = Color(0xFFE67E22);
  static const Color royalMaroon = Color(0xFF7B1E3A);
  static const Color ivoryBackground = Color(0xFFFFFDF8);
  static const Color surfaceDim = Color(0xFFDBDAD5);
  
  static const Color templeIndigo = Color(0xFF1B1C19);
  static const Color lotusPink = Color(0xFFA03B56);
  static const Color lotusPinkLight = Color(0xFFFF93AA);
  static const Color onSurface = Color(0xFF1B1C19);
  static const Color outline = Color(0xFF7F7663);
  static const Color outlineVariant = Color(0xFFD0C5AF);
}

class AppTheme {
  static ThemeData get lightTheme {
    return ThemeData(
      useMaterial3: true,
      colorScheme: const ColorScheme(
        brightness: Brightness.light,
        primary: AppColors.deepGold,
        onPrimary: Colors.white,
        primaryContainer: AppColors.primaryGold,
        onPrimaryContainer: Color(0xFF554300),
        secondary: AppColors.saffronRust,
        onSecondary: Colors.white,
        tertiary: AppColors.royalMaroon,
        onTertiary: Colors.white,
        error: Color(0xFFBA1A1A),
        onError: Colors.white,
        surface: AppColors.ivoryBackground,
        onSurface: AppColors.onSurface,
        outline: AppColors.outline,
        outlineVariant: AppColors.outlineVariant,
      ),
      scaffoldBackgroundColor: AppColors.ivoryBackground,
      appBarTheme: const AppBarTheme(
        backgroundColor: Colors.transparent,
        elevation: 0,
        centerTitle: true,
        iconTheme: IconThemeData(color: AppColors.royalMaroon),
        titleTextStyle: TextStyle(
          color: AppColors.royalMaroon,
          fontSize: 22,
          fontWeight: FontWeight.w600,
        ),
      ),
      textTheme: TextTheme(
        displayLarge: GoogleFonts.ebGaramond(
          fontSize: 48,
          fontWeight: FontWeight.w600,
          height: 1.1,
          letterSpacing: -0.02,
          color: AppColors.royalMaroon,
        ),
        headlineLarge: GoogleFonts.ebGaramond(
          fontSize: 32,
          fontWeight: FontWeight.w500,
          height: 1.2,
          color: AppColors.royalMaroon,
        ),
        headlineMedium: GoogleFonts.ebGaramond(
          fontSize: 24,
          fontWeight: FontWeight.w500,
          height: 1.3,
          color: AppColors.royalMaroon,
        ),
        bodyLarge: GoogleFonts.inter(
          fontSize: 18,
          fontWeight: FontWeight.w400,
          height: 1.6,
          color: AppColors.onSurface,
        ),
        bodyMedium: GoogleFonts.inter(
          fontSize: 16,
          fontWeight: FontWeight.w400,
          height: 1.6,
          color: AppColors.onSurface,
        ),
        labelLarge: GoogleFonts.inter(
          fontSize: 14,
          fontWeight: FontWeight.w600,
          height: 1.2,
          letterSpacing: 0.1,
          color: AppColors.deepGold,
        ),
        labelMedium: GoogleFonts.inter(
          fontSize: 12,
          fontWeight: FontWeight.w500,
          height: 1.2,
          color: AppColors.outline,
        ),
      ),
      cardTheme: CardThemeData(
        color: AppColors.ivoryBackground,
        elevation: 2,
        shadowColor: AppColors.primaryGold.withValues(alpha: 0.15),
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(24),
          side: BorderSide(
            color: AppColors.primaryGold.withValues(alpha: 0.1),
            width: 1,
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: false,
        contentPadding: const EdgeInsets.symmetric(vertical: 12, horizontal: 4),
        enabledBorder: const UnderlineInputBorder(
          borderSide: BorderSide(color: AppColors.royalMaroon, width: 1.5),
        ),
        focusedBorder: const UnderlineInputBorder(
          borderSide: BorderSide(color: AppColors.primaryGold, width: 2.0),
        ),
        errorBorder: const UnderlineInputBorder(
          borderSide: BorderSide(color: Color(0xFFBA1A1A), width: 1.5),
        ),
        focusedErrorBorder: const UnderlineInputBorder(
          borderSide: BorderSide(color: Color(0xFFBA1A1A), width: 2.0),
        ),
        labelStyle: GoogleFonts.inter(
          color: AppColors.outline,
          fontSize: 14,
        ),
        floatingLabelStyle: GoogleFonts.inter(
          color: AppColors.royalMaroon,
          fontWeight: FontWeight.w600,
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: AppColors.primaryGold,
          foregroundColor: Colors.white,
          elevation: 2,
          shadowColor: AppColors.primaryGold.withValues(alpha: 0.3),
          padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 24),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(100), // Pill shaped
          ),
          textStyle: GoogleFonts.inter(
            fontSize: 14,
            fontWeight: FontWeight.bold,
            letterSpacing: 0.1,
          ),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: AppColors.primaryGold,
          side: const BorderSide(color: AppColors.primaryGold, width: 1.5),
          padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 24),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(100),
          ),
          textStyle: GoogleFonts.inter(
            fontSize: 14,
            fontWeight: FontWeight.bold,
            letterSpacing: 0.1,
          ),
        ),
      ),
    );
  }
}

// Special custom widget decorations for "Sacred Heritage" look and feel
class LotusDivider extends StatelessWidget {
  const LotusDivider({super.key});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Container(
            height: 1,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  AppColors.primaryGold.withValues(alpha: 0.0),
                  AppColors.primaryGold.withValues(alpha: 0.5),
                ],
              ),
            ),
          ),
        ),
        const Padding(
          padding: EdgeInsets.symmetric(horizontal: 16),
          child: Icon(
            Icons.wb_sunny_outlined, // Fallback icon representing a sun/lotus motif
            color: AppColors.primaryGold,
            size: 18,
          ),
        ),
        Expanded(
          child: Container(
            height: 1,
            decoration: BoxDecoration(
              gradient: LinearGradient(
                colors: [
                  AppColors.primaryGold.withValues(alpha: 0.5),
                  AppColors.primaryGold.withValues(alpha: 0.0),
                ],
              ),
            ),
          ),
        ),
      ],
    );
  }
}
