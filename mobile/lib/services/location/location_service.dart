import 'location_service_interface.dart';
import 'location_service_stub.dart'
    if (dart.library.js_interop) 'location_service_web.dart';

export 'location_models.dart';
export 'location_service_interface.dart';

LocationService createLocationService() => getLocationService();
