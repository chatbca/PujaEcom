import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/auth_provider.dart';
import '../providers/product_provider.dart';
import '../providers/cart_provider.dart';
import '../providers/language_provider.dart';
import '../services/api_service.dart';
import '../theme/app_theme.dart';
import 'package:google_fonts/google_fonts.dart';
import '../widgets/design_system.dart';
import 'categories_screen.dart';
import 'product_list_screen.dart';
import 'product_detail_screen.dart';
import 'puja_kit_detail_screen.dart';
import 'cart_screen.dart';
import 'order_tracking_screen.dart';
import 'login_screen.dart';
import 'profile_screen.dart';
import 'settings_screen.dart';


class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> with SingleTickerProviderStateMixin {
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  List<Map<String, dynamic>> _banners = [];

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 4, vsync: this);
    
    WidgetsBinding.instance.addPostFrameCallback((_) {
      final productProvider = Provider.of<ProductProvider>(context, listen: false);
      productProvider.fetchCategories();
      productProvider.fetchProducts();
      productProvider.fetchPujaBuckets();

      final cartProvider = Provider.of<CartProvider>(context, listen: false);
      cartProvider.fetchCart();

      _fetchBanners();
    });
  }

  Future<void> _fetchBanners() async {
    try {
      final api = ApiService();
      final response = await api.get('/homepage/banners');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final list = (data['data'] is Map ? data['data']['banners'] as List? : null)
            ?? data['banners'] as List?
            ?? [];
        if (mounted) {
          setState(() {
            _banners = list.cast<Map<String, dynamic>>();
          });
        }
      }
    } catch (e) {
      debugPrint('Banner fetch error: $e');
    }
  }

  @override
  void dispose() {
    _searchController.dispose();
    _tabController.dispose();
    super.dispose();
  }

  Widget _defaultBannerContent(Map<String, dynamic> banner) {
    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            banner['title'] as String? ?? 'Festival Special',
            style: GoogleFonts.ebGaramond(
              fontSize: 22,
              fontWeight: FontWeight.w600,
              color: Colors.white,
            ),
          ),
          const SizedBox(height: 8),
          Text(
            'Shop Now →',
            style: GoogleFonts.inter(
              fontSize: 13,
              color: Colors.white70,
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final textTheme = Theme.of(context).textTheme;

    return Scaffold(
      backgroundColor: AppColors.ivoryBackground,
      appBar: AppBar(
        elevation: 0,
        backgroundColor: AppColors.ivoryBackground,
        title: Text(
          Provider.of<LanguageProvider>(context).translate('app_title'),
          style: GoogleFonts.ebGaramond(
            fontSize: 24,
            fontWeight: FontWeight.w600,
            color: AppColors.royalMaroon,
          ),
        ),
        actions: [
          // Cart icon
          Consumer<CartProvider>(
            builder: (context, cartProvider, child) {
              return Stack(
                children: [
                  IconButton(
                    icon: const Icon(Icons.shopping_bag_outlined),
                    color: AppColors.royalMaroon,
                    onPressed: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const CartScreen(),
                        ),
                      );
                    },
                  ),
                  if (cartProvider.cart != null && cartProvider.cart!.items.isNotEmpty)
                    Positioned(
                      right: 8,
                      top: 8,
                      child: Container(
                        padding: const EdgeInsets.all(2),
                        decoration: BoxDecoration(
                          color: AppColors.saffronRust,
                          borderRadius: BorderRadius.circular(10),
                        ),
                        constraints: const BoxConstraints(
                          minWidth: 20,
                          minHeight: 20,
                        ),
                        child: Text(
                          cartProvider.cart?.items.length.toString() ?? '0',
                          style: GoogleFonts.inter(
                            color: Colors.white,
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                          ),
                          textAlign: TextAlign.center,
                        ),
                      ),
                    ),
                ],
              );
            },
          ),

          // Language Toggle
          const Padding(
            padding: EdgeInsets.symmetric(vertical: 10),
            child: LanguageToggleButton(),
          ),
          const SizedBox(width: 4),

          // Profile/Menu or Login Button
          Consumer<AuthProvider>(
            builder: (context, authProvider, child) {
              if (authProvider.isAuthenticated) {
                return IconButton(
                  icon: const Icon(Icons.menu),
                  color: AppColors.royalMaroon,
                  onPressed: () => _showProfileMenu(context),
                );
              } else {
                return Padding(
                  padding: const EdgeInsets.only(right: 8.0),
                  child: TextButton.icon(
                    onPressed: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(builder: (context) => const LoginScreen()),
                      );
                    },
                    icon: const Icon(Icons.login, color: AppColors.royalMaroon, size: 18),
                    label: Text(
                      'LOGIN',
                      style: GoogleFonts.inter(
                        color: AppColors.royalMaroon,
                        fontWeight: FontWeight.bold,
                        fontSize: 12,
                      ),
                    ),
                  ),
                );
              }
            },
          ),
        ],
      ),
      body: SingleChildScrollView(
        child: Column(
          children: [
            // Search bar
            Padding(
              padding: const EdgeInsets.all(16),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _searchController,
                      decoration: InputDecoration(
                        hintText: Provider.of<LanguageProvider>(context).translate('search_hint'),
                        hintStyle: GoogleFonts.inter(
                          color: AppColors.outline.withValues(alpha: 0.6),
                        ),
                        prefixIcon: Icon(
                          Icons.search,
                          color: AppColors.outline,
                        ),
                        suffixIcon: Icon(
                          Icons.tune,
                          color: AppColors.outline,
                        ),
                        filled: true,
                        fillColor: Colors.white,
                        contentPadding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 12,
                        ),
                        enabledBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: BorderSide(
                            color: AppColors.outlineVariant,
                            width: 1,
                          ),
                        ),
                        focusedBorder: OutlineInputBorder(
                          borderRadius: BorderRadius.circular(12),
                          borderSide: const BorderSide(
                            color: AppColors.deepGold,
                            width: 2,
                          ),
                        ),
                      ),
                      onSubmitted: (query) {
                        if (query.trim().isNotEmpty) {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (context) => ProductListScreen(searchQuery: query.trim()),
                            ),
                          );
                        }
                      },
                    ),
                  ),
                  const SizedBox(width: 12),
                  const LanguageToggleButton(),
                ],
              ),
            ),

            // Categories section
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Categories',
                    style: textTheme.headlineSmall,
                  ),
                  GestureDetector(
                    onTap: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const CategoriesScreen(),
                        ),
                      );
                    },
                    child: Text(
                      'View All',
                      style: GoogleFonts.inter(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AppColors.deepGold,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 12),

            // Categories carousel
            Consumer<ProductProvider>(
              builder: (context, productProvider, child) {
                if (productProvider.categories.isEmpty) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: CircularProgressIndicator(
                        valueColor:
                            AlwaysStoppedAnimation<Color>(AppColors.deepGold),
                      ),
                    ),
                  );
                }

                return SizedBox(
                  height: 125,
                  child: ListView.builder(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 16),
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
                        child: Padding(
                          padding: const EdgeInsets.only(right: 12),
                          child: Column(
                            children: [
                              Container(
                                width: 70,
                                height: 70,
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  border: Border.all(
                                    color: AppColors.primaryGold.withValues(alpha: 0.3),
                                  ),
                                  gradient: LinearGradient(
                                    begin: Alignment.topLeft,
                                    end: Alignment.bottomRight,
                                    colors: [
                                      AppColors.primaryGold.withValues(alpha: 0.3),
                                      AppColors.lotusPink.withValues(alpha: 0.2),
                                    ],
                                  ),
                                ),
                                child: ClipRRect(
                                  borderRadius: BorderRadius.circular(35),
                                  child: category.image != null && category.image!.isNotEmpty
                                      ? Image.network(
                                          getDisplayImageUrl(category.image!),
                                          fit: BoxFit.cover,
                                          errorBuilder: (context, error, stackTrace) {
                                            return const Center(
                                              child: Icon(
                                                Icons.spa_outlined,
                                                color: AppColors.primaryGold,
                                                size: 32,
                                              ),
                                            );
                                          },
                                        )
                                      : const Center(
                                          child: Icon(
                                            Icons.spa_outlined,
                                            color: AppColors.primaryGold,
                                            size: 32,
                                          ),
                                        ),
                                ),
                              ),
                              const SizedBox(height: 8),
                              SizedBox(
                                width: 70,
                                child: Text(
                                  category.name,
                                  style: GoogleFonts.inter(
                                    fontSize: 12,
                                    fontWeight: FontWeight.w500,
                                  ),
                                  textAlign: TextAlign.center,
                                  maxLines: 2,
                                  overflow: TextOverflow.ellipsis,
                                ),
                              ),
                            ],
                          ),
                        ),
                      );
                    },
                  ),
                );
              },
            ),

            const SizedBox(height: 16),

            // Hero Banners — from admin CMS
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: _banners.isNotEmpty
                  ? SizedBox(
                      height: 160,
                      child: ListView.separated(
                        scrollDirection: Axis.horizontal,
                        itemCount: _banners.length,
                        separatorBuilder: (_, __) => const SizedBox(width: 12),
                        itemBuilder: (context, index) {
                          final banner = _banners[index];
                          final imageUrl = banner['imageUrl'] as String? ?? '';
                          return GestureDetector(
                            onTap: () {
                              Navigator.push(
                                context,
                                MaterialPageRoute(
                                  builder: (context) => const ProductListScreen(),
                                ),
                              );
                            },
                            child: ClipRRect(
                              borderRadius: BorderRadius.circular(16),
                              child: Container(
                                width: MediaQuery.of(context).size.width - 64,
                                decoration: BoxDecoration(
                                  gradient: LinearGradient(
                                    begin: Alignment.topLeft,
                                    end: Alignment.bottomRight,
                                    colors: [
                                      AppColors.royalMaroon,
                                      AppColors.primaryGold,
                                    ],
                                  ),
                                ),
                                child: imageUrl.isNotEmpty
                                    ? Image.network(
                                        getDisplayImageUrl(imageUrl),
                                        fit: BoxFit.cover,
                                        errorBuilder: (_, __, ___) => _defaultBannerContent(banner),
                                      )
                                    : _defaultBannerContent(banner),
                              ),
                            ),
                          );
                        },
                      ),
                    )
                  : MandalaBanner(
                      title: 'Festival Special',
                      subtitle: 'Exclusive puja kits for celebration',
                      gradientStart: AppColors.royalMaroon,
                      gradientEnd: AppColors.primaryGold,
                      onTap: () {
                        Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (context) => const ProductListScreen(),
                          ),
                        );
                      },
                    ),
            ),

            const SizedBox(height: 24),

            // All Products Section
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'All Products',
                    style: textTheme.headlineSmall,
                  ),
                  GestureDetector(
                    onTap: () {
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (context) => const ProductListScreen(),
                        ),
                      );
                    },
                    child: Text(
                      'See More',
                      style: GoogleFonts.inter(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AppColors.deepGold,
                      ),
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 12),

            Consumer<ProductProvider>(
              builder: (context, productProvider, child) {
                if (productProvider.isLoading && productProvider.products.isEmpty) {
                  return Center(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: CircularProgressIndicator(
                        valueColor: AlwaysStoppedAnimation<Color>(AppColors.deepGold),
                      ),
                    ),
                  );
                }

                if (productProvider.products.isEmpty) {
                  return Padding(
                    padding: const EdgeInsets.all(20),
                    child: Text(
                      'No products available',
                      style: GoogleFonts.inter(color: AppColors.outline),
                    ),
                  );
                }

                return Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      childAspectRatio: 0.72,
                      crossAxisSpacing: 12,
                      mainAxisSpacing: 12,
                    ),
                    itemCount: productProvider.products.length > 8 ? 8 : productProvider.products.length,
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
              },
            ),

            const SizedBox(height: 24),

            // Puja kits section
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    'Puja Kits',
                    style: textTheme.headlineSmall,
                  ),
                  Text(
                    'See More',
                    style: GoogleFonts.inter(
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      color: AppColors.deepGold,
                    ),
                  ),
                ],
              ),
            ),

            const SizedBox(height: 12),

            // Puja kits grid
            Consumer<ProductProvider>(
              builder: (context, productProvider, child) {
                if (productProvider.pujaBuckets.isEmpty) {
                  return Padding(
                    padding: const EdgeInsets.all(20),
                    child: Text(
                      'No puja kits available',
                      style: GoogleFonts.inter(
                        color: AppColors.outline,
                      ),
                    ),
                  );
                }

                return Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16),
                  child: GridView.builder(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    gridDelegate:
                        const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      childAspectRatio: 0.75,
                      crossAxisSpacing: 12,
                      mainAxisSpacing: 12,
                    ),
                    itemCount:
                        productProvider.pujaBuckets.length > 4
                            ? 4
                            : productProvider.pujaBuckets.length,
                    itemBuilder: (context, index) {
                      final kit = productProvider.pujaBuckets[index];
                      return ProductShowcaseCard(
                        imagePath: kit.image ?? '',
                        productName: kit.name,
                        price: '₹${kit.price.toStringAsFixed(0)}',
                        rating: 4.5,
                        reviews: 12,
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (context) =>
                                  PujaKitDetailScreen(kitId: kit.id),
                            ),
                          );
                        },
                      );
                    },
                  ),
                );
              },
            ),

            const SizedBox(height: 24),

            // Features section
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 16),
              child: Column(
                children: [
                  SpiritualCard(
                    icon: Icons.temple_hindu,
                    title: 'Authentic Rituals',
                    description: 'Curated for traditional ceremonies',
                    accentColor: AppColors.lotusPink,
                  ),
                  const SizedBox(height: 12),
                  SpiritualCard(
                    icon: Icons.spa,
                    title: 'Premium Quality',
                    description: 'Hand-selected sacred items',
                    accentColor: AppColors.saffronRust,
                  ),
                  const SizedBox(height: 12),
                  SpiritualCard(
                    icon: Icons.local_shipping_outlined,
                    title: 'Fast Delivery',
                    description: 'Swift delivery to your doorstep',
                    accentColor: AppColors.deepGold,
                  ),
                ],
              ),
            ),

            const SizedBox(height: 32),
          ],
        ),
      ),
    );
  }

  void _showProfileMenu(BuildContext context) {
    final authProvider = Provider.of<AuthProvider>(context, listen: false);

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
                const SizedBox(height: 8),
                Text(
                  'Menu',
                  style: GoogleFonts.ebGaramond(
                    fontSize: 24,
                    fontWeight: FontWeight.w600,
                    color: AppColors.royalMaroon,
                  ),
                ),
                const SizedBox(height: 16),
                ListTile(
                  leading: Icon(
                    Icons.person_outline,
                    color: AppColors.deepGold,
                  ),
                  title: Text(
                    'Profile',
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => const ProfileScreen(),
                      ),
                    );
                  },
                ),
                ListTile(
                  leading: Icon(
                    Icons.local_shipping_outlined,
                    color: AppColors.deepGold,
                  ),
                  title: Text(
                    'My Orders',
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => const OrderTrackingScreen(),
                      ),
                    );
                  },
                ),
                ListTile(
                  leading: Icon(
                    Icons.settings_outlined,
                    color: AppColors.deepGold,
                  ),
                  title: Text(
                    'Settings',
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.w500,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (context) => const SettingsScreen(),
                      ),
                    );
                  },
                ),
                const Divider(),
                 ListTile(
                  leading: Icon(
                    authProvider.isAuthenticated ? Icons.logout : Icons.login,
                    color: authProvider.isAuthenticated ? Colors.red : AppColors.royalMaroon,
                  ),
                  title: Text(
                    authProvider.isAuthenticated ? 'Logout' : 'Login',
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.w500,
                      color: authProvider.isAuthenticated ? Colors.red : AppColors.royalMaroon,
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    if (authProvider.isAuthenticated) {
                      final cartProvider = Provider.of<CartProvider>(context, listen: false);
                      cartProvider.clearLocal();
                      authProvider.logout();
                    }
                    Navigator.of(context).pushReplacement(
                      MaterialPageRoute(
                        builder: (context) => const LoginScreen(),
                      ),
                    );
                  },
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class LanguageToggleButton extends StatelessWidget {
  const LanguageToggleButton({super.key});

  @override
  Widget build(BuildContext context) {
    final langProvider = Provider.of<LanguageProvider>(context);
    final isKannada = langProvider.currentLanguageCode == 'kn';

    return GestureDetector(
      onTap: () {
        langProvider.setLanguage(isKannada ? 'en' : 'kn');
      },
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 8),
        decoration: BoxDecoration(
          color: AppColors.royalMaroon,
          borderRadius: BorderRadius.circular(12),
          border: Border.all(color: AppColors.deepGold, width: 1.5),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withAlpha(25),
              blurRadius: 4,
              offset: const Offset(0, 2),
            )
          ],
        ),
        child: Text(
          isKannada ? 'ಕನ್ನಡ' : 'ENG',
          style: GoogleFonts.inter(
            color: Colors.white,
            fontWeight: FontWeight.bold,
            fontSize: 12,
          ),
        ),
      ),
    );
  }
}
