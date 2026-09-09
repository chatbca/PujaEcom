import 'razorpay_service_interface.dart';
import 'razorpay_service_stub.dart'
    if (dart.library.js_interop) 'razorpay_service_web.dart';

export 'razorpay_models.dart';
export 'razorpay_service_interface.dart';

RazorpayPaymentService createRazorpayService() => getRazorpayService();
