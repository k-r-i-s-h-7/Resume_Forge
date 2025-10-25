import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { AuthProvider } from '@/contexts/AuthContext'
import Navigation from '@/components/Navigation'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'CareerPrep AI - AI-Powered Interview Preparation',
  description: 'Comprehensive interview practice, resume optimization, and career coaching powered by advanced artificial intelligence. Improve your interview skills with AI.',
  keywords: 'interview preparation, AI interview, career coaching, resume optimization, mock interview, interview practice, AI interviewer',
  authors: [{ name: 'CareerPrep AI' }],
  openGraph: {
    title: 'CareerPrep AI - AI-Powered Interview Preparation',
    description: 'Comprehensive interview practice, resume optimization, and career coaching powered by advanced artificial intelligence.',
    url: 'https://careerprep-ai.com',
    siteName: 'CareerPrep AI',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'CareerPrep AI - Interview Preparation Platform',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CareerPrep AI - AI-Powered Interview Preparation',
    description: 'Comprehensive interview practice, resume optimization, and career coaching powered by advanced artificial intelligence.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <AuthProvider>
          <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
            <Navigation />
            <main>
              {children}
            </main>
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
