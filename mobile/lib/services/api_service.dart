import 'dart:convert';
import 'dart:io';
import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiService {
  static final ApiService _instance = ApiService._internal();
  factory ApiService() => _instance;
  ApiService._internal();

  static const String _apiBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: '');

  // For Android emulator, localhost is mapped to 10.0.2.2.
  // For iOS/Web, it is mapped to localhost.
  static String get baseUrl {
    if (_apiBaseUrl.isNotEmpty) {
      return _apiBaseUrl;
    }
    if (kIsWeb) {
      return 'http://localhost:5000/api/v1';
    }
    return Platform.isAndroid 
        ? 'http://10.0.2.2:5000/api/v1' 
        : 'http://localhost:5000/api/v1';
  }

  String? _token;

  Future<String?> _getToken() async {
    if (_token != null) return _token;
    final prefs = await SharedPreferences.getInstance();
    _token = prefs.getString('jwt_token');
    return _token;
  }

  Future<void> setToken(String token) async {
    _token = token;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('jwt_token', token);
  }

  Future<void> clearToken() async {
    _token = null;
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('jwt_token');
  }

  Map<String, String> _headers(String? token, {bool json = true}) {
    final Map<String, String> headers = {};
    if (json) {
      headers['Content-Type'] = 'application/json';
    }
    if (token != null) {
      headers['Authorization'] = 'Bearer $token';
    }
    return headers;
  }

  // GET Request
  Future<http.Response> get(String endpoint) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl$endpoint');
    debugPrint('ApiService GET: $url');
    final response = await http.get(url, headers: _headers(token));
    _logResponse(response);
    return response;
  }

  // POST Request
  Future<http.Response> post(String endpoint, Map<String, dynamic> body) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl$endpoint');
    debugPrint('ApiService POST: $url Body: ${jsonEncode(body)}');
    final response = await http.post(
      url,
      headers: _headers(token),
      body: jsonEncode(body),
    );
    _logResponse(response);
    return response;
  }

  // PUT Request
  Future<http.Response> put(String endpoint, Map<String, dynamic> body) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl$endpoint');
    debugPrint('ApiService PUT: $url Body: ${jsonEncode(body)}');
    final response = await http.put(
      url,
      headers: _headers(token),
      body: jsonEncode(body),
    );
    _logResponse(response);
    return response;
  }

  // PATCH Request
  Future<http.Response> patch(String endpoint, Map<String, dynamic> body) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl$endpoint');
    debugPrint('ApiService PATCH: $url Body: ${jsonEncode(body)}');
    final response = await http.patch(
      url,
      headers: _headers(token),
      body: jsonEncode(body),
    );
    _logResponse(response);
    return response;
  }

  // DELETE Request
  Future<http.Response> delete(String endpoint) async {
    final token = await _getToken();
    final url = Uri.parse('$baseUrl$endpoint');
    debugPrint('ApiService DELETE: $url');
    final response = await http.delete(url, headers: _headers(token));
    _logResponse(response);
    return response;
  }

  void _logResponse(http.Response response) {
    debugPrint('ApiService RESPONSE: [${response.statusCode}] ${response.body.length > 500 ? '${response.body.substring(0, 500)}...' : response.body}');
  }
}
