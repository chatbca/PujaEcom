import 'dart:convert';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';

class CartProvider extends ChangeNotifier {
  final ApiService _api = ApiService();

  Cart? _cart;
  bool _isLoading = false;
  String? _error;

  Cart? get cart => _cart;
  bool get isLoading => _isLoading;
  String? get error => _error;

  double get subtotal {
    if (_cart == null || _cart!.items.isEmpty) return 0.0;
    double total = 0.0;
    for (var item in _cart!.items) {
      if (item.product != null) {
        total += item.product!.price * item.quantity;
      } else if (item.pujaBucket != null) {
        total += item.pujaBucket!.price * item.quantity;
      }
    }
    return total;
  }

  // Load user's cart from backend
  Future<void> fetchCart() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _api.get('/carts');
      if (response.statusCode == 200) {
        final resJson = jsonDecode(response.body);
        final cartData = resJson['data']['cart'];
        if (cartData != null) {
          _cart = Cart.fromJson(cartData);
        }
      } else {
        _error = 'Failed to fetch cart';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
  }

  // Add item (product or puja kit) to cart
  Future<bool> addItem({String? productId, String? pujaBucketId, int quantity = 1}) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final Map<String, dynamic> body = {'quantity': quantity};
      if (productId != null) body['productId'] = productId;
      if (pujaBucketId != null) body['pujaBucketId'] = pujaBucketId;

      final response = await _api.post('/carts/items', body);
      if (response.statusCode == 200 || response.statusCode == 201) {
        // Refresh cart to get the updated items
        await fetchCart();
        return true;
      } else {
        final data = jsonDecode(response.body);
        _error = data['message'] ?? 'Failed to add item to cart';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  // Update item quantity
  Future<bool> updateQuantity(String itemId, int quantity) async {
    if (quantity <= 0) {
      return removeItem(itemId);
    }

    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _api.put('/carts/items/$itemId', {'quantity': quantity});
      if (response.statusCode == 200) {
        await fetchCart();
        return true;
      } else {
        final data = jsonDecode(response.body);
        _error = data['message'] ?? 'Failed to update quantity';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  // Remove item from cart
  Future<bool> removeItem(String itemId) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _api.delete('/carts/items/$itemId');
      if (response.statusCode == 200 || response.statusCode == 204) {
        await fetchCart();
        return true;
      } else {
        _error = 'Failed to remove item';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  // Clear cart via API
  Future<void> clear() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _api.delete('/carts/clear');
      if (response.statusCode == 200 || response.statusCode == 204) {
        _cart = null;
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
  }

  // Clear cart state locally (e.g., on logout) — no API call
  void clearLocal() {
    _cart = null;
    _error = null;
    notifyListeners();
  }
}
