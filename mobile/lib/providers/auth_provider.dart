import 'dart:convert';
import 'package:flutter/material.dart';
import '../models/models.dart';
import '../services/api_service.dart';

class AuthProvider extends ChangeNotifier {
  final ApiService _api = ApiService();
  
  User? _currentUser;
  bool _isLoading = false;
  String? _error;

  User? get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser != null;
  bool get isLoading => _isLoading;
  String? get error => _error;

  // Check login state on startup
  Future<bool> checkAuthStatus() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final response = await _api.get('/auth/me');
      if (response.statusCode == 200) {
        final data = jsonDecode(response.body);
        // Backend returns { status, data: { user: {...} } }
        final userJson = (data['data'] is Map ? data['data']['user'] : null)
            ?? data['user'];
        if (userJson != null) {
          _currentUser = User.fromJson(userJson as Map<String, dynamic>);
          _isLoading = false;
          notifyListeners();
          return true;
        }
      }
    } catch (e) {
      debugPrint('CheckAuthStatus error: $e');
    }
    
    // Clear user if check fails (e.g. token expired/invalid)
    _currentUser = null;
    _isLoading = false;
    notifyListeners();
    return false;
  }

  // Login
  Future<bool> login({String? email, String? phone, required String password}) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final Map<String, dynamic> body = {'password': password};
      if (email != null && email.isNotEmpty) body['email'] = email;
      if (phone != null && phone.isNotEmpty) body['phone'] = phone;

      final response = await _api.post('/auth/login', body);
      final data = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        final String token = data['token'];
        await _api.setToken(token);
        // Backend returns { token, data: { user: {...} } }
        final userJson = (data['data'] is Map ? data['data']['user'] : null)
            ?? data['user'];
        _currentUser = User.fromJson(userJson as Map<String, dynamic>);
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _error = data['message'] ?? 'Login failed';
      }
    } catch (e) {
      _error = 'Network error: $e';
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  // Signup
  Future<bool> signup({
    required String name,
    String? email,
    String? phone,
    required String password,
  }) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final Map<String, dynamic> body = {
        'name': name,
        'password': password,
      };
      if (email != null && email.isNotEmpty) body['email'] = email;
      if (phone != null && phone.isNotEmpty) body['phone'] = phone;

      final response = await _api.post('/auth/signup', body);
      final data = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        final String token = data['token'];
        await _api.setToken(token);
        // Backend returns { token, data: { user: {...} } }
        final userJson = (data['data'] is Map ? data['data']['user'] : null)
            ?? data['user'];
        _currentUser = User.fromJson(userJson as Map<String, dynamic>);
        _isLoading = false;
        notifyListeners();
        return true;
      } else {
        _error = data['message'] ?? 'Sign up failed';
      }
    } catch (e) {
      _error = 'Network error: $e';
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  Future<bool> updateProfile({required String name, String? email, String? phone}) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final Map<String, dynamic> body = {'name': name};
      if (email != null && email.isNotEmpty) body['email'] = email;
      if (phone != null && phone.isNotEmpty) body['phone'] = phone;

      final response = await _api.patch('/users/me', body);
      final data = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        // Backend returns: { status: 'success', data: { user: {...} } }
        final userJson = (data['data'] is Map ? data['data']['user'] : null)
            ?? data['user'];
        if (userJson != null) {
          _currentUser = User.fromJson(userJson as Map<String, dynamic>);
          _isLoading = false;
          notifyListeners();
          return true;
        }
      } else {
        _error = data['message'] ?? 'Failed to update profile';
      }
    } catch (e) {
      _error = 'Error: $e';
    }

    _isLoading = false;
    notifyListeners();
    return false;
  }

  // Logout — clears token AND all in-memory state
  Future<void> logout() async {
    await _api.clearToken();
    _currentUser = null;
    _error = null;
    notifyListeners();
  }
}
