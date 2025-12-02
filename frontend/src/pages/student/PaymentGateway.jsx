import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function PaymentGateway() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const API = import.meta.env.VITE_API_BASE_URL;
  const RAZORPAY_KEY = import.meta.env.VITE_RAZORPAY_KEY;
  const token = localStorage.getItem("accessToken");

  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState("");

  // Create order when page loads
  useEffect(() => {
    const createOrder = async () => {
      try {
        const res = await axios.post(
          `${API}/api/enrollments/create-order`,
          { courseId: parseInt(courseId, 10) },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setOrderDetails(res.data);
      } catch (err) {
        setStatusMessage("Failed to initiate payment. Try again.");
      } finally {
        setLoading(false);
      }
    };
    createOrder();
  }, [API, courseId, token]);

  const startPayment = async () => {
    if (!orderDetails) return;

    const options = {
      key: RAZORPAY_KEY,
      order_id: orderDetails.id,
      amount: orderDetails.amount,
      currency: orderDetails.currency,
      name: "V-Learn",
      description: "Course Purchase",
      theme: { color: "#4F46E5" },
      method: {
        upi: true,
        card: true,
        netbanking: true,
        wallet: true
      },
      handler: async function (response) {
        // verify payment
        try {
          const verifyRes = await axios.post(
            `${API}/api/enrollments/verify`,
            {
              courseId: parseInt(courseId, 10),
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            },
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (verifyRes.data?.success) {
            setStatusMessage("Payment Successful! Enrolling...");
            setTimeout(() => navigate(`/course/${courseId}`), 1400);
          } else {
            setStatusMessage("Payment verification failed.");
          }
        } catch {
          setStatusMessage("Payment verification failed.");
        }
      },
      modal: {
        ondismiss: () => setStatusMessage("Payment cancelled.")
      }
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  if (loading) return <div className="flex items-center justify-center h-[60vh] text-lg">Processing...</div>;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 px-6">
      <div className="bg-white max-w-md w-full rounded-2xl shadow-lg p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Secure Payment</h2>
        <p className="text-gray-500 mb-6">Complete the payment to get full access to the course.</p>

        <div className="bg-blue-50 text-blue-700 rounded-lg py-3 text-lg font-semibold mb-6">
          Amount: ₹ {(orderDetails.amount / 100).toFixed(2)}
        </div>

        <button
          onClick={startPayment}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-md transition"
        >
          Pay with Razorpay
        </button>

        {statusMessage && (
          <div className="mt-5 p-3 rounded text-sm bg-gray-50 border text-gray-700">
            {statusMessage}
          </div>
        )}

        <button
          onClick={() => navigate(-1)}
          className="mt-6 text-sm text-gray-500 hover:text-gray-700"
        >
          Cancel & Go Back
        </button>
      </div>
    </div>
  );
}
