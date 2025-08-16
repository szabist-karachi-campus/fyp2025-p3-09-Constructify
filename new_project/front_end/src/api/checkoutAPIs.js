import APIService from "../services/APIService";

export const checkout = async (packageData) => {
  try {
    const response = await APIService.post('checkout/create-checkout-session', {
      amount: packageData.amount,
      packageId: packageData.packageId
    });
    return response;
  } catch (error) {
    throw error;
  }
};

export const verifyPayment = async (sessionId) => {
  try {
    const response = await APIService.get(`checkout/verify-payment?session_id=${sessionId}`);
    return response;
  } catch (error) {
    throw error;
  }
};