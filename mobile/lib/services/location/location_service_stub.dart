import 'location_models.dart';
import 'location_service_interface.dart';

LocationService getLocationService() => LocationServiceStub();

class LocationServiceStub implements LocationService {
  @override
  Future<LiveLocationResult> getCurrentLocationAndAddress() async {
    return LiveLocationResult.failure('Live location is supported on Web/Browser in this build.');
  }
}
