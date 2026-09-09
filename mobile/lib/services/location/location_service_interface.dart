import 'location_models.dart';

abstract class LocationService {
  Future<LiveLocationResult> getCurrentLocationAndAddress();
}
