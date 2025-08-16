import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { verifyPayment } from "../../api/checkoutAPIs";

const SuccessPage = () => {
  const [searchParams] = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const sessionId = searchParams.get("session_id");
    if (sessionId) {
      verifyPayment(sessionId)
        .then((data) => {
          setPaymentStatus(data);
          setIsLoading(false);
        })
        .catch((error) => {
          console.error("Payment verification failed:", error);
          setIsLoading(false);
        });
    }
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Verifying your payment...</h1>
          <p>Please wait while we confirm your payment details.</p>
        </div>
      </div>
    );
  }

  if (!paymentStatus || paymentStatus.payment_status !== "paid") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600">Payment Not Completed</h1>
          <p>We couldn't verify your payment. Please contact support.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg max-w-md w-full text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg
            className="w-10 h-10 text-green-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M5 13l4 4L19 7"
            ></path>
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Payment Successful!
        </h1>
        <p className="text-gray-600 mb-6">
          Thank you for your purchase. Your payment has been processed successfully.
        </p>
        <div className="bg-gray-50 p-4 rounded-md text-left">
          <h2 className="font-semibold mb-2">Order Details</h2>
          <p>Package: {paymentStatus.package}</p>
          <p>Email: {paymentStatus.customer_email || "Not provided"}</p>
        </div>
        <button
          onClick={() => window.location.href = "/dashboard/company/home"}
          className="mt-6 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2 px-6 rounded"
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default SuccessPage;