import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class LanguageProvider with ChangeNotifier {
  static String activeLanguageCode = 'en';
  String _currentLanguageCode = 'en';

  String get currentLanguageCode => _currentLanguageCode;

  LanguageProvider() {
    _loadLanguage();
  }

  Future<void> _loadLanguage() async {
    final prefs = await SharedPreferences.getInstance();
    _currentLanguageCode = prefs.getString('language_code') ?? 'en';
    activeLanguageCode = _currentLanguageCode;
    notifyListeners();
  }

  Future<void> setLanguage(String langCode) async {
    if (langCode != _currentLanguageCode) {
      _currentLanguageCode = langCode;
      activeLanguageCode = langCode;
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString('language_code', langCode);
      notifyListeners();
    }
  }

  // Translate static UI labels
  String translate(String key) {
    if (_currentLanguageCode == 'kn') {
      return _kannadaTranslations[key] ?? _englishTranslations[key] ?? key;
    }
    return _englishTranslations[key] ?? key;
  }

  // Translate dynamic data (Product names, Descriptions, Categories)
  String translateData(String? originalText) {
    if (originalText == null || originalText.isEmpty) return '';
    if (_currentLanguageCode == 'en') return originalText;

    final cleaned = originalText.trim().toLowerCase();
    
    // Mappings for seeded categories, product names, and descriptions
    final Map<String, String> dataMappings = {
      // Categories
      'incense & dhoop': 'ಧೂಪ ಮತ್ತು ದೀಪ',
      'puja utensils (vessels)': 'ಪೂಜಾ ಪಾತ್ರೆಗಳು',
      'rangoli items': 'ರಂಗೋಲಿ ಸಾಮಗ್ರಿಗಳು',
      'divine clothes': 'ದೇವತಾ ವಸ್ತ್ರಗಳು',
      'homa items': 'ಹೋಮ ಸಾಮಗ್ರಿಗಳು',

      // Product Names
      'natural sandalwood sticks': 'ನೈಸರ್ಗಿಕ ಶ್ರೀಗಂಧದ ಕಡ್ಡಿಗಳು',
      'handcrafted brass puja thali': 'ಹಸ್ತನಿರ್ಮಿತ ಹಿತ್ತಾಳೆ ಪೂಜಾ ತಟ್ಟೆ',
      'daily worship kit': 'ದೈನಂದಿನ ಪೂಜಾ ಕಿಟ್',

      // Descriptions
      'vedic premium grade organic sandalwood incense sticks': 'ವೈದಿಕ ಪ್ರೀಮಿಯಂ ದರ್ಜೆಯ ಸಾವಯವ ಶ್ರೀಗಂಧದ ಪೂಜಾ ಧೂಪಕಡ್ಡಿಗಳು',
      'engraved 10-inch designer brass plate with accessories': 'ಕೆತ್ತಿದ ೧೦-ಇಂಚಿನ ಡಿಸೈನರ್ ಹಿತ್ತಾಳೆ ತಟ್ಟೆ ಮತ್ತು ಪರಿಕರಗಳು',
      'complete kit containing pooja plate and organic incense sticks': 'ಪೂಜಾ ತಟ್ಟೆ ಮತ್ತು ಸಾವಯವ ಧೂಪಕಡ್ಡಿಗಳನ್ನು ಒಳಗೊಂಡಿರುವ ಸಂಪೂರ್ಣ ಪೂಜಾ ಕಿಟ್',
    };

    return dataMappings[cleaned] ?? originalText;
  }

  static const Map<String, String> _englishTranslations = {
    'app_title': 'Sacred Heritage',
    'menu': 'Menu',
    'profile': 'Profile',
    'settings': 'Settings',
    'cart': 'Cart',
    'categories': 'Categories',
    'home': 'Home',
    'search_hint': 'Search puja kits, products...',
    'view_all': 'View All',
    'featured_kits': 'Featured Puja Kits',
    'popular_products': 'Popular Divine Items',
    'add_to_cart': 'ADD TO CART',
    'buy_now': 'BUY NOW',
    'confirm_logout': 'Confirm Logout',
    'logout_message': 'Are you sure you want to return to the world and logout from the sanctuary?',
    'cancel': 'CANCEL',
    'logout': 'LOGOUT',
    'app_settings': 'Application Settings',
    'app_version': 'App Version',
    'privacy_policy': 'Privacy Policy',
    'privacy_subtitle': 'View data terms and security measures',
    'logout_sanctuary': 'LOGOUT FROM SANCTUARY',
    'select_language': 'Select Language',
    'language': 'Language',
    'kannada': 'ಕನ್ನಡ',
    'english': 'English',
    'addresses': 'Addresses',
    'saved_addresses': 'Saved Addresses',
    'add_address': 'Add Address',
    'no_addresses': 'No addresses found. Add one to checkout.',
    'orders': 'Orders',
    'track_order': 'Track Order',
    'order_details': 'Order Details',
    'total': 'Total',
    'subtotal': 'Subtotal',
    'gst': 'GST',
    'shipping': 'Shipping',
    'free': 'FREE',
    'payment_method': 'Payment Method',
    'cod': 'Cash on Delivery (COD)',
    'card': 'Credit / Debit Card',
    'upi': 'UPI Payment',
    'place_order': 'PLACE ORDER',
    'payment_safety_warning': 'Real payments are not processed yet. Gated.',
    
    // Forms & Details
    'full_name': 'Full Name',
    'phone_number': 'Phone Number',
    'street_address': 'Street Address',
    'city': 'City',
    'state': 'State',
    'postal_code': 'Postal Code',
    'country': 'Country',
    'save_address': 'SAVE ADDRESS',
    'quantity': 'Quantity',
    'shipping_address': 'Shipping Address',
    'payment_method_title': 'Select Payment Method',
    'order_summary': 'Order Summary',
    'item_total': 'Item Total',
    'order_notes': 'Order Notes',
    'add_notes_hint': 'E.g., Please leave package at the door...',
  };

  static const Map<String, String> _kannadaTranslations = {
    'app_title': 'ಪವಿತ್ರ ಪರಂಪರೆ',
    'menu': 'ಪಟ್ಟಿ',
    'profile': 'ಪ್ರೊಫೈಲ್',
    'settings': 'ಸಂಯೋಜನೆಗಳು',
    'cart': 'ಕಾರ್ಟ್',
    'categories': 'ವರ್ಗಗಳು',
    'home': 'ಮುಖಪುಟ',
    'search_hint': 'ಪೂಜಾ ಕಿಟ್‌ಗಳು, ಉತ್ಪನ್ನಗಳನ್ನು ಹುಡುಕಿ...',
    'view_all': 'ಎಲ್ಲ ವೀಕ್ಷಿಸಿ',
    'featured_kits': 'ವಿಶೇಷ ಪೂಜಾ ಕಿಟ್‌ಗಳು',
    'popular_products': 'ಜನಪ್ರಿಯ ದೈವಿಕ ವಸ್ತುಗಳು',
    'add_to_cart': 'ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ',
    'buy_now': 'ಖರೀದಿಸಿ',
    'confirm_logout': 'ನಿರ್ಗಮನ ದೃಢೀಕರಿಸಿ',
    'logout_message': 'ನೀವು ಖಚಿತವಾಗಿ ನಿರ್ಗಮಿಸಲು ಬಯಸುವಿರಾ?',
    'cancel': 'ರದ್ದುಮಾಡಿ',
    'logout': 'ನಿರ್ಗಮಿಸಿ',
    'app_settings': 'ಅಪ್ಲಿಕೇಶನ್ ಸಂಯೋಜನೆಗಳು',
    'app_version': 'ಅಪ್ಲಿಕೇಶನ್ ಆವೃತ್ತಿ',
    'privacy_policy': 'ಗೌಪ್ಯತಾ ನೀತಿ',
    'privacy_subtitle': 'ಮಾಹಿತಿ ನಿಯಮಗಳು ಮತ್ತು ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು',
    'logout_sanctuary': 'ಪೀಠದಿಂದ ನಿರ್ಗಮಿಸಿ',
    'select_language': 'ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    'language': 'ಭಾಷೆ',
    'kannada': 'ಕನ್ನಡ',
    'english': 'English',
    'addresses': 'ವಿಳಾಸಗಳು',
    'saved_addresses': 'ಉಳಿಸಿದ ವಿಳಾಸಗಳು',
    'add_address': 'ವಿಳಾಸ ಸೇರಿಸಿ',
    'no_addresses': 'ಯಾವುದೇ ವಿಳಾಸಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಚೆಕ್‌ಔಟ್‌ಗಾಗಿ ಒಂದನ್ನು ಸೇರಿಸಿ.',
    'orders': 'ಆರ್ಡರ್‌ಗಳು',
    'track_order': 'ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ',
    'order_details': 'ಆರ್ಡರ್ ವಿವರಗಳು',
    'total': 'ಒಟ್ಟು',
    'subtotal': 'ಉಪಮೊತ್ತ',
    'gst': 'ಜಿಎಸ್ಟಿ',
    'shipping': 'ಶಿಪ್ಪಿಂಗ್',
    'free': 'ಉಚಿತ',
    'payment_method': 'ಪಾವತಿ ವಿಧಾನ',
    'cod': 'ವಿತರಣೆಯ ನಂತರ ನಗದು ಪಾವತಿ (COD)',
    'card': 'ಕ್ರೆಡಿಟ್ / ಡೆಬಿಟ್ ಕಾರ್ಡ್',
    'upi': 'ಯುಪಿಐ ಪಾವತಿ',
    'place_order': 'ಆರ್ಡರ್ ಮಾಡಿ',
    'payment_safety_warning': 'ನೈಜ ಪಾವತಿಗಳನ್ನು ಇನ್ನೂ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲಾಗಿಲ್ಲ.',

    // Forms & Details
    'full_name': 'ಪೂರ್ಣ ಹೆಸರು',
    'phone_number': 'ಫೋನ್ ಸಂಖ್ಯೆ',
    'street_address': 'ಬೀದಿ ವಿಳಾಸ',
    'city': 'ನಗರ',
    'state': 'ರಾಜ್ಯ',
    'postal_code': 'ಅಂಚೆ ಸಂಖ್ಯೆ (ಪಿನ್ ಕೋಡ್)',
    'country': 'ದೇಶ',
    'save_address': 'ವಿಳಾಸ ಉಳಿಸಿ',
    'quantity': 'ಪ್ರಮಾಣ',
    'shipping_address': 'ಶಿಪ್ಪಿಂಗ್ ವಿಳಾಸ',
    'payment_method_title': 'ಪಾವತಿ ವಿಧಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    'order_summary': 'ಆರ್ಡರ್ ಸಾರಾಂಶ',
    'item_total': 'ವಸ್ತುಗಳ ಒಟ್ಟು ಮೊತ್ತ',
    'order_notes': 'ಆರ್ಡರ್ ಟಿಪ್ಪಣಿಗಳು',
    'add_notes_hint': 'ಉದಾಹರಣೆಗೆ, ದಯವಿಟ್ಟು ಪ್ಯಾಕೇಜ್ ಅನ್ನು ಬಾಗಿಲಲ್ಲಿ ಇರಿಸಿ...',
  };
}
