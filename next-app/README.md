# CareerPrep AI - Next.js Version

This is the Next.js version of the CareerPrep AI application, converted from the original React/Vite frontend.

## Features

- **AI-Powered Interview Preparation**: Practice with realistic AI interviews
- **Resume Optimization**: Get feedback on your resume
- **Career Coaching**: Comprehensive career development tools
- **SEO Optimized**: Built with Next.js for better search engine visibility
- **Modern UI**: Beautiful, responsive design with Tailwind CSS

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Create environment file:
```bash
cp .env.example .env.local
```

3. Update environment variables in `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
next-app/
├── app/                    # Next.js App Router pages
│   ├── layout.tsx         # Root layout with metadata
│   ├── page.tsx           # Home page (Dashboard)
│   ├── sign-up/           # Authentication pages
│   └── globals.css        # Global styles
├── components/            # Reusable components
│   ├── Navigation.tsx     # Main navigation
│   ├── Dashboard.tsx      # Dashboard component
│   ├── AuthComponents.tsx # Authentication forms
│   └── ProtectedRoute.tsx # Route protection
├── src/
│   ├── contexts/          # React contexts
│   ├── types/            # TypeScript type definitions
│   └── utils/            # Utility functions
└── public/               # Static assets
```

## Key Improvements from React/Vite Version

1. **SEO Optimization**: Server-side rendering and proper meta tags
2. **Performance**: Better Core Web Vitals scores
3. **Social Sharing**: Open Graph and Twitter Card support
4. **Search Engine Visibility**: Proper HTML structure for crawlers
5. **Professional Appearance**: Better for startup presentation

## Deployment

This application can be deployed to:
- Vercel (recommended for Next.js)
- Netlify
- AWS Amplify
- Any platform supporting Node.js

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key | Yes |
| `NEXT_PUBLIC_API_BASE_URL` | Backend API URL | Yes |

## Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.
