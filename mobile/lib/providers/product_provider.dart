import 'dart:convert';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';

class ProductProvider extends ChangeNotifier {
  final ApiService _api = ApiService();

  List<Category> _categories = [];
  List<Product> _products = [];
  List<PujaBucket> _pujaBuckets = [];
  bool _isLoading = false;
  String? _error;

  List<Category> get categories => _categories;
  List<Product> get products => _products;
  List<PujaBucket> get pujaBuckets => _pujaBuckets;
  bool get isLoading => _isLoading;
  String? get error => _error;

  // Fetch all categories
  Future<void> fetchCategories() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _api.get('/categories');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final List rawList = (data['data'] is Map && data['data']['categories'] != null)
            ? data['data']['categories'] as List
            : (data['categories'] as List? ?? []);
        _categories = rawList.map((c) => Category.fromJson(c as Map<String, dynamic>)).toList();
      } else {
        _error = 'Failed to load categories';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
  }

  // Fetch products with search and category filters
  Future<void> fetchProducts({String? search, String? categoryId, bool isFeatured = false}) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      String query = '?limit=50';
      if (search != null && search.isNotEmpty) query += '&search=$search';
      if (categoryId != null && categoryId.isNotEmpty) query += '&categoryId=$categoryId';
      if (isFeatured) query += '&isFeatured=true';

      final response = await _api.get('/products$query');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final List rawList = (data['data'] is Map && data['data']['products'] != null)
            ? data['data']['products'] as List
            : (data['products'] as List? ?? []);
        _products = rawList.map((p) => Product.fromJson(p as Map<String, dynamic>)).toList();
      } else {
        _error = 'Failed to load products';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
  }

  // Fetch all pre-made Puja Kits (Puja Buckets)
  Future<void> fetchPujaBuckets({String? search}) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      String query = '';
      if (search != null && search.isNotEmpty) query = '?search=$search';

      final response = await _api.get('/puja-buckets$query');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        final List rawList = (data['data'] is Map && data['data']['pujaBuckets'] != null)
            ? data['data']['pujaBuckets'] as List
            : (data['pujaBuckets'] as List? ?? []);
        _pujaBuckets = rawList.map((b) => PujaBucket.fromJson(b as Map<String, dynamic>)).toList();
      } else {
        _error = 'Failed to load puja kits';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
  }

  // Fetch a single Puja Bucket by ID (with full products list inside it)
  Future<PujaBucket?> getPujaBucketDetails(String id) async {
    try {
      final response = await _api.get('/puja-buckets/$id');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        // API returns { status, data: { pujaBucket: {...} } }
        final bucketJson = (data['data'] is Map ? data['data']['pujaBucket'] : null)
            ?? data['pujaBucket']
            ?? data['data'];
        if (bucketJson is Map<String, dynamic>) {
          return PujaBucket.fromJson(bucketJson);
        }
        debugPrint('getPujaBucketDetails: unexpected shape: $data');
      }
    } catch (e) {
      debugPrint('Error getting puja bucket details: $e');
    }
    return null;
  }
}
