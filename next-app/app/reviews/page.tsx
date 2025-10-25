import type { Metadata } from 'next'
import ProtectedRoute from '@/components/ProtectedRoute'
import ReviewHistoryPage from '@/components/ReviewHistoryPage'

export const metadata: Metadata = {
  title: 'Interview Reviews - CareerPrep AI',
  description: 'View your interview performance history and track your progress over time.',
  keywords: 'interview reviews, performance tracking, interview history, analytics',
}

export default function ReviewsPage() {
  return (
    <ProtectedRoute>
      <ReviewHistoryPage />
    </ProtectedRoute>
  )
}
