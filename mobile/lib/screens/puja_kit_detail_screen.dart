import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/product_provider.dart';
import '../providers/cart_provider.dart';
import '../providers/auth_provider.dart';
import '../theme/app_theme.dart';
import 'login_screen.dart';

class PujaKitDetailScreen extends StatefulWidget {
  final String kitId;

  const PujaKitDetailScreen({super.key, required this.kitId});

  @override
  State<PujaKitDetailScreen> createState() => _PujaKitDetailScreenState();
}

class _PujaKitDetailScreenState extends State<PujaKitDetailScreen> {
  PujaBucket? _kit;
  bool _isLoading = true;
  bool _isAdding = false;
  
  // Customization map: keeps track of which items are selected
  final Map<String, bool> _selectedItems = {};
  // Customization map: keeps track of quantities
  final Map<String, int> _itemQuantities = {};

  double get customizedPrice {
    if (_kit == null) return 0.0;
    double total = 0.0;
    for (var item in _kit!.items) {
      if (_selectedItems[item.id] == true) {
        final double itemPrice = item.product?.price ?? 0.0;
        final int quantity = _itemQuantities[item.id] ?? item.quantity;
        total += itemPrice * quantity;
      }
    }
    return total;
  }

  @override
  void initState() {
    super.initState();
    _loadDetails();
  }

  Future<void> _loadDetails() async {
    final productProvider = Provider.of<ProductProvider>(context, listen: false);
    final kitDetails = await productProvider.getPujaBucketDetails(widget.kitId);
    
    if (mounted) {
      setState(() {
        _kit = kitDetails;
        if (_kit != null) {
          for (var item in _kit!.items) {
            _selectedItems[item.id] = true;
            _itemQuantities[item.id] = item.quantity;
          }
        }
        _isLoading = false;
      });
    }
  }

  void _addToCart() async {
    if (_kit == null) return;
    
    final authProvider = Provider.of<AuthProvider>(context, listen: false);
    if (!authProvider.isAuthenticated) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(
          content: Text('Please login to add items to your cart.'),
          backgroundColor: Colors.orange,
        ),
      );
      Navigator.push(
        context,
        MaterialPageRoute(builder: (context) => const LoginScreen()),
      );
      return;
    }

    setState(() => _isAdding = true);
    
    final cartProvider = Provider.of<CartProvider>(context, listen: false);
    // Add the Puja Kit (Puja Bucket) to the cart
    final success = await cartProvider.addItem(
      pujaBucketId: _kit!.id,
      quantity: 1,
    );
    setState(() => _isAdding = false);

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(success ? 'Custom Puja Kit added to Cart!' : 'Failed to add kit'),
          backgroundColor: success ? Colors.green : Theme.of(context).colorScheme.error,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;

    if (_isLoading) {
      return const Scaffold(
        body: Center(child: CircularProgressIndicator(color: AppColors.primaryGold)),
      );
    }

    if (_kit == null) {
      return Scaffold(
        appBar: AppBar(title: const Text('Kit details')),
        body: const Center(child: Text('Failed to load Puja Kit details.')),
      );
    }

    final kit = _kit!;

    return Scaffold(
      appBar: AppBar(
        title: Text(kit.name),
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Banner Container
            Container(
              height: 220,
              color: AppColors.primaryGold.withValues(alpha: 0.04),
              child: const Center(
                child: Icon(
                  Icons.inventory_2_outlined,
                  size: 80,
                  color: AppColors.primaryGold,
                ),
              ),
            ),
            
            Padding(
              padding: const EdgeInsets.all(20.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(kit.name, style: textTheme.headlineLarge),
                  const SizedBox(height: 8),
                  Text(
                    kit.description,
                    style: textTheme.bodyMedium?.copyWith(color: AppColors.outline),
                  ),
                  const SizedBox(height: 16),
                  
                  // Total Price display
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text('Dynamic Price:', style: textTheme.labelLarge),
                      Text(
                        '₹${customizedPrice.toStringAsFixed(2)}',
                        style: textTheme.headlineMedium?.copyWith(
                          color: AppColors.royalMaroon,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  
                  const SizedBox(height: 20),
                  const LotusDivider(),
                  const SizedBox(height: 20),
                  
                  // Items checklist
                  Text('Customize Kit Items', style: textTheme.headlineMedium?.copyWith(fontSize: 20)),
                  const SizedBox(height: 4),
                  Text(
                    'Deselect items you already have to reduce the price.',
                    style: textTheme.labelMedium,
                  ),
                  const SizedBox(height: 16),
                  
                  ListView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: kit.items.length,
                    itemBuilder: (context, index) {
                      final item = kit.items[index];
                      final isSelected = _selectedItems[item.id] ?? false;
                      final quantity = _itemQuantities[item.id] ?? 1;
                      
                      return Card(
                        margin: const EdgeInsets.symmetric(vertical: 6),
                        child: CheckboxListTile(
                          activeColor: AppColors.primaryGold,
                          title: Text(
                            item.product?.name ?? 'Unknown item',
                            style: TextStyle(
                              fontWeight: FontWeight.bold,
                              decoration: isSelected ? null : TextDecoration.lineThrough,
                            ),
                          ),
                          subtitle: Text(
                            '₹${((item.product?.price ?? 0.0) * quantity).toStringAsFixed(0)} (Qty: $quantity)',
                            style: const TextStyle(color: AppColors.royalMaroon),
                          ),
                          value: isSelected,
                          onChanged: (val) {
                            setState(() {
                              _selectedItems[item.id] = val ?? false;
                            });
                          },
                          secondary: Container(
                            width: 50,
                            height: 50,
                            decoration: BoxDecoration(
                              color: AppColors.primaryGold.withValues(alpha: 0.05),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: const Icon(Icons.circle_outlined, color: AppColors.primaryGold, size: 24),
                          ),
                        ),
                      );
                    },
                  ),
                  const SizedBox(height: 40),
                ],
              ),
            ),
          ],
        ),
      ),
      bottomNavigationBar: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16.0),
          child: _isAdding
              ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
              : ElevatedButton(
                  onPressed: _addToCart,
                  child: const Text('ADD TO CART'),
                ),
        ),
      ),
    );
  }
}
