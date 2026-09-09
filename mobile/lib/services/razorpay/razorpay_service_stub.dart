import 'razorpay_models.dart';
import 'razorpay_service_interface.dart';

RazorpayPaymentService getRazorpayService() => RazorpayServiceStub();

class RazorpayServiceStub implements RazorpayPaymentService {
  @override
  Future<RazorpayResult> openCheckout({
    required String keyId,
    required String orderId,
    required int amountInPaise,
    required String name,
    required String description,
    required String customerName,
    required String customerEmail,
    required String customerPhone,
  }) async {
    return const RazorpayResult(
      success: false,
      errorMessage: 'Razorpay checkout is only supported on Web in this build.',
    );
  }
}
