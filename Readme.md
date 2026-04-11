# 🚀 ResumeForge: Next-Gen AI Interview Intelligence

![ResumeForge Banner](https://img.shields.io/badge/Status-Production--Ready-brightgreen)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![React](https://img.shields.io/badge/Frontend-React%20%2F%20Vite-61DAFB)
![AI-Inference](https://img.shields.io/badge/AI--Inference-Cerebras%20%7C%20Groq%20%7C%20SambaNova-orange)
![Supabase](https://img.shields.io/badge/Database-Supabase-3ECF8E)

**ResumeForge** is a high-performance, AI-driven platform designed to eliminate interview anxiety and bridge the gap between candidate preparation and real-world hiring standards. By leveraging cutting-edge inference hardware (LPUs, RDUs) and modern event-driven architectures, ResumeForge provides a sub-second latency mock interview experience that feels indistinguishable from a real conversation.

---

## 🌟 Key Features

### 🤖 1. Real-Time AI Mock Interviews
The flagship module of ResumeForge. Unlike traditional "question-answer" bots, our interviewer adapts dynamically to your speech patterns, technical depth, and industry context.
- **Sub-Second Latency**: Optimized using **Cerebras LPU** and **Groq** inference for near-instant responses.
- **WebSocket Streaming**: Full-duplex audio communication ensuring a smooth, natural flow.
- **Audio Intelligence**: Real-time voice processing via **Cartesia** and **Murf AI**.
- **Contextual Awareness**: The AI maintains a deep memory of the interview session, referencing earlier answers for follow-up questions.

### 💳 2. Enterprise-Grade Payment Pipeline
A fully production-ready monetization system integrated with **Razorpay**.
- **Secure Fulfillment**: Server-side Hmac-SHA256 signature verification for all payments.
- **Automated Entitlements**: Instant credit updates and subscription tier activation via database triggers.
- **Tiered Access**: Support for Free, Pro Monthly, and Pro Yearly plans with strict resource isolation.

### 📊 3. Premium Candidate Dashboard
A high-aesthetic, glass-morphism inspired interface designed for clarity and engagement.
- **Real-time Metrics**: Track your interview readiness, remaining credits, and subscription status.
- **Session Persistence**: Resumes and interview sessions are securely indexed in **Supabase**, allowing candidates to resume their journey across devices.
- **Event-Driven UI**: Built with **React** and **Vite** for blazing-fast performance and smooth transitions.

---

## 🏗️ Technical Architecture

ResumeForge is built on an event-driven, micro-service-inspired architecture designed for horizontal scalability and low-latency throughput.

```mermaid
graph TD
    A[Frontend React/Vite] <-->|WebSockets| B[FastAPI Gateway]
    B -->|Rate Limiting| C{Redis Cache}
    B <-->|Auth / Data| D[Supabase DB / Auth]
    B -->|High Speed Inference| E[AI Engine]
    E -->|LPU Acceleration| F[Cerebras / Groq]
    E -->|RDU Acceleration| G[SambaNova]
    B -->|Secure Payments| H[Razorpay API]
    H -->|Webhook Verification| B
```

### 🛠️ Technical Highlights
- **Rate-Limiting & Security**: Implemented per-chunk rate limiting using **Redis** to prevent LLM credit exhaustion and ensure resource fairness.
- **Memory Optimization**: Intelligent caching of large language model responses and session states using the singleton pattern and Redis.
- **Clean Architecture**: Modular backend services with clear separation between routing, database management, and AI logic providers.

---

## 💻 Tech Stack

| Category | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide Icons |
| **Backend** | FastAPI (Python), WebSockets, Pydantic |
| **Database** | Supabase (PostgreSQL), Redis |
| **AI / ML** | Cerebras, SambaNova, Groq, Anthropic (Claude), Google (Gemini) |
| **Payments** | Razorpay (Checkout + Webhooks) |
| **DevOps** | Docker, Railway, Prometheus, Loki, Promtail |

---

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- Node.js 18+
- Redis Server
- Supabase Account

### 1. Clone & Install
```bash
git clone https://github.com/k-r-i-s-h-7/Resume_Forge.git
cd Resume_Forge

# Frontend Setup
cd frontend-app
npm install

# Backend Setup
cd ../app
pip install -r requirements.txt
```

### 2. Environment Configuration
Create a `.env` file in the `app/` directory:
```env
# AI Keys
CEREBRAS_API_KEY=...
SAMBANOVA_API_KEY=...
GROQ_API_KEY=...
GEMINI_API_KEY=...

# Backend
SUPABASE_URL=...
SUPABASE_API_KEY=...
REDIS_URL=...

# Payments
RAZORPAY_KEY_ID=...
RAZORPAY_WEBHOOK_SECRET=...
```

### 3. Run Locally
```bash
# Start Backend
uvicorn app.app:app --reload

# Start Frontend
cd frontend-app
npm run dev
```

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.

## 🤝 Contact
**Project Link**: [https://github.com/k-r-i-s-h-7/Resume_Forge](https://github.com/k-r-i-s-h-7/Resume_Forge)
