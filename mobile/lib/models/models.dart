import '../providers/language_provider.dart';

String _translateData(String text) {
  if (LanguageProvider.activeLanguageCode == 'en') return text;
  
  final cleaned = text.trim();
  final lowerCleaned = cleaned.toLowerCase();
  
  // 1. Direct mappings
  final Map<String, String> directMappings = {
    // Categories
    'incense & dhoop': 'ಧೂಪ ಮತ್ತು ದೀಪ',
    'puja utensils (vessels)': 'ಪೂಜಾ ಪಾತ್ರೆಗಳು',
    'rangoli items': 'ರಂಗೋಲಿ ಸಾಮಗ್ರಿಗಳು',
    'divine clothes': 'ದೇವತಾ ವಸ್ತ್ರಗಳು',
    'homa items': 'ಹೋಮ ಸಾಮಗ್ರಿಗಳು',
    
    // Product Names
    'natural sandalwood sticks': 'ನೈಸರ್ಗಿಕ ಶ್ರೀಗಂಧದ ಕಡ್ಡಿಗಳು',
    'handcrafted brass puja thali': 'ಹಸ್ತನಿರ್ಮಿತ ಹಿತ್ತಾಳೆ ಪೂಜಾ ತಟ್ಟೆ',
    'daily worship kit': 'ದೈನಂದಿನ ಪೂಜಾ ಕಿಟ್',
    
    // Descriptions
    'vedic premium grade organic sandalwood incense sticks': 'ವೈದಿಕ ಪ್ರೀಮಿಯಂ ದರ್ಜೆಯ ಸಾವಯವ ಶ್ರೀಗಂಧದ ಪೂಜಾ ಧೂಪಕಡ್ಡಿಗಳು',
    'engraved 10-inch designer brass plate with accessories': 'ಕೆತ್ತಿದ ೧೦-ಇಂಚಿನ ಡಿಸೈನರ್ ಹಿತ್ತಾಳೆ ತಟ್ಟೆ ಮತ್ತು ಪರಿಕರಗಳು',
    'complete kit containing pooja plate and organic incense sticks': 'ಪೂಜಾ ತಟ್ಟೆ ಮತ್ತು ಸಾವಯವ ಧೂಪಕಡ್ಡಿಗಳನ್ನು ಒಳಗೊಂಡಿರುವ ಸಂಪೂರ್ಣ ಪೂಜಾ ಕಿಟ್',
    'imported product catalog': 'ಆಮದು ಮಾಡಿದ ಉತ್ಪನ್ನ ಕ್ಯಾಟಲಾಗ್',
  };
  
  if (directMappings.containsKey(lowerCleaned)) {
    return directMappings[lowerCleaned]!;
  }
  
  // 2. Word dictionary
  final Map<String, String> wordDictionary = {
    'zip': 'ಜಿಪ್',
    'lock': 'ಲಾಕ್',
    'cover': 'ಕವರ್',
    'cotton': 'ಹತ್ತಿ',
    'mtr': 'ಮೀಟರ್',
    'meters': 'ಮೀಟರ್',
    'powder': 'ಪುಡಿ',
    'water': 'ನೀರು',
    'rose': 'ಗುಲಾಬಿ',
    'incense': 'ಧೂಪಕಡ್ಡಿ',
    'white': 'ಬಿಳಿ',
    'mat': 'ಚಾಪೆ',
    'box': 'ಡಬ್ಬಿ',
    'sindhoora': 'ಸಿಂದೂರ',
    'kumkum': 'ಕುಂಕುಮ',
    'turmeric': 'ಅರಿಶಿನ',
    'plate': 'ತಟ್ಟೆ',
    'spoon': 'ಚಮಚ',
    'gold': 'ಚಿನ್ನ',
    'brass': 'ಹಿತ್ತಾಳೆ',
    'silk': 'ರೇಷ್ಮೆ',
    'saree': 'ಸೀರೆ',
    'towel': 'ಟವಲ್',
    'stand': 'ಸ್ಟ್ಯಾಂಡ್',
    'pot': 'ಕುಂಡ',
    'imported': 'ಆಮದು ಮಾಡಿದ',
    'product': 'ಉತ್ಪನ್ನ',
    'catalog': 'ಕ್ಯಾಟಲಾಗ್',
    'all': 'ಎಲ್ಲ',
    'products': 'ಉತ್ಪನ್ನಗಳು',
    'natural': 'ನೈಸರ್ಗಿಕ',
    'sandalwood': 'ಶ್ರೀಗಂಧದ',
    'sticks': 'ಕಡ್ಡಿಗಳು',
    'handcrafted': 'ಹಸ್ತನಿರ್ಮಿತ',
    'puja': 'ಪೂಜಾ',
    'thali': 'ತಟ್ಟೆ',
    'daily': 'ದೈನಂದಿನ',
    'worship': 'ಪೂಜೆ',
    'kit': 'ಕಿಟ್',
  };

  final words = cleaned.split(' ');
  final translatedWords = words.map((word) {
    // Extract letters-only clean word for matching
    final cleanWord = word.replaceAll(RegExp(r'[^a-zA-Z]'), '').toLowerCase();
    if (wordDictionary.containsKey(cleanWord)) {
      return word.toLowerCase().replaceAll(cleanWord, wordDictionary[cleanWord]!);
    }
    return word;
  }).toList();
  
  return translatedWords.join(' ');
}

// User Model
class User {
  final String id;
  final String name;
  final String? email;
  final String? phone;
  final String role;
  final DateTime? createdAt;

  User({
    required this.id,
    required this.name,
    this.email,
    this.phone,
    required this.role,
    this.createdAt,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] as String,
      name: json['name'] as String,
      email: json['email'] as String?,
      phone: json['phone'] as String?,
      role: json['role'] as String? ?? 'USER',
      createdAt: json['createdAt'] != null
          ? DateTime.tryParse(json['createdAt'] as String)
          : null,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'email': email,
        'phone': phone,
        'role': role,
        'createdAt': createdAt?.toIso8601String(),
      };
}

// Address Model
class Address {
  final String id;
  final String userId;
  final String name;
  final String phone;
  final String streetAddress;
  final String city;
  final String state;
  final String postalCode;
  final String country;
  final bool isDefault;

  Address({
    required this.id,
    required this.userId,
    required this.name,
    required this.phone,
    required this.streetAddress,
    required this.city,
    required this.state,
    required this.postalCode,
    required this.country,
    required this.isDefault,
  });

  factory Address.fromJson(Map<String, dynamic> json) {
    return Address(
      id: json['id'] as String,
      userId: json['userId'] as String,
      name: json['name'] as String,
      phone: json['phone'] as String,
      streetAddress: json['streetAddress'] as String,
      city: json['city'] as String,
      state: json['state'] as String,
      postalCode: json['postalCode'] as String,
      country: json['country'] as String? ?? 'India',
      isDefault: json['isDefault'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'name': name,
        'phone': phone,
        'streetAddress': streetAddress,
        'city': city,
        'state': state,
        'postalCode': postalCode,
        'country': country,
        'isDefault': isDefault,
      };
}

// Category Model
class Category {
  final String id;
  final String _rawName;
  final String slug;
  final String? _rawDescription;
  final String? image;

  String get name => _translateData(_rawName);
  String? get description => _rawDescription != null ? _translateData(_rawDescription) : null;

  Category({
    required this.id,
    required String name,
    required this.slug,
    String? description,
    this.image,
  }) : _rawName = name,
       _rawDescription = description;

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] as String? ?? '',
      name: json['name'] as String? ?? '',
      slug: json['slug'] as String? ?? '',
      description: json['description'] as String?,
      image: json['image'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': _rawName,
        'slug': slug,
        'description': _rawDescription,
        'image': image,
      };
}

// Product Image Model
class ProductImage {
  final String id;
  final String productId;
  final String url;
  final bool isPrimary;

  ProductImage({
    required this.id,
    required this.productId,
    required this.url,
    required this.isPrimary,
  });

  factory ProductImage.fromJson(Map<String, dynamic> json) {
    return ProductImage(
      id: json['id'] as String,
      productId: json['productId'] as String,
      url: json['url'] as String,
      isPrimary: json['isPrimary'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'productId': productId,
        'url': url,
        'isPrimary': isPrimary,
      };
}

// Product Model
class Product {
  final String id;
  final String _rawName;
  final String slug;
  final String _rawDescription;
  final double price;
  final double? compareAtPrice;
  final int stock;
  final String categoryId;
  final bool isFeatured;
  final bool isAvailable;
  final List<ProductImage> images;

  String get name => _translateData(_rawName);
  String get description => _translateData(_rawDescription);

  Product({
    required this.id,
    required String name,
    required this.slug,
    required String description,
    required this.price,
    this.compareAtPrice,
    required this.stock,
    required this.categoryId,
    required this.isFeatured,
    required this.isAvailable,
    required this.images,
  }) : _rawName = name,
       _rawDescription = description;

  factory Product.fromJson(Map<String, dynamic> json) {
    var imagesList = json['images'] as List? ?? [];
    List<ProductImage> parsedImages =
        imagesList.map((img) => ProductImage.fromJson(img as Map<String, dynamic>)).toList();

    return Product(
      id: json['id'] as String? ?? '',
      name: json['name'] as String? ?? '',
      slug: json['slug'] as String? ?? '',
      description: json['description'] as String? ?? '',
      price: double.tryParse(json['price'].toString()) ?? 0.0,
      compareAtPrice: json['compareAtPrice'] != null
          ? double.tryParse(json['compareAtPrice'].toString())
          : null,
      stock: json['stock'] as int? ?? 0,
      categoryId: json['categoryId'] as String? ?? '',
      isFeatured: json['isFeatured'] as bool? ?? false,
      isAvailable: json['isAvailable'] as bool? ?? true,
      images: parsedImages,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': _rawName,
        'slug': slug,
        'description': _rawDescription,
        'price': price,
        'compareAtPrice': compareAtPrice,
        'stock': stock,
        'categoryId': categoryId,
        'isFeatured': isFeatured,
        'isAvailable': isAvailable,
        'images': images.map((img) => img.toJson()).toList(),
      };
}

// Puja Bucket Item Model (Items inside the template bucket)
class PujaBucketItem {
  final String id;
  final String pujaBucketId;
  final String productId;
  final int quantity;
  final Product? product;

  PujaBucketItem({
    required this.id,
    required this.pujaBucketId,
    required this.productId,
    required this.quantity,
    this.product,
  });

  factory PujaBucketItem.fromJson(Map<String, dynamic> json) {
    return PujaBucketItem(
      id: json['id'] as String,
      pujaBucketId: json['pujaBucketId'] as String,
      productId: json['productId'] as String,
      quantity: json['quantity'] as int? ?? 1,
      product: json['product'] != null
          ? Product.fromJson(json['product'])
          : null,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'pujaBucketId': pujaBucketId,
        'productId': productId,
        'quantity': quantity,
        'product': product?.toJson(),
      };
}

// Puja Bucket Model (Puja Kit template)
class PujaBucket {
  final String id;
  final String _rawName;
  final String _rawDescription;
  final double price;
  final String? image;
  final List<PujaBucketItem> items;

  String get name => _translateData(_rawName);
  String get description => _translateData(_rawDescription);

  PujaBucket({
    required this.id,
    required String name,
    required String description,
    required this.price,
    this.image,
    required this.items,
  }) : _rawName = name,
       _rawDescription = description;

  factory PujaBucket.fromJson(Map<String, dynamic> json) {
    var itemsList = json['items'] as List? ?? [];
    List<PujaBucketItem> parsedItems =
        itemsList.map((item) => PujaBucketItem.fromJson(item)).toList();

    return PujaBucket(
      id: json['id'] as String? ?? '',
      name: json['name'] as String? ?? '',
      description: json['description'] as String? ?? '',
      price: double.tryParse(json['price'].toString()) ?? 0.0,
      image: json['image'] as String?,
      items: parsedItems,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': _rawName,
        'description': _rawDescription,
        'price': price,
        'image': image,
        'items': items.map((item) => item.toJson()).toList(),
      };
}

// Cart Item Model
class CartItem {
  final String id;
  final String cartId;
  final String? productId;
  final String? pujaBucketId;
  final int quantity;
  final String? name;
  final String? image;
  final double? price;
  final Product? product;
  final PujaBucket? pujaBucket;

  CartItem({
    required this.id,
    required this.cartId,
    this.productId,
    this.pujaBucketId,
    required this.quantity,
    this.name,
    this.image,
    this.price,
    this.product,
    this.pujaBucket,
  });

  factory CartItem.fromJson(Map<String, dynamic> json) {
    String? imgUrl = json['image'] as String?;
    if (imgUrl == null && json['product'] != null && json['product']['images'] is List) {
      final imgList = json['product']['images'] as List;
      if (imgList.isNotEmpty && imgList[0] is Map) {
        imgUrl = imgList[0]['url'] as String?;
      }
    }

    double? parsedPrice;
    if (json['price'] != null) {
      parsedPrice = double.tryParse(json['price'].toString());
    } else if (json['product'] != null && json['product']['price'] != null) {
      parsedPrice = double.tryParse(json['product']['price'].toString());
    } else if (json['pujaBucket'] != null && json['pujaBucket']['price'] != null) {
      parsedPrice = double.tryParse(json['pujaBucket']['price'].toString());
    }

    return CartItem(
      id: json['id']?.toString() ?? '',
      cartId: json['cartId']?.toString() ?? '',
      productId: json['productId']?.toString(),
      pujaBucketId: json['pujaBucketId']?.toString(),
      quantity: json['quantity'] is int ? json['quantity'] as int : int.tryParse(json['quantity']?.toString() ?? '1') ?? 1,
      name: json['name'] as String? ?? json['product']?['name'] as String? ?? json['pujaBucket']?['name'] as String?,
      image: imgUrl ?? json['pujaBucket']?['image'] as String?,
      price: parsedPrice,
      product: json['product'] != null ? Product.fromJson(json['product']) : null,
      pujaBucket: json['pujaBucket'] != null
          ? PujaBucket.fromJson(json['pujaBucket'])
          : null,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'cartId': cartId,
        'productId': productId,
        'pujaBucketId': pujaBucketId,
        'quantity': quantity,
        'name': name,
        'image': image,
        'price': price,
        'product': product?.toJson(),
        'pujaBucket': pujaBucket?.toJson(),
      };
}

// Cart Model
class Cart {
  final String id;
  final String? userId;
  final List<CartItem> items;

  Cart({
    required this.id,
    this.userId,
    required this.items,
  });

  factory Cart.fromJson(Map<String, dynamic> json) {
    var itemsList = json['items'] as List? ?? [];
    List<CartItem> parsedItems =
        itemsList.map((item) => CartItem.fromJson(item)).toList();

    return Cart(
      id: json['id'] as String,
      userId: json['userId'] as String?,
      items: parsedItems,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'items': items.map((item) => item.toJson()).toList(),
      };
}

// Order Item Model
class OrderItem {
  final String id;
  final String orderId;
  final String? productId;
  final String? pujaBucketId;
  final int quantity;
  final double price;
  final Product? product;
  final PujaBucket? pujaBucket;

  OrderItem({
    required this.id,
    required this.orderId,
    this.productId,
    this.pujaBucketId,
    required this.quantity,
    required this.price,
    this.product,
    this.pujaBucket,
  });

  factory OrderItem.fromJson(Map<String, dynamic> json) {
    return OrderItem(
      id: json['id'] as String,
      orderId: json['orderId'] as String,
      productId: json['productId'] as String?,
      pujaBucketId: json['pujaBucketId'] as String?,
      quantity: json['quantity'] as int? ?? 1,
      price: double.tryParse(json['price'].toString()) ?? 0.0,
      product: json['product'] != null ? Product.fromJson(json['product']) : null,
      pujaBucket: json['pujaBucket'] != null
          ? PujaBucket.fromJson(json['pujaBucket'])
          : null,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'orderId': orderId,
        'productId': productId,
        'pujaBucketId': pujaBucketId,
        'quantity': quantity,
        'price': price,
        'product': product?.toJson(),
        'pujaBucket': pujaBucket?.toJson(),
      };
}

// Order Model
class Order {
  final String id;
  final String userId;
  final String addressId;
  final double totalAmount;
  final String status; // PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED
  final List<OrderItem> items;
  final Address? address;
  final DateTime createdAt;
  final String? deliveryPartner;
  final String? trackingNumber;

  Order({
    required this.id,
    required this.userId,
    required this.addressId,
    required this.totalAmount,
    required this.status,
    required this.items,
    this.address,
    required this.createdAt,
    this.deliveryPartner,
    this.trackingNumber,
  });

  factory Order.fromJson(Map<String, dynamic> json) {
    var itemsList = json['items'] as List? ?? [];
    List<OrderItem> parsedItems =
        itemsList.map((item) => OrderItem.fromJson(item)).toList();

    return Order(
      id: json['id'] as String,
      userId: json['userId'] as String,
      addressId: json['addressId'] as String,
      totalAmount: double.tryParse(json['totalAmount'].toString()) ?? 0.0,
      status: json['status'] as String? ?? 'PENDING',
      items: parsedItems,
      address: json['address'] != null ? Address.fromJson(json['address']) : null,
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'] as String)
          : DateTime.now(),
      deliveryPartner: json['deliveryPartner'] as String?,
      trackingNumber: json['trackingNumber'] as String?,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'addressId': addressId,
        'totalAmount': totalAmount,
        'status': status,
        'items': items.map((item) => item.toJson()).toList(),
        'address': address?.toJson(),
        'createdAt': createdAt.toIso8601String(),
        'deliveryPartner': deliveryPartner,
        'trackingNumber': trackingNumber,
      };
}
