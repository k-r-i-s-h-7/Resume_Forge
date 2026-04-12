# 🚀 ResumeForge: Enterprise AI Interview Intelligence

![ResumeForge Banner](https://img.shields.io/badge/Status-Production--Ready-brightgreen)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688)
![React](https://img.shields.io/badge/Frontend-React%20%2F%20Vite-61DAFB)
![Infrastructure](https://img.shields.io/badge/Infrastructure-Distributed%20%2F%20HA-blueviolet)
![Monitoring](https://img.shields.io/badge/Monitoring-Prometheus%20%7C%20Grafana%20%7C%20Loki-orange)

**ResumeForge** is a high-availability, AI-native platform designed to simulate hyper-realistic interviews with sub-second latency. Unlike traditional wrappers, ResumeForge is built on a **distributed systems architecture** that handles real-time audio streaming, multi-cloud storage pipelines, and cutting-edge LLM performance optimization.

---

## 🏗️ System Architecture

ResumeForge implements an enterprise-grade event-driven architecture designed for **horizontal scalability**. By decoupling the WebSocket connection from the processing logic via a **Redis Pub/Sub distributed bus**, we ensure that high-volume audio traffic can be handled by a cluster of application nodes without state synchronization bottlenecks.

```mermaid
graph TD
    subgraph "Client Layer"
        A[React/Vite Frontend]
    end

    subgraph "Transport & Auth"
        A <-->|Secure WebSockets| B[FastAPI Gateway]
        B -->|JWT Verification| C[Supabase Auth]
    end

    subgraph "Distributed Messaging"
        B <-->|Pub/Sub Pipeline| D[(Redis Distributed Bus)]
    end

    subgraph "Storage & Persistence"
        D -->|Conversation Logs| E[(Redis Turn Cache)]
        B -->|Metadata & Resume| F[(Supabase Postgres)]
        B -->|Resume Store| G[Supabase S3 Bucket]
        B -->|Audio Archiving| H[AWS S3 Bucket]
    end

    subgraph "High-Performance AI"
        D <-->|Turn Dispatch| I[AI Orchestrator]
        I -->|Prompt Caching| J[Claude 3.5 Haiku]
        I -->|LPU Acceleration| K[Groq / Cerebras]
        I -->|RDU Acceleration| L[SambaNova]
    end

    subgraph "Observability"
        B -->|Metrics| M[Prometheus/Grafana]
        B -->|Logs| N[Loki/Promtail]
    end

    subgraph "Financials"
        B <-->|Secure Checkout| O[Razorpay API]
        O -->|Webhook HMAC-SHA256| B
    end
```

---

## 🧠 Core Technical Pillars

### 1. Advanced Prompt Caching Engineering
To maintain deep context (Resume + Job Description + Conversation History) without skyrocketing costs or latency, ResumeForge implements **Anthropic's Prompt Caching**.
- **90% Cost Reduction**: Static components (Resume/JD) are cached at the API edge.
- **Latency Mastery**: Sub-millisecond context retrieval for multi-turn dialogues.
- **Dynamic Context Injection**: Intelligent separation of ephemeral conversation turns from persistent session metadata.

### 2. Distributed WebSocket & Pub/Sub
The `ConnectionManager` is designed for a **distributed world**. 
- **Redis-Backed Streaming**: Audio chunks are published to a distributed Redis bus, allowing any instance in a cluster to serve the user's audio response.
- **In-Band Authentication**: FastAuth style JWT validation on the initial WebSocket handshake ensures zero unauthorized resource usage.

### 3. Hybrid Storage & Retrieval Pipeline
ResumeForge utilizes a sophisticated multi-cloud storage strategy to balance speed and persistence:
- **Supabase S3**: Houses candidate resumes with **Dynamic Authenticated Retrieval** (generated signed URLs for session-specific access).
- **AWS S3**: An industrial-strength archive for raw interview audio data, enabling post-session speech analysis and processing.
- **Redis Persistence**: Low-latency conversation threads are kept in Redis with TTLs, ensuring instant resume-ability during unstable network conditions.

### 4. Production-Ready Financial Integrity
The monetization stack is built for trust and auditability:
- **Razorpay Integration**: A full-stack subscription pipeline with server-side price validation.
- **Webhook Safety**: Implements **HMAC-SHA256 signature verification** for all Razorpay events, preventing fulfillment spoofing.
- **Instant Entitlements**: Automated trigger-based subscription activation immediately upon payment confirmation.

### 5. High-Availability Observability
Built with **DevOps-first** principles:
- **Prometheus/Grafana**: Real-time monitoring of throughput, error rates, and AI inference latency.
- **Loki/Promtail**: Centralized log aggregation for distributed debugging across containers.

---

## 💻 Tech Stack

| Column | Tech |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Lucide Icons |
| **Backend** | FastAPI (Python), aioboto3, Redis-py, Pydantic |
| **AI / ML** | Claude 3.5, Gemini 1.5, Groq (LPU), Cerebras (LPU), SambaNova (RDU) |
| **Storage** | AWS S3, Supabase (PostgreSQL + S3 Storage) |
| **Infra** | Redis (Pub/Sub + Cache), Docker, Prometheus, Loki |
| **Payments** | Razorpay (Checkout + Webhooks with HMAC Verification) |

---

## 🚀 Getting Started

### 1. Environment Configuration
Create a `.env` in the `app/` directory:
```env
# AI & Inference
ANTHROPIC_API_KEY=...
GROQ_API_KEY=...
SAMBANOVA_API_KEY=...
CEREBRAS_API_KEY=...

# Storage (AWS & Supabase)
AWS_ACCESS_KEY=...
AWS_SECRET_KEY=...
S3_BUCKET=...
SUPABASE_URL=...
SUPABASE_API_KEY=...

# Backend Core
REDIS_URL=...
RAZORPAY_KEY_ID=...
RAZORPAY_WEBHOOK_SECRET=...
```

### 2. Run Locally
```bash
# Backend
pip install -r requirements.txt
uvicorn app.app:app --reload

# Frontend
cd frontend-app
npm install && npm run dev
```

---

## 🤝 Contact & Contribution
**Author**: [Your Name/GitHub Handle]
**Project Link**: [https://github.com/k-r-i-s-h-7/Resume_Forge](https://github.com/k-r-i-s-h-7/Resume_Forge)
