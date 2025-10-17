import React, { useState } from 'react';
import axios from 'axios';

const RazorpayPayment = () => {
  const [amount, setAmount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePayment = async () => {
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Step 1: Create order on backend
      const token = localStorage.getItem('token'); // Get your JWT token
      
      const orderResponse = await axios.post(
        'http://localhost:8000/razorpay/create-order',
        {
          amount: parseInt(amount) * 100, // Convert rupees to paise
          currency: 'INR'
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const { order_id, amount: orderAmount, currency, key_id } = orderResponse.data;

      // Step 2: Configure Razorpay options
      const options = {
        key: key_id, // Razorpay Key ID from backend
        amount: orderAmount, // Amount in paise
        currency: currency,
        name: 'Your Company Name',
        description: 'Payment for services',
        image: '/your-logo.png', // Optional: your company logo
        order_id: order_id, // Order ID from backend
        
        // Handler function for successful payment
        handler: async function (response) {
          try {
            // Step 3: Verify payment on backend
            const verifyResponse = await axios.post(
              'http://localhost:8000/razorpay/verify-payment',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              },
              {
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              }
            );

            if (verifyResponse.data.success) {
              setSuccess('Payment successful! Payment ID: ' + response.razorpay_payment_id);
              setAmount('');
              
              // TODO: Update UI, redirect, or show success message
              console.log('Payment verified:', verifyResponse.data);
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            setError('Payment verification failed. Please contact support.');
          } finally {
            setLoading(false);
          }
        },
        
        // Prefill customer details (optional but recommended)
        prefill: {
          name: 'Customer Name',
          email: '[email protected]',
          contact: '9999999999'
        },
        
        // Notes (optional)
        notes: {
          purpose: 'Subscription payment'
        },
        
        // Theme customization (optional)
        theme: {
          color: '#3399cc'
        },
        
        // Modal options
        modal: {
          ondismiss: function() {
            setLoading(false);
            setError('Payment cancelled by user');
          }
        }
      };

      // Step 4: Open Razorpay checkout
      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error('Error creating order:', error);
      setError('Failed to initiate payment. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="razorpay-payment-container">
      <h2>Make Payment</h2>
      
      <div className="payment-form">
        <label htmlFor="amount">Enter Amount (₹):</label>
        <input
          type="number"
          id="amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount in rupees"
          disabled={loading}
        />
        
        <button 
          onClick={handlePayment} 
          disabled={loading || !amount}
        >
          {loading ? 'Processing...' : 'Pay Now'}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
    </div>
  );
};

export default RazorpayPayment;
