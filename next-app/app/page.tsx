"use-client"
import type { Metadata } from 'next'
import Dashboard from '@/components/Dashboard'

export const metadata: Metadata = {
  title: 'CareerPrep AI - AI-Powered Interview Preparation',
  description: 'Comprehensive interview practice, resume optimization, and career coaching powered by advanced artificial intelligence. Improve your interview skills with AI.',
  keywords: 'interview preparation, AI interview, career coaching, resume optimization, mock interview',
}

export default function HomePage() {
  return <Dashboard />
}
