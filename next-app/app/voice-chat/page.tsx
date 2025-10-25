import type { Metadata } from 'next'
import ProtectedRoute from '@/components/ProtectedRoute'
import SessionSetup from '@/components/SessionSetup'

export const metadata: Metadata = {
  title: 'AI Interview Setup - CareerPrep AI',
  description: 'Set up your AI interview session with resume upload and job description.',
  keywords: 'AI interview, interview setup, resume upload, job description',
}

export default function VoiceChatPage() {
  return (
    <ProtectedRoute>
      <SessionSetup />
    </ProtectedRoute>
  )
}
