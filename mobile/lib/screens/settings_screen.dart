import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:package_info_plus/package_info_plus.dart';
import '../providers/auth_provider.dart';
import '../providers/cart_provider.dart';
import '../providers/language_provider.dart';
import '../theme/app_theme.dart';
import 'login_screen.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  String _appVersion = '1.0.0';
  String _buildNumber = '1';

  @override
  void initState() {
    super.initState();
    _loadPackageInfo();
  }

  Future<void> _loadPackageInfo() async {
    try {
      final info = await PackageInfo.fromPlatform();
      setState(() {
        _appVersion = info.version;
        _buildNumber = info.buildNumber;
      });
    } catch (e) {
      debugPrint('Error loading package info: $e');
    }
  }

  void _logout() {
    final langProvider = Provider.of<LanguageProvider>(context, listen: false);
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(
          langProvider.translate('confirm_logout'),
          style: GoogleFonts.ebGaramond(
            fontWeight: FontWeight.bold,
            color: AppColors.royalMaroon,
          ),
        ),
        content: Text(langProvider.translate('logout_message')),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text(langProvider.translate('cancel'), style: const TextStyle(color: AppColors.outline)),
          ),
          TextButton(
            onPressed: () {
              Navigator.pop(context); // Close dialog
              final cartProvider = Provider.of<CartProvider>(context, listen: false);
              cartProvider.clearLocal();
              
              final authProvider = Provider.of<AuthProvider>(context, listen: false);
              authProvider.logout();

              Navigator.of(context).pushAndRemoveUntil(
                MaterialPageRoute(builder: (context) => const LoginScreen()),
                (route) => false,
              );
            },
            child: Text(langProvider.translate('logout'), style: const TextStyle(color: Colors.red, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }

  void _showLanguageSelector(BuildContext context) {
    final langProvider = Provider.of<LanguageProvider>(context, listen: false);
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.ivoryBackground,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) {
        return SafeArea(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 40,
                  height: 4,
                  decoration: BoxDecoration(
                    color: AppColors.outlineVariant,
                    borderRadius: BorderRadius.circular(2),
                  ),
                ),
                const SizedBox(height: 16),
                Text(
                  langProvider.translate('select_language'),
                  style: GoogleFonts.ebGaramond(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: AppColors.royalMaroon,
                  ),
                ),
                const SizedBox(height: 20),
                ListTile(
                  leading: const Icon(Icons.language, color: AppColors.deepGold),
                  title: const Text('English'),
                  trailing: langProvider.currentLanguageCode == 'en'
                      ? const Icon(Icons.check, color: AppColors.royalMaroon)
                      : null,
                  onTap: () {
                    langProvider.setLanguage('en');
                    Navigator.pop(context);
                  },
                ),
                const Divider(),
                ListTile(
                  leading: const Icon(Icons.language, color: AppColors.deepGold),
                  title: const Text('ಕನ್ನಡ (Kannada)'),
                  trailing: langProvider.currentLanguageCode == 'kn'
                      ? const Icon(Icons.check, color: AppColors.royalMaroon)
                      : null,
                  onTap: () {
                    langProvider.setLanguage('kn');
                    Navigator.pop(context);
                  },
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final langProvider = Provider.of<LanguageProvider>(context);

    return Scaffold(
      appBar: AppBar(
        title: Text(langProvider.translate('settings')),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Settings Cards
            Text(
              langProvider.translate('app_settings'),
              style: textTheme.bodyLarge?.copyWith(
                fontWeight: FontWeight.bold,
                color: AppColors.deepGold,
              ),
            ),
            const SizedBox(height: 12),

            Card(
              child: Column(
                children: [
                  ListTile(
                    leading: const Icon(Icons.info_outline, color: AppColors.royalMaroon),
                    title: Text(langProvider.translate('app_version')),
                    trailing: Text(
                      'v$_appVersion ($_buildNumber)',
                      style: GoogleFonts.inter(
                        fontWeight: FontWeight.bold,
                        color: AppColors.outline,
                      ),
                    ),
                  ),
                  const Divider(height: 1),
                  ListTile(
                    leading: const Icon(Icons.language, color: AppColors.royalMaroon),
                    title: Text(langProvider.translate('language')),
                    subtitle: Text(langProvider.currentLanguageCode == 'kn' ? 'ಕನ್ನಡ' : 'English'),
                    trailing: const Icon(Icons.chevron_right, color: AppColors.outline),
                    onTap: () => _showLanguageSelector(context),
                  ),
                  const Divider(height: 1),
                  ListTile(
                    leading: const Icon(Icons.privacy_tip_outlined, color: AppColors.royalMaroon),
                    title: Text(langProvider.translate('privacy_policy')),
                    subtitle: Text(langProvider.translate('privacy_subtitle')),
                    trailing: const Icon(Icons.open_in_new, size: 16, color: AppColors.outline),
                    onTap: () {
                      ScaffoldMessenger.of(context).showSnackBar(
                        const SnackBar(content: Text('Privacy Policy link available soon.')),
                      );
                    },
                  ),
                ],
              ),
            ),
            const SizedBox(height: 32),

            ElevatedButton.icon(
              onPressed: _logout,
              icon: const Icon(Icons.logout),
              label: Text(langProvider.translate('logout_sanctuary')),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red.shade900,
                foregroundColor: Colors.white,
              ),
            ),
            const SizedBox(height: 40),

            const LotusDivider(),
            const SizedBox(height: 24),
            Text(
              'Sacred Heritage Platform',
              textAlign: TextAlign.center,
              style: textTheme.labelSmall?.copyWith(
                color: AppColors.outline.withValues(alpha: 0.7),
                letterSpacing: 1.5,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
