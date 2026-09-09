class LiveLocationResult {
  final bool success;
  final String? streetAddress;
  final String? city;
  final String? state;
  final String? postalCode;
  final String? country;
  final double? latitude;
  final double? longitude;
  final String? errorMessage;

  const LiveLocationResult({
    required this.success,
    this.streetAddress,
    this.city,
    this.state,
    this.postalCode,
    this.country,
    this.latitude,
    this.longitude,
    this.errorMessage,
  });

  factory LiveLocationResult.failure(String message) {
    return LiveLocationResult(success: false, errorMessage: message);
  }
}
