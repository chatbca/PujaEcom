import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/product_provider.dart';
import '../theme/app_theme.dart';
import 'product_list_screen.dart';

class CategoriesScreen extends StatelessWidget {
  final bool showBackButton;

  const CategoriesScreen({super.key, this.showBackButton = true});

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;
    final productProvider = Provider.of<ProductProvider>(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Ritual Categories'),
        leading: showBackButton ? null : const SizedBox.shrink(),
      ),
      body: productProvider.isLoading && productProvider.categories.isEmpty
          ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
          : ListView.separated(
              padding: const EdgeInsets.all(16.0),
              itemCount: productProvider.categories.length,
              separatorBuilder: (context, index) => const SizedBox(height: 16),
              itemBuilder: (context, index) {
                final category = productProvider.categories[index];
                return GestureDetector(
                  onTap: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => ProductListScreen(
                          categoryId: category.id,
                          categoryName: category.name,
                        ),
                      ),
                    );
                  },
                  child: Card(
                    clipBehavior: Clip.antiAlias,
                    elevation: 3,
                    child: Container(
                      height: 120,
                      decoration: BoxDecoration(
                        color: AppColors.primaryGold.withValues(alpha: 0.04),
                      ),
                      child: Row(
                        children: [
                          Expanded(
                            flex: 3,
                            child: Padding(
                              padding: const EdgeInsets.all(16.0),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                mainAxisAlignment: MainAxisAlignment.center,
                                children: [
                                  Text(
                                    category.name,
                                    style: textTheme.headlineMedium?.copyWith(
                                      fontSize: 20,
                                      color: AppColors.royalMaroon,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    category.description ?? 'Sacred collection for traditional rituals',
                                    maxLines: 2,
                                    overflow: TextOverflow.ellipsis,
                                    style: textTheme.bodyMedium?.copyWith(
                                      color: AppColors.outline,
                                      fontSize: 13,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ),
                          Expanded(
                            flex: 2,
                            child: Container(
                              color: AppColors.primaryGold.withValues(alpha: 0.08),
                              child: const Center(
                                child: Icon(
                                  Icons.spa_outlined,
                                  color: AppColors.primaryGold,
                                  size: 48,
                                ),
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
    );
  }
}
