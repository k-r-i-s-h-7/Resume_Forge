import type { Metadata } from 'next'
import Login from '@/components/AuthComponents'

export const metadata: Metadata = {
  title: 'Sign Up - CareerPrep AI',
  description: 'Create your account to start practicing with AI-powered interview preparation.',
  keywords: 'sign up, register, account creation, interview preparation',
}

export default function SignUpPage() {
  return <Login />
}
