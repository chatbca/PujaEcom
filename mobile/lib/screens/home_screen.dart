import 'dart:ui';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/product_provider.dart';
import '../providers/cart_provider.dart';
import '../theme/app_theme.dart';
import 'package:google_fonts/google_fonts.dart';
import 'categories_screen.dart';
import 'product_list_screen.dart';
import 'product_detail_screen.dart';
import 'puja_kit_detail_screen.dart';
import 'cart_screen.dart';
import 'order_tracking_screen.dart';
import 'login_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  int _currentIndex = 0;
  final TextEditingController _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final productProvider = Provider.of<ProductProvider>(context, listen: false);
      productProvider.fetchCategories();
      productProvider.fetchProducts(isFeatured: true);
      productProvider.fetchPujaBuckets();

      final cartProvider = Provider.of<CartProvider>(context, listen: false);
      cartProvider.fetchCart();
    });
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
  }

  Widget _buildHomeContent(ProductProvider productProvider) {
    final textTheme = Theme.of(context).textTheme;

    return SingleChildScrollView(
      padding: const EdgeInsets.only(top: 80, bottom: 20), // Compensate for floating app bar
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Search Box with Gold outline Focus
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
            child: Container(
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(30),
                boxShadow: [
                  BoxShadow(
                    color: AppColors.primaryGold.withValues(alpha: 0.08),
                    blurRadius: 15,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: TextField(
                controller: _searchController,
                onSubmitted: (val) {
                  if (val.isNotEmpty) {
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => ProductListScreen(searchQuery: val),
                      ),
                    );
                  }
                },
                decoration: InputDecoration(
                  hintText: 'Search for sacred offerings...',
                  hintStyle: textTheme.bodyMedium?.copyWith(color: AppColors.outline),
                  prefixIcon: const Icon(Icons.search, color: AppColors.royalMaroon),
                  contentPadding: const EdgeInsets.symmetric(vertical: 14),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(30),
                    borderSide: BorderSide(color: AppColors.primaryGold.withValues(alpha: 0.2)),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(30),
                    borderSide: const BorderSide(color: AppColors.primaryGold, width: 1.5),
                  ),
                ),
              ),
            ),
          ),

          const SizedBox(height: 24),

          // Categories Slider
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('Ritual Categories', style: textTheme.headlineMedium),
                TextButton(
                  onPressed: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(builder: (context) => const CategoriesScreen()),
                    );
                  },
                  child: const Text('View All'),
                ),
              ],
            ),
          ),
          const SizedBox(height: 8),
          
          SizedBox(
            height: 110,
            child: productProvider.isLoading && productProvider.categories.isEmpty
                ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
                : ListView.builder(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    itemCount: productProvider.categories.length,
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
                        child: Container(
                          width: 85,
                          margin: const EdgeInsets.symmetric(horizontal: 6),
                          child: Column(
                            children: [
                              Container(
                                width: 64,
                                height: 64,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: AppColors.primaryGold.withValues(alpha: 0.08),
                                  border: Border.all(color: AppColors.primaryGold.withValues(alpha: 0.2)),
                                ),
                                child: const Center(
                                  child: Icon(Icons.spa_outlined, color: AppColors.royalMaroon, size: 28),
                                ),
                              ),
                              const SizedBox(height: 8),
                              Text(
                                category.name,
                                textAlign: TextAlign.center,
                                maxLines: 1,
                                overflow: TextOverflow.ellipsis,
                                style: textTheme.labelMedium?.copyWith(
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.onSurface,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
          ),

          const Padding(
            padding: EdgeInsets.symmetric(horizontal: 32, vertical: 16),
            child: LotusDivider(),
          ),

          // Customizable Puja Kits Section (Puja Buckets)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Text('Curated Puja Kits', style: textTheme.headlineMedium),
          ),
          const SizedBox(height: 12),
          
          productProvider.isLoading && productProvider.pujaBuckets.isEmpty
              ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
              : SizedBox(
                  height: 240,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    itemCount: productProvider.pujaBuckets.length,
                    itemBuilder: (context, index) {
                      final bucket = productProvider.pujaBuckets[index];
                      return GestureDetector(
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (context) => PujaKitDetailScreen(kitId: bucket.id),
                            ),
                          );
                        },
                        child: Container(
                          width: 180,
                          margin: const EdgeInsets.symmetric(horizontal: 6),
                          child: Card(
                            elevation: 3,
                            clipBehavior: Clip.antiAlias,
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.stretch,
                              children: [
                                Expanded(
                                  child: Container(
                                    color: AppColors.primaryGold.withValues(alpha: 0.05),
                                    child: const Center(
                                      child: Icon(
                                        Icons.inventory_2_outlined,
                                        color: AppColors.primaryGold,
                                        size: 48,
                                      ),
                                    ),
                                  ),
                                ),
                                Padding(
                                  padding: const EdgeInsets.all(12.0),
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        bucket.name,
                                        maxLines: 1,
                                        overflow: TextOverflow.ellipsis,
                                        style: textTheme.bodyMedium?.copyWith(
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                      const SizedBox(height: 4),
                                      Row(
                                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                        children: [
                                          Text(
                                            '₹${bucket.price.toStringAsFixed(0)}',
                                            style: textTheme.labelLarge?.copyWith(
                                              color: AppColors.royalMaroon,
                                              fontSize: 15,
                                            ),
                                          ),
                                          const Text(
                                            'Customize',
                                            style: TextStyle(
                                              color: AppColors.saffronRust,
                                              fontSize: 11,
                                              fontWeight: FontWeight.bold,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      );
                    },
                  ),
                ),

          const SizedBox(height: 24),

          // Featured Products Section
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16.0),
            child: Text('Auspicious Offerings', style: textTheme.headlineMedium),
          ),
          const SizedBox(height: 12),

          productProvider.isLoading && productProvider.products.isEmpty
              ? const Center(child: CircularProgressIndicator(color: AppColors.primaryGold))
              : GridView.builder(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 12,
                    crossAxisSpacing: 12,
                    childAspectRatio: 0.75,
                  ),
                  itemCount: productProvider.products.length,
                  itemBuilder: (context, index) {
                    final product = productProvider.products[index];
                    return GestureDetector(
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => ProductDetailScreen(product: product),
                          ),
                        );
                      },
                      child: Card(
                        elevation: 2,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            // Product Image mockup container
                            Expanded(
                              child: Container(
                                decoration: BoxDecoration(
                                  color: AppColors.primaryGold.withValues(alpha: 0.03),
                                  borderRadius: const BorderRadius.only(
                                    topLeft: Radius.circular(24),
                                    topRight: Radius.circular(24),
                                  ),
                                ),
                                child: const Center(
                                  child: Icon(Icons.palette_outlined, color: AppColors.outline, size: 36),
                                ),
                              ),
                            ),
                            Padding(
                              padding: const EdgeInsets.all(12.0),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    product.name,
                                    maxLines: 1,
                                    overflow: TextOverflow.ellipsis,
                                    style: textTheme.bodyMedium?.copyWith(
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    children: [
                                      Text(
                                        '₹${product.price.toStringAsFixed(0)}',
                                        style: textTheme.labelLarge?.copyWith(
                                          color: AppColors.royalMaroon,
                                          fontSize: 16,
                                        ),
                                      ),
                                      IconButton(
                                        icon: const Icon(Icons.add_shopping_cart, color: AppColors.primaryGold, size: 20),
                                        padding: EdgeInsets.zero,
                                        constraints: const BoxConstraints(),
                                         onPressed: () async {
                                           final messenger = ScaffoldMessenger.of(context);
                                           final success = await Provider.of<CartProvider>(context, listen: false)
                                               .addItem(productId: product.id, quantity: 1);
                                           if (success) {
                                             messenger.showSnackBar(
                                               const SnackBar(
                                                 content: Text('Added to cart'),
                                                 duration: Duration(seconds: 1),
                                               ),
                                             );
                                           }
                                         },
                                      ),
                                    ],
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
        ],
      ),
    );
  }

  Widget _buildProfileTab() {
    final textTheme = Theme.of(context).textTheme;
    final authProvider = Provider.of<AuthProvider>(context);
    final user = authProvider.currentUser;

    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const CircleAvatar(
              radius: 50,
              backgroundColor: AppColors.primaryGold,
              child: Icon(Icons.person, size: 60, color: Colors.white),
            ),
            const SizedBox(height: 24),
            Text(
              user?.name ?? 'Devotee',
              style: textTheme.headlineMedium,
            ),
            const SizedBox(height: 8),
            Text(
              user?.email ?? user?.phone ?? '',
              style: textTheme.bodyMedium?.copyWith(color: AppColors.outline),
            ),
            const SizedBox(height: 16),
            const LotusDivider(),
            const SizedBox(height: 32),
            OutlinedButton.icon(
              onPressed: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (context) => const OrderTrackingScreen()),
                );
              },
              icon: const Icon(Icons.local_shipping_outlined),
              label: const Text('MY ORDERS & TRACKING'),
            ),
            const SizedBox(height: 16),
            ElevatedButton.icon(
               onPressed: () async {
                 final navigator = Navigator.of(context);
                 await authProvider.logout();
                 navigator.pushReplacement(
                   MaterialPageRoute(builder: (context) => const LoginScreen()),
                 );
               },
              icon: const Icon(Icons.logout),
              label: const Text('SIGN OUT'),
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.royalMaroon,
              ),
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final productProvider = Provider.of<ProductProvider>(context);
    final cartProvider = Provider.of<CartProvider>(context);

    // Floating header backdrop filter structure
    final appBar = PreferredSize(
      preferredSize: const Size.fromHeight(70),
      child: ClipRRect(
        child: BackdropFilter(
          filter: ImageFilter.blur(sigmaX: 10, sigmaY: 10),
          child: Container(
            color: AppColors.ivoryBackground.withValues(alpha: 0.8),
            child: SafeArea(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16.0),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Sacred Heritage',
                      style: GoogleFonts.ebGaramond(
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                        color: AppColors.royalMaroon,
                      ),
                    ),
                    Row(
                      children: [
                        Stack(
                          children: [
                            IconButton(
                              icon: const Icon(Icons.shopping_bag_outlined, color: AppColors.royalMaroon),
                              onPressed: () {
                                Navigator.push(
                                  context,
                                  MaterialPageRoute(builder: (context) => const CartScreen()),
                                );
                              },
                            ),
                            if (cartProvider.cart != null && cartProvider.cart!.items.isNotEmpty)
                              Positioned(
                                right: 6,
                                top: 6,
                                child: Container(
                                  padding: const EdgeInsets.all(4),
                                  decoration: const BoxDecoration(
                                    shape: BoxShape.circle,
                                    color: AppColors.lotusPink,
                                  ),
                                  child: Text(
                                    cartProvider.cart!.items.length.toString(),
                                    style: const TextStyle(
                                      color: Colors.white,
                                      fontSize: 10,
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                              ),
                          ],
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );

    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: _currentIndex == 0 ? appBar : null,
      body: _currentIndex == 0
          ? _buildHomeContent(productProvider)
          : _currentIndex == 1
              ? const CategoriesScreen(showBackButton: false)
              : _buildProfileTab(),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        onTap: (index) => setState(() => _currentIndex = index),
        selectedItemColor: AppColors.royalMaroon,
        unselectedItemColor: AppColors.outline,
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home_outlined), label: 'Home'),
          BottomNavigationBarItem(icon: Icon(Icons.category_outlined), label: 'Categories'),
          BottomNavigationBarItem(icon: Icon(Icons.person_outline), label: 'Profile'),
        ],
      ),
    );
  }
}
