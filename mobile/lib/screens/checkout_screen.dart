import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/auth_provider.dart';
import '../providers/cart_provider.dart';
import '../services/api_service.dart';
import '../services/razorpay/razorpay_service.dart';
import '../theme/app_theme.dart';
import '../widgets/design_system.dart';
import 'address_screen.dart';
import 'payment_success_screen.dart';

class CheckoutScreen extends StatefulWidget {
  const CheckoutScreen({super.key});

  @override
  State<CheckoutScreen> createState() => _CheckoutScreenState();
}

class _CheckoutScreenState extends State<CheckoutScreen> {
  final ApiService _api = ApiService();
  final RazorpayPaymentService _razorpayService = createRazorpayService();
  Address? _selectedAddress;
  String _paymentMethod = 'RAZORPAY'; // Default to Razorpay online payment
  bool _isSubmitting = false;
  bool _showItemsBreakdown = true;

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
        final list = (data['data'] is Map ? data['data']['addresses'] as List? : null)
            ?? data['addresses'] as List?
            ?? [];
        final addresses = list.map((a) => Address.fromJson(a)).toList();

        if (addresses.isNotEmpty && mounted) {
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
    if (result != null && mounted) {
      setState(() => _selectedAddress = result);
    }
  }

  void _editCurrentAddress() async {
    if (_selectedAddress == null) return;
    final Address? result = await showModalBottomSheet<Address?>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => AddressFormSheet(initialAddress: _selectedAddress),
    );
    if (result != null && mounted) {
      setState(() => _selectedAddress = result);
    }
  }

  void _addNewAddress() async {
    final Address? result = await showModalBottomSheet<Address?>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => const AddressFormSheet(),
    );
    if (result != null && mounted) {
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

    final cartProvider = Provider.of<CartProvider>(context, listen: false);
    if (cartProvider.cart == null || cartProvider.cart!.items.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Your cart is empty. Please add items before checkout.')),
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
        final razorpayOrder = resJson['data']['razorpayOrder'];

        // If paying with Razorpay, launch checkout modal and verify
        if (_paymentMethod == 'RAZORPAY') {
          if (razorpayOrder == null) {
            throw Exception('Razorpay checkout details not returned by server.');
          }

          if (!mounted) return;
          final authProvider = Provider.of<AuthProvider>(context, listen: false);
          final user = authProvider.currentUser;

          final keyId = razorpayOrder['keyId']?.toString() ?? 'rzp_test_TZpwFUaag8MfCo';
          final rzpOrderId = razorpayOrder['id']?.toString() ?? '';
          final amount = (razorpayOrder['amount'] as num?)?.toInt() ?? 0;

          final result = await _razorpayService.openCheckout(
            keyId: keyId,
            orderId: rzpOrderId,
            amountInPaise: amount,
            name: 'Puja E-Commerce',
            description: 'Offering #${orderData['orderNumber'] ?? orderId}',
            customerName: user?.name ?? _selectedAddress!.name,
            customerEmail: user?.email ?? 'devotee@pujaapp.com',
            customerPhone: user?.phone ?? _selectedAddress!.phone,
          );

          if (!mounted) return;

          if (result.dismissed) {
            setState(() => _isSubmitting = false);
            ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(
                content: Text('Payment cancelled. Your order remains pending and can be paid anytime.'),
                backgroundColor: Colors.orange,
              ),
            );
            return;
          }

          if (!result.success || result.paymentId == null || result.signature == null) {
            setState(() => _isSubmitting = false);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(result.errorMessage ?? 'Payment failed. Please try again.'),
                backgroundColor: Colors.red,
              ),
            );
            return;
          }

          // Verify Payment Signature on Backend
          final verifyRes = await _api.post('/payments/verify-razorpay', {
            'orderId': orderId,
            'razorpay_order_id': result.orderId ?? rzpOrderId,
            'razorpay_payment_id': result.paymentId,
            'razorpay_signature': result.signature,
          });

          final verifyJson = jsonDecode(verifyRes.body);
          if (verifyRes.statusCode != 200) {
            if (!mounted) return;
            setState(() => _isSubmitting = false);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                content: Text(verifyJson['message'] ?? 'Payment verification failed on server.'),
                backgroundColor: Colors.red,
              ),
            );
            return;
          }
        }

        if (!mounted) return;
        // Clear local cart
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
            SnackBar(
              content: Text(resJson['message'] ?? 'Failed to place order.'),
              backgroundColor: Colors.red,
            ),
          );
        }
      }
    } catch (e) {
      debugPrint('Place order error: $e');
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Order processing failed: $e'),
            backgroundColor: Colors.red,
          ),
        );
      }
    }

    if (mounted) {
      setState(() => _isSubmitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final cartProvider = Provider.of<CartProvider>(context);
    final cart = cartProvider.cart;
    final items = cart?.items ?? [];

    return Scaffold(
      appBar: AppBar(
        title: const Text('Checkout & Offerings'),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // 1. SHIPPING ADDRESS SECTION
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Shipping Address', style: textTheme.headlineMedium?.copyWith(fontSize: 18)),
                if (_selectedAddress != null)
                  TextButton.icon(
                    onPressed: _addNewAddress,
                    icon: const Icon(Icons.add, size: 16),
                    label: const Text('Add New'),
                  ),
              ],
            ),
            const SizedBox(height: 10),
            Card(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: const BorderSide(color: AppColors.outlineVariant),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    if (_selectedAddress == null) ...[
                      const Center(
                        child: Column(
                          children: [
                            Icon(Icons.location_on_outlined, size: 40, color: AppColors.primaryGold),
                            SizedBox(height: 8),
                            Text(
                              'No shipping address selected',
                              style: TextStyle(fontWeight: FontWeight.w600),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: ElevatedButton.icon(
                              onPressed: _addNewAddress,
                              icon: const Icon(Icons.add_location_alt_outlined, size: 18),
                              label: const Text('ADD ADDRESS'),
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: OutlinedButton(
                              onPressed: _changeAddress,
                              child: const Text('SAVED LIST'),
                            ),
                          ),
                        ],
                      ),
                    ] else ...[
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            children: [
                              const Icon(Icons.location_on, color: AppColors.primaryGold, size: 20),
                              const SizedBox(width: 8),
                              Text(
                                _selectedAddress!.name,
                                style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                              ),
                            ],
                          ),
                          if (_selectedAddress!.isDefault)
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                              decoration: BoxDecoration(
                                color: AppColors.primaryGold.withValues(alpha: 0.15),
                                borderRadius: BorderRadius.circular(6),
                              ),
                              child: const Text(
                                'DEFAULT',
                                style: TextStyle(fontSize: 10, fontWeight: FontWeight.bold, color: AppColors.royalMaroon),
                              ),
                            ),
                        ],
                      ),
                      const SizedBox(height: 8),
                      Text(
                        '${_selectedAddress!.streetAddress}, ${_selectedAddress!.city}, ${_selectedAddress!.state} - ${_selectedAddress!.postalCode}',
                        style: const TextStyle(color: AppColors.onSurface, fontSize: 14, height: 1.3),
                      ),
                      const SizedBox(height: 6),
                      Row(
                        children: [
                          const Icon(Icons.phone, size: 14, color: AppColors.outline),
                          const SizedBox(width: 6),
                          Text('Phone: ${_selectedAddress!.phone}', style: const TextStyle(color: AppColors.outline, fontSize: 13)),
                        ],
                      ),
                      const SizedBox(height: 16),
                      const Divider(height: 1),
                      const SizedBox(height: 8),
                      // Action buttons: Edit, Change, Add New
                      Row(
                        mainAxisAlignment: MainAxisAlignment.end,
                        children: [
                          TextButton.icon(
                            onPressed: _editCurrentAddress,
                            icon: const Icon(Icons.edit_outlined, size: 16, color: AppColors.royalMaroon),
                            label: const Text('Edit Address', style: TextStyle(color: AppColors.royalMaroon, fontWeight: FontWeight.bold)),
                          ),
                          const SizedBox(width: 8),
                          TextButton.icon(
                            onPressed: _changeAddress,
                            icon: const Icon(Icons.swap_horiz, size: 16),
                            label: const Text('Change'),
                          ),
                        ],
                      ),
                    ],
                  ],
                ),
              ),
            ),

            const SizedBox(height: 24),
            const LotusDivider(),
            const SizedBox(height: 24),

            // 2. OFFERINGS BREAKDOWN IN THIS ORDER
            if (items.isNotEmpty) ...[
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Offerings in this Order (${items.length})', style: textTheme.headlineMedium?.copyWith(fontSize: 18)),
                  IconButton(
                    icon: Icon(_showItemsBreakdown ? Icons.keyboard_arrow_up : Icons.keyboard_arrow_down),
                    onPressed: () => setState(() => _showItemsBreakdown = !_showItemsBreakdown),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              if (_showItemsBreakdown)
                Card(
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(16),
                    side: const BorderSide(color: AppColors.outlineVariant),
                  ),
                  child: ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    padding: const EdgeInsets.all(12),
                    itemCount: items.length,
                    separatorBuilder: (context, i) => const Divider(height: 16),
                    itemBuilder: (context, i) {
                      final it = items[i];
                      final title = it.name ?? it.product?.name ?? it.pujaBucket?.name ?? 'Sacred Item';
                      final price = it.price ?? it.product?.price ?? it.pujaBucket?.price ?? 0.0;
                      final imgUrl = it.image ?? (it.product != null && it.product!.images.isNotEmpty ? it.product!.images[0].url : null) ?? it.pujaBucket?.image;

                      return Row(
                        children: [
                          Container(
                            width: 44,
                            height: 44,
                            decoration: BoxDecoration(
                              color: AppColors.primaryGold.withValues(alpha: 0.06),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(8),
                              child: (imgUrl != null && imgUrl.isNotEmpty)
                                  ? Image.network(
                                      getDisplayImageUrl(imgUrl),
                                      fit: BoxFit.cover,
                                      errorBuilder: (c, e, s) => const Icon(Icons.spa_outlined, color: AppColors.primaryGold, size: 20),
                                    )
                                  : const Icon(Icons.spa_outlined, color: AppColors.primaryGold, size: 20),
                            ),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  title,
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  '₹${price.toStringAsFixed(2)} × ${it.quantity}',
                                  style: const TextStyle(fontSize: 12, color: AppColors.outline),
                                ),
                              ],
                            ),
                          ),
                          Text(
                            '₹${(price * it.quantity).toStringAsFixed(2)}',
                            style: const TextStyle(fontWeight: FontWeight.bold, fontSize: 14, color: AppColors.royalMaroon),
                          ),
                        ],
                      );
                    },
                  ),
                ),
              const SizedBox(height: 24),
              const LotusDivider(),
              const SizedBox(height: 24),
            ],

            // 3. PAYMENT METHOD SECTION
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Mode of Payment', style: textTheme.headlineMedium?.copyWith(fontSize: 18)),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  decoration: BoxDecoration(
                    color: Colors.green.withValues(alpha: 0.1),
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Row(
                    children: [
                      Icon(Icons.shield_outlined, size: 14, color: Colors.green),
                      SizedBox(width: 4),
                      Text(
                        '256-Bit SSL Encrypted',
                        style: TextStyle(fontSize: 11, fontWeight: FontWeight.bold, color: Colors.green),
                      ),
                    ],
                  ),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Column(
              children: [
                _buildPaymentOption(
                  'RAZORPAY',
                  'Pay Online (Cards, UPI, NetBanking, Wallets)',
                  Icons.lock_outline,
                  subtitle: 'Instant & 100% Secure payment via Razorpay',
                  badge: 'FAST & RECOMMENDED',
                ),
                _buildPaymentOption(
                  'COD',
                  'Cash On Delivery (COD)',
                  Icons.money_outlined,
                  subtitle: 'Pay with cash at your doorstep upon delivery',
                ),
              ],
            ),

            const SizedBox(height: 24),
            const LotusDivider(),
            const SizedBox(height: 24),

            // 4. RECEIPT SUMMARY / AMOUNT BREAKDOWN
            Text('Amount & Receipt Summary', style: textTheme.headlineMedium?.copyWith(fontSize: 18)),
            const SizedBox(height: 12),
            Card(
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(16),
                side: const BorderSide(color: AppColors.outlineVariant),
              ),
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: Column(
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Items Total', style: TextStyle(fontSize: 14)),
                        Text('₹${cartProvider.subtotal.toStringAsFixed(2)}', style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600)),
                      ],
                    ),
                    const SizedBox(height: 10),
                    const Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('Express Temple Delivery', style: TextStyle(fontSize: 14)),
                        Text('FREE', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold, fontSize: 14)),
                      ],
                    ),
                    const SizedBox(height: 10),
                    const Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('Sacred Packaging & Handling', style: TextStyle(fontSize: 14)),
                        Text('FREE', style: TextStyle(color: Colors.green, fontWeight: FontWeight.bold, fontSize: 14)),
                      ],
                    ),
                    const Padding(
                      padding: EdgeInsets.symmetric(vertical: 12.0),
                      child: Divider(height: 1),
                    ),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('Grand Total', style: textTheme.headlineMedium?.copyWith(fontSize: 18, fontWeight: FontWeight.bold)),
                        Text(
                          '₹${cartProvider.subtotal.toStringAsFixed(2)}',
                          style: textTheme.headlineMedium?.copyWith(
                            color: AppColors.royalMaroon,
                            fontSize: 22,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),

            const SizedBox(height: 36),

            // 5. SECURE SUBMIT BUTTON
            _isSubmitting
                ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
                : ElevatedButton(
                    onPressed: _placeOrder,
                    style: ElevatedButton.styleFrom(
                      minimumSize: const Size.fromHeight(54),
                      backgroundColor: AppColors.primaryGold,
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                    ),
                    child: Text(
                      _paymentMethod == 'RAZORPAY'
                          ? 'PAY ₹${cartProvider.subtotal.toStringAsFixed(2)} SECURELY'
                          : 'PLACE CASH ON DELIVERY ORDER (₹${cartProvider.subtotal.toStringAsFixed(2)})',
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, letterSpacing: 0.5),
                    ),
                  ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildPaymentOption(
    String val,
    String title,
    IconData icon, {
    String? subtitle,
    String? badge,
  }) {
    final isSelected = _paymentMethod == val;
    return Card(
      color: isSelected ? AppColors.primaryGold.withValues(alpha: 0.06) : Colors.white,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: isSelected ? AppColors.primaryGold : AppColors.outlineVariant,
          width: isSelected ? 2.0 : 1.0,
        ),
      ),
      margin: const EdgeInsets.symmetric(vertical: 6),
      child: InkWell(
        borderRadius: BorderRadius.circular(16),
        onTap: () => setState(() => _paymentMethod = val),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 14.0),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: isSelected ? AppColors.primaryGold.withValues(alpha: 0.15) : Colors.grey.withValues(alpha: 0.1),
                ),
                child: Icon(
                  icon,
                  color: isSelected ? AppColors.royalMaroon : Colors.grey.shade700,
                  size: 22,
                ),
              ),
              const SizedBox(width: 14),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Flexible(
                          child: Text(
                            title,
                            style: TextStyle(
                              fontWeight: isSelected ? FontWeight.bold : FontWeight.w600,
                              color: isSelected ? AppColors.royalMaroon : AppColors.onSurface,
                              fontSize: 14,
                            ),
                          ),
                        ),
                        if (badge != null) ...[
                          const SizedBox(width: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                            decoration: BoxDecoration(
                              color: AppColors.primaryGold,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              badge,
                              style: const TextStyle(
                                fontSize: 9,
                                fontWeight: FontWeight.bold,
                                color: Colors.white,
                              ),
                            ),
                          ),
                        ],
                      ],
                    ),
                    if (subtitle != null) ...[
                      const SizedBox(height: 3),
                      Text(
                        subtitle,
                        style: TextStyle(
                          fontSize: 12,
                          color: isSelected ? AppColors.royalMaroon.withValues(alpha: 0.8) : Colors.grey.shade600,
                        ),
                      ),
                    ],
                  ],
                ),
              ),
              const SizedBox(width: 8),
              if (isSelected)
                const Icon(Icons.check_circle, color: AppColors.primaryGold, size: 24)
              else
                Icon(Icons.circle_outlined, color: AppColors.outline.withValues(alpha: 0.4), size: 24),
            ],
          ),
        ),
      ),
    );
  }
}
