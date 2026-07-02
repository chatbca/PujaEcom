import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../models/models.dart';
import '../providers/cart_provider.dart';
import '../providers/auth_provider.dart';
import '../theme/app_theme.dart';
import '../widgets/design_system.dart';
import 'login_screen.dart';

class ProductDetailScreen extends StatefulWidget {
  final Product product;

  const ProductDetailScreen({super.key, required this.product});

  @override
  State<ProductDetailScreen> createState() => _ProductDetailScreenState();
}

class _ProductDetailScreenState extends State<ProductDetailScreen> {
  int _quantity = 1;
  bool _isAdding = false;

  void _addToCart() async {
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
    final success = await cartProvider.addItem(
      productId: widget.product.id,
      quantity: _quantity,
    );
    setState(() => _isAdding = false);

    if (mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(success ? 'Added to Cart successfully!' : 'Failed to add item to Cart'),
          backgroundColor: success ? Colors.green : Theme.of(context).colorScheme.error,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final product = widget.product;

    return Scaffold(
      appBar: AppBar(
        title: Text(product.name),
      ),
      body: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            // Product Image Banner
            Container(
              height: 300,
              color: AppColors.ivoryBackground,
              child: product.images.isNotEmpty
                  ? Image.network(
                      getDisplayImageUrl(product.images[0].url),
                      fit: BoxFit.contain,
                      errorBuilder: (context, error, stackTrace) {
                        return Center(
                          child: Icon(
                            Icons.image_not_supported_outlined,
                            size: 64,
                            color: AppColors.primaryGold.withValues(alpha: 0.4),
                          ),
                        );
                      },
                      loadingBuilder: (context, child, loadingProgress) {
                        if (loadingProgress == null) return child;
                        return Center(
                          child: CircularProgressIndicator(
                            value: loadingProgress.expectedTotalBytes != null
                                ? loadingProgress.cumulativeBytesLoaded /
                                    loadingProgress.expectedTotalBytes!
                                : null,
                            strokeWidth: 2,
                            valueColor: AlwaysStoppedAnimation<Color>(
                                AppColors.primaryGold.withValues(alpha: 0.5)),
                          ),
                        );
                      },
                    )
                  : Center(
                      child: Icon(
                        Icons.image_outlined,
                        size: 64,
                        color: AppColors.primaryGold.withValues(alpha: 0.4),
                      ),
                    ),
            ),
            const SizedBox(height: 24),
            
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 20.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Badges
                  Row(
                    children: [
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppColors.lotusPink,
                          borderRadius: BorderRadius.circular(100),
                        ),
                        child: Text(
                          'SACRED',
                          style: textTheme.labelLarge?.copyWith(
                            color: Colors.white,
                            fontSize: 10,
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: AppColors.primaryGold.withValues(alpha: 0.15),
                          borderRadius: BorderRadius.circular(100),
                        ),
                        child: Text(
                          'HANDCRAFTED',
                          style: textTheme.labelLarge?.copyWith(
                            color: AppColors.deepGold,
                            fontSize: 10,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  
                  // Product Name
                  Text(
                    product.name,
                    style: textTheme.headlineLarge,
                  ),
                  const SizedBox(height: 12),
                  
                  // Pricing
                  Row(
                    children: [
                      Text(
                        '₹${product.price.toStringAsFixed(2)}',
                        style: textTheme.headlineMedium?.copyWith(
                          color: AppColors.royalMaroon,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      if (product.compareAtPrice != null && product.compareAtPrice! > product.price) ...[
                        const SizedBox(width: 12),
                        Text(
                          '₹${product.compareAtPrice!.toStringAsFixed(2)}',
                          style: textTheme.bodyMedium?.copyWith(
                            color: AppColors.outline,
                            decoration: TextDecoration.lineThrough,
                          ),
                        ),
                      ],
                    ],
                  ),
                  
                  const SizedBox(height: 16),
                  const LotusDivider(),
                  const SizedBox(height: 16),

                  // Description
                  Text(
                    'Ritual Description',
                    style: textTheme.labelLarge?.copyWith(color: AppColors.royalMaroon),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    product.description.isNotEmpty 
                        ? product.description 
                        : 'Authentic items collected with purity, sourced directly from verified temple craft artisans. Ideal for everyday rituals and festive occasions alike.',
                    style: textTheme.bodyMedium,
                  ),

                  const SizedBox(height: 24),
                  
                  // Quantity Editor
                  Row(
                    children: [
                      Text(
                        'Quantity:',
                        style: textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.bold),
                      ),
                      const Spacer(),
                      Container(
                        decoration: BoxDecoration(
                          border: Border.all(color: AppColors.outlineVariant),
                          borderRadius: BorderRadius.circular(30),
                        ),
                        child: Row(
                          children: [
                            IconButton(
                              icon: const Icon(Icons.remove, color: AppColors.royalMaroon),
                              onPressed: () {
                                if (_quantity > 1) {
                                  setState(() => _quantity--);
                                }
                              },
                            ),
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 16.0),
                              child: Text(
                                _quantity.toString(),
                                style: textTheme.bodyLarge?.copyWith(fontWeight: FontWeight.bold),
                              ),
                            ),
                            IconButton(
                              icon: const Icon(Icons.add, color: AppColors.royalMaroon),
                              onPressed: () {
                                setState(() => _quantity++);
                              },
                            ),
                          ],
                        ),
                      ),
                    ],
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
              : product.stock <= 0 || !product.isAvailable
                  ? ElevatedButton(
                      onPressed: null, // Disabled
                      style: ElevatedButton.styleFrom(
                        backgroundColor: AppColors.outline.withValues(alpha: 0.2),
                        disabledForegroundColor: AppColors.outline,
                      ),
                      child: const Text('OUT OF STOCK'),
                    )
                  : ElevatedButton(
                      onPressed: _addToCart,
                      child: const Text('ADD TO CART'),
                    ),
        ),
      ),
    );
  }
}
