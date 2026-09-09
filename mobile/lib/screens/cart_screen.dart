import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/cart_provider.dart';
import '../theme/app_theme.dart';
import '../widgets/design_system.dart';
import 'checkout_screen.dart';

class CartScreen extends StatefulWidget {
  const CartScreen({super.key});

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      Provider.of<CartProvider>(context, listen: false).fetchCart();
    });
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final cartProvider = Provider.of<CartProvider>(context);
    final cart = cartProvider.cart;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Shopping Cart'),
      ),
      body: cartProvider.isLoading && (cart == null || cart.items.isEmpty)
          ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
          : (cart == null || cart.items.isEmpty)
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(
                        Icons.shopping_bag_outlined,
                        size: 80,
                        color: AppColors.outline,
                      ),
                      const SizedBox(height: 16),
                      Text('Your cart is empty', style: textTheme.bodyLarge),
                      const SizedBox(height: 8),
                      Text('Browse offerings to add them here', style: textTheme.labelMedium),
                    ],
                  ),
                )
              : Column(
                  children: [
                    Expanded(
                      child: ListView.separated(
                        padding: const EdgeInsets.all(16),
                        itemCount: cart.items.length,
                        separatorBuilder: (context, index) => const Divider(height: 24),
                        itemBuilder: (context, index) {
                          final item = cart.items[index];
                          final String title = item.name ?? item.product?.name ?? item.pujaBucket?.name ?? 'Sacred Item';
                          final double price = item.price ?? item.product?.price ?? item.pujaBucket?.price ?? 0.0;
                          final String? imageUrl = item.image ?? (item.product != null && item.product!.images.isNotEmpty ? item.product!.images[0].url : null) ?? item.pujaBucket?.image;
                          
                          return Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              // Avatar Container
                              Container(
                                width: 64,
                                height: 64,
                                decoration: BoxDecoration(
                                  color: AppColors.primaryGold.withValues(alpha: 0.05),
                                  borderRadius: BorderRadius.circular(12),
                                  border: Border.all(color: AppColors.primaryGold.withValues(alpha: 0.1)),
                                ),
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(12),
                                  child: (imageUrl != null && imageUrl.isNotEmpty)
                                      ? Image.network(
                                          getDisplayImageUrl(imageUrl),
                                          fit: BoxFit.cover,
                                          errorBuilder: (context, err, stack) => Center(
                                            child: Icon(
                                              item.product != null ? Icons.spa_outlined : Icons.inventory_2_outlined,
                                              color: AppColors.primaryGold,
                                            ),
                                          ),
                                        )
                                      : Center(
                                          child: Icon(
                                            item.product != null ? Icons.spa_outlined : Icons.inventory_2_outlined,
                                            color: AppColors.primaryGold,
                                          ),
                                        ),
                                ),
                              ),
                              const SizedBox(width: 16),
                              
                              // Details
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      title,
                                      style: textTheme.bodyMedium?.copyWith(fontWeight: FontWeight.bold),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      '₹${price.toStringAsFixed(2)}',
                                      style: textTheme.labelLarge?.copyWith(color: AppColors.royalMaroon),
                                    ),
                                    const SizedBox(height: 12),
                                    
                                    // Quantity Selector
                                    Row(
                                      children: [
                                        Container(
                                          decoration: BoxDecoration(
                                            border: Border.all(color: AppColors.outlineVariant),
                                            borderRadius: BorderRadius.circular(20),
                                          ),
                                          child: Row(
                                            children: [
                                              IconButton(
                                                icon: const Icon(Icons.remove, size: 16),
                                                padding: EdgeInsets.zero,
                                                constraints: const BoxConstraints(minWidth: 32, minHeight: 32),
                                                onPressed: () {
                                                  cartProvider.updateQuantity(item.id, item.quantity - 1);
                                                },
                                              ),
                                              Text(
                                                item.quantity.toString(),
                                                style: const TextStyle(fontWeight: FontWeight.bold),
                                              ),
                                              IconButton(
                                                icon: const Icon(Icons.add, size: 16),
                                                padding: EdgeInsets.zero,
                                                constraints: const BoxConstraints(minWidth: 32, minHeight: 32),
                                                onPressed: () {
                                                  cartProvider.updateQuantity(item.id, item.quantity + 1);
                                                },
                                              ),
                                            ],
                                          ),
                                        ),
                                        const Spacer(),
                                        IconButton(
                                          icon: const Icon(Icons.delete_outline, color: AppColors.royalMaroon),
                                          onPressed: () {
                                            cartProvider.removeItem(item.id);
                                          },
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          );
                        },
                      ),
                    ),
                    
                    // Pricing footer
                    Container(
                      padding: const EdgeInsets.all(20),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        boxShadow: [
                          BoxShadow(
                            color: Colors.black.withValues(alpha: 0.05),
                            blurRadius: 10,
                            offset: const Offset(0, -4),
                          ),
                        ],
                      ),
                      child: SafeArea(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text('Subtotal', style: textTheme.bodyLarge),
                                Text(
                                  '₹${cartProvider.subtotal.toStringAsFixed(2)}',
                                  style: textTheme.headlineMedium?.copyWith(
                                    color: AppColors.royalMaroon,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 20),
                            ElevatedButton(
                              onPressed: () {
                                Navigator.push(
                                  context,
                                  MaterialPageRoute(builder: (context) => const CheckoutScreen()),
                                );
                              },
                              child: const Text('PROCEED TO CHECKOUT'),
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
    );
  }
}
