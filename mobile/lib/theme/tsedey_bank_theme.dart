import 'package:flutter/material.dart';

const Color tsedeyPrimary = Color(0xFF2FA4A9);
const Color tsedeyPrimaryDark = Color(0xFF237D81);
const Color tsedeySecondary = Color(0xFFF2D21B);
const Color tsedeyAccent = Color(0xFFD9BC18);
const Color tsedeyBackground = Color(0xFFF9FCFC);
const Color tsedeySurfaceAlt = Color(0xFFEEF8F8);
const Color tsedeyBorder = Color(0xFFCFE2E2);
const Color tsedeyCard = Colors.white;
const Color tsedeyText = Color(0xFF17343A);
const Color tsedeyTextSoft = Color(0xFF5F777D);
const Color tsedeySuccess = Color(0xFF2F7A57);
const Color tsedeySuccessBg = Color(0xFFF5F0C9);
const Color tsedeyWarning = Color(0xFFB07A2A);
const Color tsedeyWarningBg = Color(0xFFFDF6D6);
const Color tsedeyDanger = Color(0xFFB23A3A);
const Color tsedeyDangerBg = Color(0xFFF9E8E8);
const Color tsedeyInfo = tsedeyPrimary;
const Color tsedeyInfoBg = Color(0xFFE4F5F5);
const Color tsedeySecondarySoft = Color(0xFFD9EFEF);
const Color tsedeyAccentSoft = Color(0xFFFCF6CF);
const Color tsedeyShadow = Color(0x1417343A);
const Color tsedeyPrimarySoft = Color(0xFFE4F5F5);
const Color tsedeyBorderStrong = Color(0xFFB9D8D8);
const Color tsedeySurfaceElevated = Color(0xFFF4FBFB);
const Color tsedeyTextMutedDark = Color(0xFF48666C);

// Backward-compatible aliases for existing imports while screens migrate.
const Color tsedeyPrimaryDeep = tsedeyPrimaryDark;
const Color tsedeyRoseTint = tsedeySecondarySoft;
const Color tsedeySurfaceTint = tsedeySurfaceAlt;
const Color tsedeyMutedText = tsedeyTextSoft;

final ThemeData tsedeyBankTheme = ThemeData(
  useMaterial3: true,
  primaryColor: tsedeyPrimary,
  scaffoldBackgroundColor: tsedeyBackground,
  cardColor: tsedeyCard,
  colorScheme: const ColorScheme(
    brightness: Brightness.light,
    primary: tsedeyPrimary,
    onPrimary: Colors.white,
    secondary: tsedeySecondary,
    onSecondary: tsedeyText,
    error: tsedeyDanger,
    onError: Colors.white,
    surface: tsedeyCard,
    onSurface: tsedeyText,
    tertiary: tsedeyAccent,
    onTertiary: tsedeyText,
  ),
  textTheme: const TextTheme(
    headlineSmall: TextStyle(color: tsedeyText, fontWeight: FontWeight.bold),
    titleLarge: TextStyle(color: tsedeyText, fontWeight: FontWeight.bold),
    titleMedium: TextStyle(color: tsedeyText, fontWeight: FontWeight.w600),
    bodyLarge: TextStyle(color: tsedeyText, fontWeight: FontWeight.w400),
    bodyMedium: TextStyle(color: tsedeyText, fontWeight: FontWeight.w400),
    bodySmall: TextStyle(color: tsedeyTextSoft, fontWeight: FontWeight.w400),
    labelLarge: TextStyle(color: tsedeyPrimaryDark, fontWeight: FontWeight.w700),
  ),
  cardTheme: const CardThemeData(
    elevation: 0,
    color: tsedeyCard,
    margin: EdgeInsets.zero,
    shape: RoundedRectangleBorder(
      borderRadius: BorderRadius.all(Radius.circular(20)),
      side: BorderSide(color: tsedeyBorder),
    ),
  ),
  appBarTheme: const AppBarTheme(
    backgroundColor: Colors.white,
    foregroundColor: tsedeyText,
    elevation: 0,
    centerTitle: false,
  ),
  inputDecorationTheme: InputDecorationTheme(
    filled: true,
    fillColor: tsedeySurfaceAlt,
    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 16),
    border: OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: const BorderSide(color: tsedeyBorder),
    ),
    enabledBorder: OutlineInputBorder(
      borderRadius: BorderRadius.circular(16),
      borderSide: const BorderSide(color: tsedeyBorder),
    ),
    focusedBorder: const OutlineInputBorder(
      borderRadius: BorderRadius.all(Radius.circular(16)),
      borderSide: BorderSide(color: tsedeySecondary, width: 1.6),
    ),
  ),
  elevatedButtonTheme: ElevatedButtonThemeData(
    style: ElevatedButton.styleFrom(
      backgroundColor: tsedeyPrimary,
      foregroundColor: Colors.white,
      minimumSize: const Size.fromHeight(52),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  outlinedButtonTheme: OutlinedButtonThemeData(
    style: OutlinedButton.styleFrom(
      foregroundColor: tsedeyPrimaryDark,
      side: const BorderSide(color: tsedeyPrimary),
      minimumSize: const Size.fromHeight(52),
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  textButtonTheme: TextButtonThemeData(
    style: TextButton.styleFrom(
      foregroundColor: tsedeyPrimaryDark,
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  filledButtonTheme: FilledButtonThemeData(
    style: FilledButton.styleFrom(
      backgroundColor: tsedeyPrimary,
      foregroundColor: Colors.white,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
      textStyle: const TextStyle(fontWeight: FontWeight.w700),
    ),
  ),
  bottomNavigationBarTheme: const BottomNavigationBarThemeData(
    backgroundColor: Colors.white,
    selectedItemColor: tsedeyPrimaryDark,
    unselectedItemColor: tsedeyMutedText,
    elevation: 10,
    type: BottomNavigationBarType.fixed,
  ),
  navigationBarTheme: const NavigationBarThemeData(
    backgroundColor: Colors.white,
    indicatorColor: Color(0x1F2FA4A9),
    labelTextStyle: WidgetStatePropertyAll(TextStyle(fontWeight: FontWeight.w600)),
  ),
  chipTheme: ChipThemeData(
    backgroundColor: tsedeySecondarySoft,
    selectedColor: tsedeyPrimarySoft,
    secondarySelectedColor: tsedeyAccentSoft,
    side: const BorderSide(color: tsedeyBorder),
    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(999)),
    labelStyle: const TextStyle(color: tsedeyPrimaryDark, fontWeight: FontWeight.w600),
  ),
  dividerTheme: const DividerThemeData(
    color: tsedeyBorder,
    thickness: 1,
    space: 1,
  ),
);
