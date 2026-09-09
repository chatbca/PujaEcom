const Razorpay = require('razorpay');

let razorpayInstance = null;

const getRazorpayInstance = () => {
  if (!razorpayInstance) {
    const key_id = process.env.RAZORPAY_KEY_ID || 'rzp_test_TZpwFUaag8MfCo';
    const key_secret = process.env.RAZORPAY_KEY_SECRET || 'tpAyBheedlToaXMjya5xOno7';

    razorpayInstance = new Razorpay({
      key_id,
      key_secret,
    });
  }
  return razorpayInstance;
};

module.exports = {
  getRazorpayInstance,
};
