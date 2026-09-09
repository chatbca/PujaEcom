import 'razorpay_models.dart';

abstract class RazorpayPaymentService {
  Future<RazorpayResult> openCheckout({
    required String keyId,
    required String orderId,
    required int amountInPaise,
    required String name,
    required String description,
    required String customerName,
    required String customerEmail,
    required String customerPhone,
  });
}
