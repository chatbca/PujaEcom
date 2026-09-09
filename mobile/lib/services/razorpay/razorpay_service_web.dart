// ignore_for_file: avoid_web_libraries_in_flutter

import 'dart:async';
import 'dart:convert';
import 'dart:js_interop';
import 'razorpay_models.dart';
import 'razorpay_service_interface.dart';

@JS('launchRazorpayCheckout')
external void _launchRazorpayCheckout(JSString optionsJson, JSFunction callback);

RazorpayPaymentService getRazorpayService() => RazorpayServiceWeb();

class RazorpayServiceWeb implements RazorpayPaymentService {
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
  }) {
    final completer = Completer<RazorpayResult>();

    try {
      final options = {
        'key': keyId,
        'amount': amountInPaise,
        'currency': 'INR',
        'name': name,
        'description': description,
        'order_id': orderId,
        'prefill': {
          'name': customerName,
          'email': customerEmail,
          'contact': customerPhone,
        },
        'theme': {
          'color': '#D97706',
        },
      };

      final optionsJson = jsonEncode(options);

      _launchRazorpayCheckout(
        optionsJson.toJS,
        ((JSString resultStr) {
          try {
            final Map<String, dynamic> result = jsonDecode(resultStr.toDart);
            final status = result['status'];

            if (status == 'success') {
              completer.complete(RazorpayResult(
                success: true,
                paymentId: result['paymentId'] as String?,
                orderId: result['orderId'] as String?,
                signature: result['signature'] as String?,
              ));
            } else if (status == 'dismissed') {
              completer.complete(const RazorpayResult(
                success: false,
                dismissed: true,
                errorMessage: 'Payment window closed.',
              ));
            } else {
              completer.complete(RazorpayResult(
                success: false,
                errorMessage: result['error']?.toString() ?? 'Payment failed',
              ));
            }
          } catch (e) {
            completer.complete(RazorpayResult(
              success: false,
              errorMessage: 'Error processing payment result: $e',
            ));
          }
        }).toJS,
      );
    } catch (e) {
      completer.complete(RazorpayResult(
        success: false,
        errorMessage: 'Failed to launch Razorpay checkout: $e',
      ));
    }

    return completer.future;
  }
}
