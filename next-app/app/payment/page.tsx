import type { Metadata } from 'next'
import ProtectedRoute from '@/components/ProtectedRoute'
import PaymentPage from '@/components/PaymentPage'

export const metadata: Metadata = {
  title: 'Pricing & Payment - CareerPrep AI',
  description: 'Choose your plan and upgrade to premium features for unlimited AI interview practice.',
  keywords: 'pricing, payment, premium, subscription, upgrade',
}

export default function PaymentPageRoute() {
  return (
    <ProtectedRoute>
      <PaymentPage />
    </ProtectedRoute>
  )
}
