// src/components/RazorpayPayment.tsx
import React, { useState } from 'react';
import axios from 'axios';
import { Shield, CheckCircle, XCircle, Loader } from 'lucide-react';
import { supabase } from '@/utils/SupabaseClient';

// Type definitions
interface RazorpayPaymentProps {
  amount: number;
  onSuccess?: () => void;
  onClose?: () => void;
  plan?: 'free' | 'pro' | 'enterprise';
}

interface RazorpayOrderResponse {
  order_id: string;
  amount: number;
  currency: string;
  key_id: string;
}

interface RazorpayPaymentSuccess {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image: string;
  order_id: string;
  handler: (response: RazorpayPaymentSuccess) => Promise<void>;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
  notes: {
    plan: string;
    type: string;
    user_id: string;
  };
  theme: {
    color: string;
  };
  modal: {
    ondismiss: () => void;
    escape: boolean;
    handleback: boolean;
  };
}

interface UserData {
  plan?: string;
  subscription_status?: string;
  [key: string]: unknown;
}

// Declare Razorpay type for window object
declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => {
      open: () => void;
    };
  }
}

const RazorpayPayment: React.FC<RazorpayPaymentProps> = ({ 
  amount, 
  onSuccess, 
  onClose, 
  plan = 'pro' 
}) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  const getAccessToken = async (): Promise<string> => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;
      
      if (!token) {
        throw new Error('No access token found');
      }
      
      return token;
    } catch (error) {
      console.error('Error getting access token:', error);
      throw new Error('Unable to authenticate');
    }
  };

  const getPlanDisplayName = (planType: string): string => {
    const planMap: Record<string, string> = {
      'pro': 'Pro Monthly',
      'enterprise': 'Enterprise',
      'free': 'Free'
    };
    return planMap[planType] || 'Free';
  };

  const handlePayment = async (): Promise<void> => {
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Get access token from Supabase
      const accessToken = await getAccessToken();

      // Step 1: Create order on backend with access token
      const orderResponse = await axios.post<RazorpayOrderResponse>(
        'http://localhost:8000/razorpay/create-order',
        {
          amount: Math.round(amount * 100), // Convert rupees to paise
          currency: 'INR',
          notes: {
            plan: plan,
            type: 'subscription'
          }
        },
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const { order_id, amount: orderAmount, currency, key_id } = orderResponse.data;

      // Step 2: Configure Razorpay options
      const options: RazorpayOptions = {
        key: key_id,
        amount: orderAmount,
        currency: currency,
        name: 'CareerPrep Pro',
        description: `${getPlanDisplayName(plan)} Subscription`,
        image: '/logo.png',
        order_id: order_id,
        
        // Handler function for successful payment
        handler: async function (response: RazorpayPaymentSuccess): Promise<void> {
          try {
            // Step 3: Verify payment on backend with access token
            const verifyResponse = await axios.post<{ success: boolean }>(
              'http://localhost:8000/razorpay/verify-payment',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              },
              {
                headers: {
                  'Authorization': `Bearer ${accessToken}`,
                  'Content-Type': 'application/json'
                }
              }
            );

            if (verifyResponse.data.success) {
              setSuccess('Payment successful! Welcome to CareerPrep Pro!');
              
              // Update user plan in local storage or context
              try {
                const userDataString = localStorage.getItem('user');
                const userData: UserData = userDataString ? JSON.parse(userDataString) : {};
                
                userData.plan = plan;
                userData.subscription_status = 'active';
                localStorage.setItem('user', JSON.stringify(userData));
              } catch (storageError) {
                console.warn('Failed to update user data in localStorage:', storageError);
              }
              
              // Call success callback after a delay
              setTimeout(() => {
                onSuccess?.();
              }, 2000);
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            const errorMessage = axios.isAxiosError(error) 
              ? error.response?.data?.detail || 'Payment verification failed. Please contact support.'
              : 'Payment verification failed. Please contact support.';
            setError(errorMessage);
          } finally {
            setLoading(false);
          }
        },
        
        // Prefill customer details (optional but recommended)
        prefill: {
          name: 'Customer Name', // You can get this from user profile
          email: 'customer@example.com', // You can get this from user profile
          contact: '9999999999'
        },
        
        // Notes for the payment
        notes: {
          plan: plan,
          type: 'subscription',
          user_id: 'user_id_here' // You can get this from auth context
        },
        
        // Theme customization
        theme: {
          color: '#4f46e5'
        },
        
        // Modal options
        modal: {
          ondismiss: function() {
            setLoading(false);
            setError('Payment cancelled by user');
            onClose?.();
          },
          escape: true,
          handleback: true
        }
      };

      // Step 4: Open Razorpay checkout
      const razorpay = new window.Razorpay(options);
      razorpay.open();

    } catch (error) {
      console.error('Error creating order:', error);
      
      let errorMessage: string;
      if (axios.isAxiosError(error)) {
        errorMessage = error.response?.data?.detail || error.message;
      } else if (error instanceof Error) {
        errorMessage = error.message;
      } else {
        errorMessage = 'Failed to initiate payment. Please try again.';
      }
      
      setError(errorMessage);
      setLoading(false);
    }
  };

  return (
    <div className="razorpay-payment-container space-y-4">
      {/* Payment Summary */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-600">Plan:</span>
          <span className="font-semibold text-gray-900">
            {getPlanDisplayName(plan)}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Amount:</span>
          <span className="font-bold text-lg text-gray-900">₹{amount}</span>
        </div>
        {plan === 'pro' && (
          <div className="mt-2 text-sm text-green-600 font-medium">
            Includes 7-day free trial
          </div>
        )}
      </div>

      {/* Payment Button */}
      <button 
        onClick={handlePayment} 
        disabled={loading}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-4 px-6 rounded-xl font-semibold transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl disabled:hover:shadow-lg"
      >
        {loading ? (
          <>
            <Loader className="w-5 h-5 animate-spin" />
            <span>Processing...</span>
          </>
        ) : (
          <>
            <Shield className="w-5 h-5" />
            <span>Pay Securely with Razorpay</span>
          </>
        )}
      </button>

      {/* Error Message */}
      {error && (
        <div className="flex items-center space-x-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <XCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="flex items-center space-x-2 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          <CheckCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{success}</span>
        </div>
      )}

      {/* Security Badge */}
      <div className="text-center pt-2">
        <div className="flex items-center justify-center text-gray-500 text-sm space-x-2">
          <Shield className="w-4 h-4" />
          <span>Secure payment powered by Razorpay</span>
        </div>
        <p className="text-gray-400 text-xs mt-1">
          Your payment information is encrypted and secure
        </p>
      </div>
    </div>
  );
};

export default RazorpayPayment;