import 'package:flutter/material.dart';

class TsedeyBankLogo extends StatelessWidget {
  const TsedeyBankLogo({
    super.key,
    this.width = 120,
    this.height,
  });

  final double width;
  final double? height;

  @override
  Widget build(BuildContext context) {
    return Image.asset(
      'assets/images/tsedey-bank-logo.png',
      width: width,
      height: height,
      fit: BoxFit.contain,
      errorBuilder: (context, error, stackTrace) {
        return SizedBox(
          width: width,
          height: height,
          child: const Text(
            'Tsedey Bank',
            textAlign: TextAlign.center,
          ),
        );
      },
    );
  }
}
