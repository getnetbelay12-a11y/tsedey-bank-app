import 'package:flutter/material.dart';

import '../../../../widgets/tsedey_bank_logo.dart';
import '../../../../theme/tsedey_bank_theme.dart';

class SplashScreen extends StatelessWidget {
  const SplashScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            colors: [Colors.white, tsedeySurfaceAlt, Color(0xFFFFFBE5)],
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
          ),
        ),
        child: const SafeArea(
          child: Center(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TsedeyBankLogo(width: 172),
                SizedBox(height: 20),
                Text(
                  'Tsedey Bank',
                  style: TextStyle(
                    color: tsedeyPrimaryDark,
                    fontSize: 28,
                    fontWeight: FontWeight.w700,
                    letterSpacing: 0.4,
                  ),
                ),
                SizedBox(height: 6),
                Text(
                  'Bank for all!',
                  style: TextStyle(
                    color: tsedeyTextSoft,
                    fontSize: 15,
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
