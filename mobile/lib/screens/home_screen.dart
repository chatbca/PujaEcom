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
import '../models/models.dart';
import '../widgets/sacred_category_drawer.dart';
import '../widgets/floating_chat_button.dart';
import '../widgets/sacred_chat_sheet.dart';


class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> with SingleTickerProviderStateMixin {
  final GlobalKey<ScaffoldState> _scaffoldKey = GlobalKey<ScaffoldState>();
  late TabController _tabController;
  final TextEditingController _searchController = TextEditingController();
  List<Map<String, dynamic>> _banners = [];
  bool _isLeftRailExpanded = true;
  String? _selectedCategoryId;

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
      key: _scaffoldKey,
      drawer: const SacredCategoryDrawer(),
      backgroundColor: AppColors.ivoryBackground,
      appBar: AppBar(
        elevation: 0,
        centerTitle: false,
        backgroundColor: AppColors.ivoryBackground,
        leading: IconButton(
          icon: Container(
            padding: const EdgeInsets.all(6),
            decoration: BoxDecoration(
              color: AppColors.primaryGold.withValues(alpha: 0.15),
              borderRadius: BorderRadius.circular(10),
              border: Border.all(
                color: AppColors.primaryGold.withValues(alpha: 0.5),
                width: 1,
              ),
            ),
            child: const Icon(
              Icons.grid_view_rounded,
              color: AppColors.royalMaroon,
              size: 18,
            ),
          ),
          tooltip: Provider.of<LanguageProvider>(context).translate('categories'),
          onPressed: () => _scaffoldKey.currentState?.openDrawer(),
        ),
        title: Text(
          Provider.of<LanguageProvider>(context).translate('app_title'),
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: GoogleFonts.ebGaramond(
            fontSize: 22,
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

          // Profile/Menu or Login Button
          Consumer<AuthProvider>(
            builder: (context, authProvider, child) {
              if (authProvider.isAuthenticated) {
                return IconButton(
                  icon: const Icon(Icons.menu),
                  color: AppColors.royalMaroon,
                  tooltip: 'Menu',
                  onPressed: () => _showProfileMenu(context),
                );
              } else {
                return IconButton(
                  icon: const Icon(Icons.account_circle_outlined),
                  color: AppColors.royalMaroon,
                  tooltip: 'Login',
                  onPressed: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(builder: (context) => const LoginScreen()),
                    );
                  },
                );
              }
            },
          ),
        ],
      ),
      body: Consumer<ProductProvider>(
        builder: (context, productProvider, child) {
          return Column(
            children: [
              // Full-width Search Bar
              Padding(
                padding: const EdgeInsets.fromLTRB(14, 10, 14, 6),
                child: Row(
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _searchController,
                        decoration: InputDecoration(
                          hintText: Provider.of<LanguageProvider>(context).translate('search_hint'),
                          hintStyle: GoogleFonts.inter(
                            color: AppColors.outline.withValues(alpha: 0.6),
                            fontSize: 13,
                          ),
                          prefixIcon: Icon(
                            Icons.search,
                            color: AppColors.outline,
                            size: 20,
                          ),
                          suffixIcon: Icon(
                            Icons.tune,
                            color: AppColors.outline,
                            size: 18,
                          ),
                          filled: true,
                          fillColor: Colors.white,
                          contentPadding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 10,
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
                              width: 1.8,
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
                    const SizedBox(width: 10),
                    const LanguageToggleButton(),
                  ],
                ),
              ),

              // Split View: Left Category Rail + Right Main Feed
              Expanded(
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Left Categories Rail
                    _buildLeftCategoryRail(productProvider),

                    // Right Content Feed
                    Expanded(
                      child: SingleChildScrollView(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            const SizedBox(height: 6),

                            // Hero Banners — from admin CMS
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 10),
                              child: _banners.isNotEmpty
                                  ? SizedBox(
                                      height: 140,
                                      child: ListView.separated(
                                        scrollDirection: Axis.horizontal,
                                        itemCount: _banners.length,
                                        separatorBuilder: (_, __) => const SizedBox(width: 10),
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
                                              borderRadius: BorderRadius.circular(14),
                                              child: Container(
                                                width: 240,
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

                            const SizedBox(height: 16),

                            // Products Header (with active filter info)
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 10),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Expanded(
                                    child: Text(
                                      _selectedCategoryId == null
                                          ? 'All Products'
                                          : productProvider.categories
                                              .firstWhere(
                                                (c) => c.id == _selectedCategoryId,
                                                orElse: () => Category(id: '', name: 'Products', slug: 'products'),
                                              )
                                              .name,
                                      style: textTheme.headlineSmall?.copyWith(fontSize: 17),
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                    ),
                                  ),
                                  if (_selectedCategoryId != null)
                                    GestureDetector(
                                      onTap: () => setState(() => _selectedCategoryId = null),
                                      child: Container(
                                        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                        decoration: BoxDecoration(
                                          color: AppColors.saffronRust.withValues(alpha: 0.15),
                                          borderRadius: BorderRadius.circular(8),
                                        ),
                                        child: Text(
                                          'Clear ✕',
                                          style: GoogleFonts.inter(
                                            fontSize: 11,
                                            fontWeight: FontWeight.w600,
                                            color: AppColors.saffronRust,
                                          ),
                                        ),
                                      ),
                                    )
                                  else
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

                            const SizedBox(height: 8),

                            // Products Grid
                            _buildProductsGrid(productProvider),

                            const SizedBox(height: 20),

                            // Puja Kits Section
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 10),
                              child: Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Text(
                                    'Puja Kits',
                                    style: textTheme.headlineSmall?.copyWith(fontSize: 17),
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

                            const SizedBox(height: 8),

                            // Puja Kits Grid
                            _buildPujaKitsGrid(productProvider),

                            const SizedBox(height: 20),

                            // Features section
                            Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 10),
                              child: Column(
                                children: [
                                  SpiritualCard(
                                    icon: Icons.temple_hindu,
                                    title: 'Authentic Rituals',
                                    description: 'Curated for traditional ceremonies',
                                    accentColor: AppColors.lotusPink,
                                  ),
                                  const SizedBox(height: 10),
                                  SpiritualCard(
                                    icon: Icons.spa,
                                    title: 'Premium Quality',
                                    description: 'Hand-selected sacred items',
                                    accentColor: AppColors.saffronRust,
                                  ),
                                  const SizedBox(height: 10),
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
                    ),
                  ],
                ),
              ),
            ],
          );
        },
      ),
      floatingActionButton: Consumer<AuthProvider>(
        builder: (context, auth, _) {
          if (!auth.isAuthenticated) return const SizedBox.shrink();
          return const FloatingChatButton();
        },
      ),
      floatingActionButtonLocation: FloatingActionButtonLocation.endFloat,
    );
  }

  Widget _buildLeftCategoryRail(ProductProvider productProvider) {
    if (!_isLeftRailExpanded) {
      return Container(
        width: 28,
        decoration: BoxDecoration(
          color: AppColors.primaryGold.withValues(alpha: 0.08),
          border: Border(
            right: BorderSide(
              color: AppColors.primaryGold.withValues(alpha: 0.25),
              width: 1,
            ),
          ),
        ),
        child: InkWell(
          onTap: () => setState(() => _isLeftRailExpanded = true),
          child: Center(
            child: RotatedBox(
              quarterTurns: 3,
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.arrow_drop_up_rounded, size: 16, color: AppColors.royalMaroon),
                  const SizedBox(width: 4),
                  Text(
                    Provider.of<LanguageProvider>(context).translate('categories').toUpperCase(),
                    style: GoogleFonts.inter(
                      fontSize: 9,
                      fontWeight: FontWeight.bold,
                      letterSpacing: 1,
                      color: AppColors.royalMaroon,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      );
    }

    final categories = productProvider.categories;

    return Container(
      width: 78,
      decoration: BoxDecoration(
        color: Colors.white,
        border: Border(
          right: BorderSide(
            color: AppColors.primaryGold.withValues(alpha: 0.25),
            width: 1,
          ),
        ),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.03),
            blurRadius: 4,
            offset: const Offset(1, 0),
          ),
        ],
      ),
      child: Column(
        children: [
          // Rail Header with Collapse button
          Container(
            padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 4),
            decoration: BoxDecoration(
              color: AppColors.primaryGold.withValues(alpha: 0.08),
              border: Border(
                bottom: BorderSide(
                  color: AppColors.primaryGold.withValues(alpha: 0.15),
                  width: 1,
                ),
              ),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Text(
                    Provider.of<LanguageProvider>(context).translate('categories'),
                    style: GoogleFonts.inter(
                      fontSize: 9,
                      fontWeight: FontWeight.bold,
                      color: AppColors.royalMaroon,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    textAlign: TextAlign.center,
                  ),
                ),
                InkWell(
                  onTap: () => setState(() => _isLeftRailExpanded = false),
                  child: const Padding(
                    padding: EdgeInsets.all(2.0),
                    child: Icon(
                      Icons.chevron_left_rounded,
                      size: 16,
                      color: AppColors.deepGold,
                    ),
                  ),
                ),
              ],
            ),
          ),

          // Scrollable category circles
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(vertical: 6),
              itemCount: categories.length + 1, // +1 for "All"
              itemBuilder: (context, index) {
                if (index == 0) {
                  final isSelected = _selectedCategoryId == null;
                  return _buildCategoryCircleItem(
                    title: 'All',
                    isSelected: isSelected,
                    icon: Icons.auto_awesome_rounded,
                    imageUrl: null,
                    onTap: () {
                      setState(() {
                        _selectedCategoryId = null;
                      });
                    },
                  );
                }

                final category = categories[index - 1];
                final isSelected = _selectedCategoryId == category.id;
                final imageUrl = category.image != null && category.image!.isNotEmpty
                    ? getDisplayImageUrl(category.image!)
                    : null;

                return _buildCategoryCircleItem(
                  title: category.name,
                  isSelected: isSelected,
                  icon: Icons.spa_outlined,
                  imageUrl: imageUrl,
                  onTap: () {
                    setState(() {
                      _selectedCategoryId = isSelected ? null : category.id;
                    });
                  },
                );
              },
            ),
          ),

          // View All shortcut at bottom of rail
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 6.0),
            child: InkWell(
              onTap: () {
                Navigator.push(
                  context,
                  MaterialPageRoute(builder: (context) => const CategoriesScreen()),
                );
              },
              child: Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Container(
                    width: 32,
                    height: 32,
                    decoration: BoxDecoration(
                      shape: BoxShape.circle,
                      color: AppColors.primaryGold.withValues(alpha: 0.1),
                      border: Border.all(
                        color: AppColors.deepGold.withValues(alpha: 0.4),
                        width: 1,
                      ),
                    ),
                    child: const Icon(
                      Icons.grid_view_rounded,
                      size: 16,
                      color: AppColors.deepGold,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    'More',
                    style: GoogleFonts.inter(
                      fontSize: 9,
                      fontWeight: FontWeight.w600,
                      color: AppColors.deepGold,
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCategoryCircleItem({
    required String title,
    required bool isSelected,
    required IconData icon,
    String? imageUrl,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.symmetric(vertical: 5, horizontal: 4),
        padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 2),
        decoration: BoxDecoration(
          color: isSelected
              ? AppColors.primaryGold.withValues(alpha: 0.15)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(10),
          border: isSelected
              ? Border.all(color: AppColors.primaryGold, width: 1.5)
              : null,
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 46,
              height: 46,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(
                  color: isSelected
                      ? AppColors.royalMaroon
                      : AppColors.primaryGold.withValues(alpha: 0.4),
                  width: isSelected ? 2 : 1.2,
                ),
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: [
                    AppColors.primaryGold.withValues(alpha: isSelected ? 0.4 : 0.25),
                    AppColors.lotusPink.withValues(alpha: isSelected ? 0.25 : 0.1),
                  ],
                ),
                boxShadow: isSelected
                    ? [
                        BoxShadow(
                          color: AppColors.primaryGold.withValues(alpha: 0.3),
                          blurRadius: 6,
                          offset: const Offset(0, 2),
                        ),
                      ]
                    : null,
              ),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(23),
                child: imageUrl != null && imageUrl.isNotEmpty
                    ? Image.network(
                        imageUrl,
                        fit: BoxFit.cover,
                        errorBuilder: (context, error, stackTrace) {
                          return Center(
                            child: Icon(
                              icon,
                              color: isSelected ? AppColors.royalMaroon : AppColors.primaryGold,
                              size: 20,
                            ),
                          );
                        },
                      )
                    : Center(
                        child: Icon(
                          icon,
                          color: isSelected ? AppColors.royalMaroon : AppColors.primaryGold,
                          size: 20,
                        ),
                      ),
              ),
            ),
            const SizedBox(height: 3),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 2),
              child: Text(
                title,
                style: GoogleFonts.inter(
                  fontSize: 10,
                  fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                  color: isSelected ? AppColors.royalMaroon : AppColors.templeIndigo,
                  height: 1.1,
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
  }

  Widget _buildProductsGrid(ProductProvider productProvider) {
    final displayProducts = _selectedCategoryId == null
        ? productProvider.products
        : productProvider.products
            .where((p) => p.categoryId == _selectedCategoryId)
            .toList();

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

    if (displayProducts.isEmpty) {
      return Padding(
        padding: const EdgeInsets.all(20),
        child: Center(
          child: Text(
            'No products in this category',
            style: GoogleFonts.inter(color: AppColors.outline),
          ),
        ),
      );
    }

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 10),
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          childAspectRatio: 0.65,
          crossAxisSpacing: 8,
          mainAxisSpacing: 8,
        ),
        itemCount: displayProducts.length > 8 ? 8 : displayProducts.length,
        itemBuilder: (context, index) {
          final product = displayProducts[index];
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

  Widget _buildPujaKitsGrid(ProductProvider productProvider) {
    if (productProvider.pujaBuckets.isEmpty) {
      return Padding(
        padding: const EdgeInsets.all(20),
        child: Center(
          child: Text(
            'No puja kits available',
            style: GoogleFonts.inter(color: AppColors.outline),
          ),
        ),
      );
    }

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 10),
      child: GridView.builder(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
          crossAxisCount: 2,
          childAspectRatio: 0.72,
          crossAxisSpacing: 8,
          mainAxisSpacing: 8,
        ),
        itemCount: productProvider.pujaBuckets.length > 4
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
                  builder: (context) => PujaKitDetailScreen(kitId: kit.id),
                ),
              );
            },
          );
        },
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
                ListTile(
                  leading: const Icon(
                    Icons.support_agent_rounded,
                    color: AppColors.royalMaroon,
                  ),
                  title: Text(
                    'Live Support & Chat',
                    style: GoogleFonts.inter(
                      fontWeight: FontWeight.w600,
                      color: AppColors.royalMaroon,
                    ),
                  ),
                  trailing: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                    decoration: BoxDecoration(
                      color: const Color(0xFF4CAF50).withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Text(
                      'Online',
                      style: GoogleFonts.inter(
                        color: const Color(0xFF2E7D32),
                        fontSize: 11,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                  onTap: () {
                    Navigator.pop(context);
                    SacredChatSheet.show(context);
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
