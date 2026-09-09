// ignore_for_file: avoid_web_libraries_in_flutter

import 'dart:async';
import 'dart:convert';
import 'dart:js_interop';
import 'package:http/http.dart' as http;
import 'location_models.dart';
import 'location_service_interface.dart';

@JS('getUserLiveLocation')
external void _getUserLiveLocation(JSFunction callback);

LocationService getLocationService() => LocationServiceWeb();

class LocationServiceWeb implements LocationService {
  @override
  Future<LiveLocationResult> getCurrentLocationAndAddress() async {
    final completer = Completer<Map<String, dynamic>>();

    try {
      _getUserLiveLocation(((JSString resultStr) {
        try {
          final Map<String, dynamic> data = jsonDecode(resultStr.toDart);
          completer.complete(data);
        } catch (e) {
          completer.complete({'success': false, 'error': e.toString()});
        }
      }).toJS);
    } catch (e) {
      return LiveLocationResult.failure('Failed to request browser location: $e');
    }

    final rawResult = await completer.future;

    if (rawResult['success'] != true) {
      return LiveLocationResult.failure(rawResult['error']?.toString() ?? 'Could not retrieve location.');
    }

    final double lat = (rawResult['latitude'] as num).toDouble();
    final double lng = (rawResult['longitude'] as num).toDouble();

    // Reverse geocode coordinates
    try {
      final url = Uri.parse(
        'https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=$lat&longitude=$lng&localityLanguage=en',
      );
      final response = await http.get(url).timeout(const Duration(seconds: 8));

      if (response.statusCode == 200) {
        final geo = jsonDecode(response.body) as Map<String, dynamic>;

        final city = (geo['city'] as String?)?.isNotEmpty == true
            ? geo['city'] as String
            : (geo['locality'] as String? ?? '');

        final state = geo['principalSubdivision'] as String? ?? '';
        final postcode = geo['postcode'] as String? ?? '';
        final country = geo['countryName'] as String? ?? 'India';

        // Construct a helpful street/locality text
        String street = '';
        final locality = geo['locality'] as String?;
        if (locality != null && locality.isNotEmpty && locality != city) {
          street = locality;
        }

        return LiveLocationResult(
          success: true,
          latitude: lat,
          longitude: lng,
          city: city,
          state: state,
          postalCode: postcode,
          streetAddress: street,
          country: country,
        );
      }
    } catch (e) {
      // If reverse geocoding API failed, still return coordinates
      return LiveLocationResult(
        success: true,
        latitude: lat,
        longitude: lng,
        errorMessage: 'Location detected ($lat, $lng). Please fill address lines.',
      );
    }

    return LiveLocationResult(
      success: true,
      latitude: lat,
      longitude: lng,
    );
  }
}
