import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/product_provider.dart';
import '../providers/cart_provider.dart';
import '../theme/app_theme.dart';
import 'product_detail_screen.dart';
import '../widgets/design_system.dart';

class ProductListScreen extends StatefulWidget {
  final String? categoryId;
  final String? categoryName;
  final String? searchQuery;

  const ProductListScreen({
    super.key,
    this.categoryId,
    this.categoryName,
    this.searchQuery,
  });

  @override
  State<ProductListScreen> createState() => _ProductListScreenState();
}

class _ProductListScreenState extends State<ProductListScreen> {
  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      Provider.of<ProductProvider>(context, listen: false).fetchProducts(
        categoryId: widget.categoryId,
        search: widget.searchQuery,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final productProvider = Provider.of<ProductProvider>(context);

    String title = widget.categoryName ?? 'Sacred offerings';
    if (widget.searchQuery != null) {
      title = 'Search: "${widget.searchQuery}"';
    }

    return Scaffold(
      appBar: AppBar(
        title: Text(title),
      ),
      body: productProvider.isLoading
          ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
          : productProvider.products.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      const Icon(Icons.sentiment_dissatisfied_outlined, size: 60, color: AppColors.outline),
                      const SizedBox(height: 16),
                      Text('No items found in this section', style: textTheme.bodyLarge),
                    ],
                  ),
                )
              : GridView.builder(
                  padding: const EdgeInsets.all(16),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 16,
                    crossAxisSpacing: 16,
                    childAspectRatio: 0.75,
                  ),
                  itemCount: productProvider.products.length,
                  itemBuilder: (context, index) {
                    final product = productProvider.products[index];
                    final imageUrl = product.images.isNotEmpty ? product.images[0].url : '';
                    return ProductShowcaseCard(
                      imagePath: imageUrl,
                      productName: product.name,
                      price: '₹${product.price.toStringAsFixed(0)}',
                      rating: 4.5,
                      reviews: 8,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => ProductDetailScreen(product: product),
                          ),
                        );
                      },
                    );
                  },
                ),
    );
  }
}
