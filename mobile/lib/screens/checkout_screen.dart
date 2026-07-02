import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/cart_provider.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';
import 'address_screen.dart';
import 'payment_success_screen.dart';

class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key});

  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  final ApiService _api = ApiService();
  Address? _selectedAddress;
  String _paymentMethod = 'COD'; // COD, RAZORPAY, CARD, UPI
  bool _isSubmitting = false;
  static const bool paymentGatewayEnabled = false; // Flag to enable/disable payment gateway integrations

  @override
  void initState() {
    super.initState();
    _loadDefaultAddress();
  }

  Future<void> _loadDefaultAddress() async {
    try {
      final response = await _api.get('/addresses');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        // Backend returns { status, data: { addresses: [...] } }
        final list = (data['data'] is Map ? data['data']['addresses'] as List? : null)
            ?? data['addresses'] as List?
            ?? [];
        final addresses = list.map((a) => Address.fromJson(a)).toList();
        
        if (addresses.isNotEmpty) {
          setState(() {
            _selectedAddress = addresses.firstWhere(
              (a) => a.isDefault,
              orElse: () => addresses.first,
            );
          });
        }
      }

    } catch (e) {
      debugPrint('Error loading default address: $e');
    }
  }

  void _changeAddress() async {
    final Address? result = await Navigator.push(
      context,
      MaterialPageRoute(
        builder: (context) => const AddressScreen(selectMode: true),
      ),
    );
    if (result != null) {
      setState(() => _selectedAddress = result);
    }
  }

  void _placeOrder() async {
    if (_selectedAddress == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please select or add a shipping address.')),
      );
      return;
    }

    setState(() => _isSubmitting = true);

    try {
      final response = await _api.post('/orders', {
        'addressId': _selectedAddress!.id,
        'paymentMethod': _paymentMethod,
      });

      final resJson = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        final orderData = resJson['data']['order'];
        final String orderId = orderData['id'];
        
        if (!mounted) return;
        // Clear local cart
        final cartProvider = Provider.of<CartProvider>(context, listen: false);
        await cartProvider.clear();

        if (mounted) {
          Navigator.pushAndRemoveUntil(
            context,
            MaterialPageRoute(
              builder: (context) => PaymentSuccessScreen(orderId: orderId),
            ),
            (route) => route.isFirst,
          );
        }
      } else {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(resJson['message'] ?? 'Failed to place order.')),
          );
        }
      }
    } catch (e) {
      debugPrint('Place order error: $e');
    }

    setState(() => _isSubmitting = false);
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final cartProvider = Provider.of<CartProvider>(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Checkout Details'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Shipping Address Box
            Text('Shipping Destination', style: textTheme.headlineMedium?.copyWith(fontSize: 18)),
            const SizedBox(height: 10),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (_selectedAddress == null) ...[
                      const Text('No address selected.'),
                      const SizedBox(height: 8),
                      OutlinedButton(
                        onPressed: _changeAddress,
                        child: const Text('ADD ADDRESS'),
                      ),
                    ] else ...[
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Text(
                            _selectedAddress!.name,
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                          ),
                          TextButton(
                            onPressed: _changeAddress,
                            child: const Text('Change'),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      Text(
                        '${_selectedAddress!.streetAddress}, ${_selectedAddress!.city}, ${_selectedAddress!.state} - ${_selectedAddress!.postalCode}',
                        style: const TextStyle(color: AppColors.onSurface),
                      ),
                      const SizedBox(height: 4),
                      Text('Phone: ${_selectedAddress!.phone}'),
                    ],
                  ],
                ),
              ),
            ),
            
            const SizedBox(height: 24),
            const LotusDivider(),
            const SizedBox(height: 24),

            // Payment Options
            Text('Payment Method', style: textTheme.headlineMedium?.copyWith(fontSize: 18)),
            const SizedBox(height: 12),
            Column(
              children: [
                _buildPaymentOption('COD', 'Cash On Delivery (COD)', Icons.money_outlined),
                if (paymentGatewayEnabled) ...[
                  _buildPaymentOption('UPI', 'UPI Gateway (QR/PhonePe/GPay)', Icons.qr_code_outlined),
                  _buildPaymentOption('CARD', 'Credit / Debit Card', Icons.credit_card_outlined),
                ],
              ],
            ),

            const SizedBox(height: 24),
            const LotusDivider(),
            const SizedBox(height: 24),

            // Order Totals Summary
            Text('Receipt Summary', style: textTheme.headlineMedium?.copyWith(fontSize: 18)),
            const SizedBox(height: 12),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Items Total'),
                Text('₹${cartProvider.subtotal.toStringAsFixed(2)}'),
              ],
            ),
            const SizedBox(height: 8),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: const [
                Text('Delivery Charges'),
                Text('FREE', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold)),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Grand Total', style: textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.bold)),
                Text(
                  '₹${cartProvider.subtotal.toStringAsFixed(2)}',
                  style: textTheme.headlineMedium?.copyWith(
                    color: AppColors.royalMaroon,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 40),
            
            _isSubmitting
                ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
                : ElevatedButton(
                    onPressed: _placeOrder,
                    child: const Text('PLACE SECURED ORDER'),
                  ),
          ],
        ),
      ),
    );
  }

  Widget _buildPaymentOption(String val, String title, IconData icon) {
    final isSelected = _paymentMethod == val;
    return Card(
      color: isSelected ? AppColors.primaryGold.withValues(alpha: 0.05) : Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: isSelected ? AppColors.primaryGold : AppColors.outlineVariant,
          width: isSelected ? 1.5 : 1.0,
        ),
      ),
      margin: const EdgeInsets.symmetric(vertical: 6),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: () => setState(() => _paymentMethod = val),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 16.0),
          child: Row(
            children: [
              Icon(icon, color: isSelected ? AppColors.primaryGold : AppColors.royalMaroon),
              const SizedBox(width: 16),
              Expanded(
                child: Text(
                  title,
                  style: TextStyle(
                    fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
                    color: isSelected ? AppColors.deepGold : AppColors.onSurface,
                  ),
                ),
              ),
              if (isSelected)
                const Icon(Icons.check_circle, color: AppColors.primaryGold)
              else
                Icon(Icons.circle_outlined, color: AppColors.outline.withValues(alpha: 0.5)),
            ],
          ),
        ),
      ),
    );
  }
}
